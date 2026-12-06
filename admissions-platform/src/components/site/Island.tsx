import { createElement } from "react";
import type { ComponentType, ReactNode } from "react";

/**
 * Renders a client component. In a normal build this adds nothing.
 *
 * When the site is built with PREVIEW_ISLANDS=1 (only for the single-file offline preview made by
 * `npm run preview:file`), the component's name and props are also written on a wrapper element, so
 * the preview can start the same component without the Next.js runtime. `props` must therefore be
 * plain data; anything that is not (a rendered element, say) goes in `extra` and is left out of the preview.
 */
export function Island<P extends object>({
  name,
  component,
  props,
  extra,
  children,
}: {
  name: string;
  component: ComponentType<P>;
  props: Omit<P, "children">;
  extra?: Partial<P>;
  children?: ReactNode;
}) {
  const node = createElement(component as ComponentType<object>, { ...props, ...extra }, children);
  if (process.env.PREVIEW_ISLANDS !== "1") return node;
  return (
    <div data-island={name} data-props={JSON.stringify(props)} style={{ display: "contents" }}>
      {node}
    </div>
  );
}
