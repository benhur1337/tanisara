import Image from "next/image";
import { t, type Locale } from "@/lib/i18n";
import type { Photo as PhotoType } from "@/lib/types";

/**
 * A content photo in a fixed-ratio frame. Real photos (JPEG/WebP) are resized and
 * compressed by next/image; the SVG placeholders are served as they are.
 */
export function Photo({
  photo,
  lang,
  sizes,
  className = "",
  ratio = "aspect-[4/3]",
  priority = false,
}: {
  photo: PhotoType;
  lang: Locale;
  sizes: string;
  className?: string;
  ratio?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-valley-soft ${ratio} ${className}`}>
      <Image
        src={photo.src}
        alt={t(photo.alt, lang)}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={photo.src.endsWith(".svg")}
        className="object-cover"
      />
    </div>
  );
}
