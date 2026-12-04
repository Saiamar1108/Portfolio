"""Generate the hero portrait from one source photo.

Usage:
    python3 scripts/make-portraits.py assets/portrait-source.png public/images

Outputs:
    portrait-cutout.png    - the original full-colour photo, background removed
                             (transparent PNG, natural colour, no grading),
                             same size and framing as the source
    assets/og-portrait.jpg - small copy on the site background for the
                             Open Graph card

The mask comes from Apple's on-device Vision framework
(scripts/portrait-mask.swift, macOS 14+); works on any backdrop. Fully
opaque pixels are the original photo, byte for byte, except a 2px outline
where backdrop fringe lighter than the subject takes the colour just
inside it. Semi-transparent edge pixels (hair, glasses frames) have the
local backdrop colour un-mixed so no halo shows on the page.
Nothing is generated, retouched, sharpened or upscaled.
"""

import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
INK = (10, 10, 10)
LUMA = np.array([0.299, 0.587, 0.114])
FRINGE_LIFT = 25  # outline pixels this much lighter than the subject inside are backdrop fringe


def blur_fill(values: np.ndarray, weights: np.ndarray, sigma: float) -> np.ndarray:
    """Normalised convolution: spread `values` out from pixels where weights > 0."""
    num = ndi.gaussian_filter(values * weights, sigma)
    den = ndi.gaussian_filter(weights, sigma)
    return num / np.maximum(den, 1e-6)


def decontaminate(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Remove the local backdrop colour mixed into semi-transparent pixels."""
    sure_bg = (alpha < 0.02).astype(float)
    sure_fg = (alpha > 0.98).astype(float)
    bg = np.stack([blur_fill(rgb[..., c], sure_bg, 10) for c in range(3)], axis=2)
    fg = np.stack([blur_fill(rgb[..., c], sure_fg, 4) for c in range(3)], axis=2)
    a = alpha[..., None]
    unmixed = np.clip((rgb - (1.0 - a) * bg) / np.maximum(a, 1e-3), 0, 255)
    # unstable estimates (very low alpha, or far brighter than the nearby
    # subject) take the nearby subject colour instead
    unstable = (alpha < 0.25) | ((unmixed @ LUMA) > (fg @ LUMA) + 40)
    out = np.where(unstable[..., None], fg, unmixed)
    edge = (alpha > 0.0) & (alpha < 0.98)
    out = np.where(edge[..., None], out, rgb)

    opaque = alpha >= 0.98
    outline = opaque & ndi.binary_dilation(alpha < 0.5, iterations=2)
    inner = ndi.binary_erosion(opaque, iterations=3).astype(float)
    inside = np.stack([blur_fill(rgb[..., c], inner, 3) for c in range(3)], axis=2)
    fringe = outline & ((rgb @ LUMA) > (inside @ LUMA) + FRINGE_LIFT)
    return np.where(fringe[..., None], inside, out)


def main() -> None:
    src = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    with tempfile.TemporaryDirectory() as tmp:
        oriented = Path(tmp) / "oriented.png"
        mask_path = Path(tmp) / "mask.png"
        img.save(oriented)
        subprocess.run(
            ["swift", str(ROOT / "scripts" / "portrait-mask.swift"), str(oriented), str(mask_path)],
            check=True,
        )
        mask = Image.open(mask_path).convert("L")
    if mask.size != img.size:
        mask = mask.resize(img.size, Image.Resampling.LANCZOS)

    rgb = np.asarray(img).astype(float)
    alpha = np.asarray(mask).astype(float) / 255.0
    alpha[alpha < 0.01] = 0.0
    alpha[alpha > 0.99] = 1.0
    fg = decontaminate(rgb, alpha)

    cut = Image.fromarray(np.dstack([fg, alpha * 255]).round().astype(np.uint8), "RGBA")
    out_dir.mkdir(parents=True, exist_ok=True)
    cut.save(out_dir / "portrait-cutout.png", optimize=True)

    og = Image.new("RGB", cut.size, INK)
    og.paste(cut, (0, 0), cut)
    og.thumbnail((480, 640))
    og.save(ROOT / "assets" / "og-portrait.jpg", quality=85)
    print(f"wrote {out_dir / 'portrait-cutout.png'} {cut.size[0]}x{cut.size[1]}")


if __name__ == "__main__":
    main()
