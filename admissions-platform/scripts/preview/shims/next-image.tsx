// Stand-in for next/image inside the offline preview: a plain <img>, with the source swapped
// for the copy embedded in the preview file.
import type { CSSProperties, ImgHTMLAttributes } from "react";

declare global {
  interface Window {
    __pvImage?: (src: string) => string;
  }
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  fill?: boolean;
  preload?: boolean;
  priority?: boolean;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
};

/** Props that only mean something to next/image and must not reach the <img> element. */
const NEXT_ONLY = ["fill", "preload", "priority", "quality", "placeholder", "blurDataURL", "sizes"];
const FILL: CSSProperties = { position: "absolute", height: "100%", width: "100%", inset: 0, color: "transparent" };

export default function Image(props: Props) {
  const { src, alt, fill, style, width, height } = props;
  const rest: Record<string, unknown> = { ...props };
  for (const k of [...NEXT_ONLY, "src", "alt", "style", "width", "height"]) delete rest[k];
  const resolved = typeof window !== "undefined" && window.__pvImage ? window.__pvImage(src) : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- this file replaces next/image where it cannot run
    <img
      {...rest}
      src={resolved}
      alt={alt ?? ""}
      decoding="async"
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      style={fill ? { ...FILL, ...style } : style}
    />
  );
}
