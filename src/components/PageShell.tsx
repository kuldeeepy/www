import { Suspense, type ReactNode } from "react";

import { lazyCanvas } from "../lib/lazyCanvas";

const ShapesCanvas = lazyCanvas(() => import("./ShapesCanvas"));

type Props = {
  children: ReactNode;
  className?: string;
  /** Rendered outside <main>, for dialogs. */
  overlay?: ReactNode;
};

/** The frame every page shares: blurred top edge, content column, shapes pile. */
export default function PageShell({ children, className = "", overlay }: Props) {
  return (
    <div className={`page-root ${className}`.trim()}>
      <div className="blur-header" aria-hidden="true" />
      <main className="page-main">{children}</main>
      {overlay}
      <div className="page-shapes">
        <Suspense fallback={null}>
          <ShapesCanvas />
        </Suspense>
      </div>
    </div>
  );
}
