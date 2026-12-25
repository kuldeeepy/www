import { toggleTheme, useTheme } from "../lib/theme";
import ThemeToggleIcon from "./ThemeToggleIcon";
import VisitorLocation from "./VisitorLocation";

// Just the visitor line and the theme switch. The social links moved up under
// the profile, where someone deciding whether to reach out actually is.
export default function Footer() {
  // The button advertises what it switches TO, so icon and label agree.
  const goingLight = useTheme() === "dark";

  return (
    <footer className="site-footer">
      <VisitorLocation />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={goingLight ? "Switch to light mode" : "Switch to dark mode"}
        className="theme-toggle-btn"
      >
        <ThemeToggleIcon sun={goingLight} />
        {goingLight ? "Light" : "Dark"}
      </button>
    </footer>
  );
}
