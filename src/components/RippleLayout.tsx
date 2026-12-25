import { Outlet } from "react-router-dom";

import Ripples from "./Ripples";

/** Pages with the click ripple. Posts go without: it's distracting behind long text. */
export default function RippleLayout() {
  return (
    <>
      <Outlet />
      <Ripples />
    </>
  );
}
