// Stand-in for next/link inside the offline preview: a plain link. The preview shell handles the click.
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean | null; replace?: boolean; scroll?: boolean };

export default function Link(props: Props) {
  const rest: Record<string, unknown> = { ...props };
  for (const k of ["prefetch", "replace", "scroll"]) delete rest[k];
  return <a {...rest} />;
}
