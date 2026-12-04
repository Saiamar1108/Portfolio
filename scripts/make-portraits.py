"""Generate the hero portraits from one source photo.

Usage:
    python3 scripts/make-portraits.py assets/portrait-source.jpg public/images

Outputs:
    portrait-cutout.png    - the original full-colour photo, background removed
                             (transparent PNG, natural colour, no grading)
    assets/og-portrait.jpg - small copy on the site background for the
                             Open Graph card

Background removal is a classical matte, not a generative model, so the
face and clothing pixels are never altered:
  1. pixels that are near-white and low-saturation and connected to the
     image border are background;
  2. the background colour is estimated locally (the studio white is
     not uniform) and the subject brightness is estimated from nearby
     confident subject pixels;
  3. inside a narrow band along the boundary, alpha comes from where
     each pixel sits between those two estimates, which keeps hair
     strands and the glasses frames;
  4. semi-transparent pixels are un-mixed from the white background so
     no light fringe remains on a dark page.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

INK = (10, 10, 10)

BG_MIN = 200  # min channel value to count as a background candidate
BG_SAT = 22  # max channel spread for background candidates
BAND_OUT = 8  # px outside the hard edge that get a soft alpha
BAND_IN = 18  # px inside it: hair outlines are hazy, so this is wider
CLEAR_MIN = 195  # in the band, neutral pixels at least this bright are backdrop
CLEAR_SAT = 20
GAP_MIN = 120  # neutral pixels this light inside dense hair are backdrop showing through
GAP_REACH = 60  # ...within this many px of the outer backdrop
CHROMA_LO, CHROMA_HI = 15, 55  # channel spread: backdrop ~5, skin 55-95

LUMA = np.array([0.299, 0.587, 0.114])


def blur_fill(values: np.ndarray, weights: np.ndarray, sigma: float) -> np.ndarray:
    """Normalised convolution: spread `values` out from pixels where weights > 0."""
    num = ndi.gaussian_filter(values * weights, sigma)
    den = ndi.gaussian_filter(weights, sigma)
    return num / np.maximum(den, 1e-6)


def matte(rgb: np.ndarray):
    """Return (alpha in [0, 1], sure-background mask)."""
    lo = rgb.min(axis=2)
    spread = rgb.max(axis=2) - lo
    candidate = (lo >= BG_MIN) & (spread <= BG_SAT)

    labels, _ = ndi.label(candidate)
    edge = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    border = np.unique(edge[edge > 0])
    bg = ndi.binary_opening(np.isin(labels, border), iterations=1)

    # Background pockets enclosed by flyaway hair (e.g. under the ear) are
    # not connected to the border. Treat bright, flat pockets that sit
    # close to the outer background as background too; features deeper
    # inside the subject (eyes, highlights) are left alone.
    near_outer = ndi.binary_dilation(bg, iterations=28)
    pockets, n_p = ndi.label(candidate & ~bg)
    if n_p:
        idx = np.arange(1, n_p + 1)
        area = ndi.sum(np.ones_like(lo), pockets, idx)
        bright = ndi.mean(lo, pockets, idx)
        close = ndi.maximum(near_outer, pockets, idx)
        keep = idx[(area >= 10) & (bright >= 205) & (close > 0)]
        bg |= np.isin(pockets, keep)

    subject = ndi.binary_fill_holes(~bg)
    # fill_holes would close the pockets again: put them back
    subject &= ~bg
    subject = ndi.binary_opening(subject, iterations=2)
    lab, n = ndi.label(subject)
    if n > 1:
        sizes = ndi.sum(subject, lab, range(1, n + 1))
        subject = lab == (int(np.argmax(sizes)) + 1)

    lum = rgb @ LUMA
    sure_bg = ndi.binary_erosion(~subject, iterations=BAND_OUT, border_value=1)
    sure_fg = ndi.binary_erosion(subject, iterations=BAND_IN, border_value=1)
    band = ~(sure_bg | sure_fg)

    b_lum = blur_fill(lum, sure_bg.astype(float), 12)
    f_lum = blur_fill(lum, sure_fg.astype(float), 10)
    denom = np.maximum(b_lum - f_lum, 25.0)
    soft = np.clip((b_lum - lum) / denom, 0.0, 1.0)
    # drop the faintest haze, then ease the rest (smoothstep-like)
    soft = np.clip((soft - 0.12) / 0.88, 0.0, 1.0)
    soft = soft * soft * (3 - 2 * soft)
    # The backdrop is neutral, so a strongly coloured pixel (skin at the
    # ear rim, the shirt) is mostly subject however bright it is. Without
    # this, bright skin beside dark hair reads as half transparent.
    chroma = np.clip((spread - CHROMA_LO) / (CHROMA_HI - CHROMA_LO), 0.0, 1.0)
    soft = np.maximum(soft, chroma)

    alpha = subject.astype(float)
    alpha[band] = soft[band]
    alpha[sure_bg] = 0.0
    alpha[sure_fg] = 1.0
    smooth = ndi.gaussian_filter(alpha, 0.6)
    alpha[band] = smooth[band]

    # Backdrop seen between hair strands: small or blurred pockets the
    # pocket rule above misses stay opaque and show as light dotted lines.
    # Inside dense hair near the outline, a neutral light pixel is a mix of
    # dark hair and white backdrop, so it gets alpha from where its
    # brightness sits between the two. Eyes and lenses are far from the
    # outline and not inside dense hair, so they are never touched.
    dark = (lum < 90).astype(float)
    hair = (ndi.gaussian_filter(dark, 6) > 0.55) & ndi.binary_dilation(sure_bg, iterations=GAP_REACH)
    hair_lum = blur_fill(lum, dark, 3)
    gap = subject & hair & (spread <= CLEAR_SAT) & (lo >= GAP_MIN)
    see = np.clip((b_lum - lum) / np.maximum(b_lum - hair_lum, 25.0), 0.0, 1.0)
    alpha[gap] = np.minimum(alpha, see)[gap]

    # Pixels in the edge band that are plainly the white backdrop (the
    # sliver between ear and hair, gaps between strands) are fully
    # transparent. Neutral (unsaturated) only, so skin is never caught.
    clear = band & (lo >= CLEAR_MIN) & (spread <= CLEAR_SAT)
    alpha[clear] = 0.0
    # a 1px soft edge around those holes instead of a hard step
    rim = ndi.binary_dilation(clear, iterations=1) & band & ~clear
    alpha[rim] = np.minimum(alpha, ndi.gaussian_filter(alpha, 0.5))[rim]
    return np.clip(alpha, 0.0, 1.0), sure_bg


def decontaminate(rgb: np.ndarray, alpha: np.ndarray, sure_bg: np.ndarray) -> np.ndarray:
    """Remove the background colour mixed into semi-transparent edge pixels."""
    w_bg = sure_bg.astype(float)
    bg = np.stack([blur_fill(rgb[..., c], w_bg, 12) for c in range(3)], axis=2)
    a = alpha[..., None]
    unmixed = (rgb - (1.0 - a) * bg) / np.maximum(a, 1e-3)
    # removing a white background can only darken a pixel
    unmixed = np.clip(unmixed, 0, rgb)

    # colour of nearby confident subject pixels
    w_fg = (alpha > 0.97).astype(float)
    local = np.stack([blur_fill(rgb[..., c], w_fg, 4) for c in range(3)], axis=2)
    too_bright = (unmixed @ LUMA) > (local @ LUMA) + 35
    weak = alpha < 0.3
    edge = (alpha > 0.0) & (alpha < 0.97)
    on_hair = (local @ LUMA) < 90
    use_local = edge & (too_bright | weak | on_hair)
    out = np.where(use_local[..., None], local, unmixed)
    out = np.where((alpha >= 0.97)[..., None], rgb, out)
    return np.clip(out, 0, 255)


def main() -> None:
    src, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert("RGB")
    rgb = np.asarray(img).astype(float)

    alpha, sure_bg = matte(rgb)
    fg = decontaminate(rgb, alpha, sure_bg)
    cut = Image.fromarray(np.dstack([fg, alpha * 255]).astype(np.uint8), "RGBA")
    cut.save(out_dir / "portrait-cutout.png", optimize=True)

    og = Image.new("RGB", img.size, INK)
    og.paste(cut, (0, 0), cut)
    og.thumbnail((480, 640))
    og.save(Path(__file__).resolve().parent.parent / "assets" / "og-portrait.jpg", quality=85)
    print("wrote", img.size, "cut-out and og copy")


if __name__ == "__main__":
    main()
