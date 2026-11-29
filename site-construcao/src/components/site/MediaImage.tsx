import Image from "next/image";
import { cn, mediaUrl } from "@/lib/utils";

type M = { key: string; alt: string; width: number | null; height: number | null; isDemo?: boolean } | null | undefined;

/** Imagem da biblioteca. Mostra a etiqueta "Imagem demonstrativa" quando aplicável. */
export function MediaImage({
  media, alt, sizes, className, imgClassName, priority, showDemo = true,
}: { media: M; alt?: string; sizes: string; className?: string; imgClassName?: string; priority?: boolean; showDemo?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden bg-sand-light", className)}>
      {media && (
        <Image
          src={mediaUrl(media.key)}
          alt={alt ?? media.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imgClassName)}
        />
      )}
      {showDemo && media?.isDemo && (
        <span className="demo-tag absolute bottom-3 left-3 z-10">Imagem demonstrativa</span>
      )}
    </div>
  );
}
