import Image from "next/image";
import { site } from "@/lib/config";

/**
 * The original photo, uncut, so every strand of hair is real. It fades into
 * the hero, which has the colour of the photo's backdrop (globals.css).
 *
 * The source is 1086 x 1448 and next/image never enlarges past it. It is
 * served at quality 90: the default 75 smears skin and hair.
 */
export function Portrait() {
  return (
    <Image
      src="/images/portrait.jpg"
      alt={`Portrait of ${site.name}, wearing glasses and a black blazer over a black shirt.`}
      fill
      preload
      loading="eager"
      fetchPriority="high"
      quality={90}
      sizes="(min-width: 640px) 56vw, 100vw"
      className="object-cover object-top lg:object-[100%_30%]"
      draggable={false}
    />
  );
}
