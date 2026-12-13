import type { ReactNode } from "react";

/** The heading block at the top of each inner page. Left aligned, no decoration. */
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pt-10 pb-8 sm:px-8 sm:pt-14">
      <h1>{title}</h1>
      {children && <div className="measure mt-4 text-lg text-muted">{children}</div>}
    </header>
  );
}
