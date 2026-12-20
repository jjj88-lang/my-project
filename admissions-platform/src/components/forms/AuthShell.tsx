import type { ReactNode } from "react";
import { LogoMark } from "@/components/site/Logo";

/** Narrow centred card used by sign-in, sign-up and password pages. */
export function AuthShell({ title, body, children, footer }: { title: string; body?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="bg-paper-2">
      <div className="container-x flex min-h-[70vh] items-start justify-center py-16 sm:py-24">
        <div className="w-full max-w-md rounded-card border border-line bg-paper p-7 shadow-sm sm:p-10">
          <LogoMark className="size-9" />
          <h1 className="display mt-6 text-4xl">{title}</h1>
          {body ? <p className="mt-2 text-muted">{body}</p> : null}
          <div className="mt-7">{children}</div>
          {footer ? <div className="mt-7 border-t border-line pt-5 text-sm text-muted">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
