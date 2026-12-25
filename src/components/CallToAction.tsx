import { MAILTO } from "../data";
import SocialIcon from "./SocialIcon";

// The little hand-drawn arrow next to "open to work". Decorative only — the
// button it points at carries the meaning.
function Scribble() {
  return (
    <svg
      className="cta-arrow"
      viewBox="0 0 57 23"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="cta-arrow-tail" d="M2 2.5c16 1 34 6 51 18" />
      <path className="cta-arrow-head" d="M44 20.2 53 20.5" />
      <path className="cta-arrow-head" d="M49.4 12 53 20.5" />
    </svg>
  );
}

export default function CallToAction() {
  return (
    <div className="cta-row">
      <span className="cta-note" aria-hidden="true">
        <span className="cta-note-text">open to work</span>
        <Scribble />
      </span>
      <a href={MAILTO} className="cta-btn">
        <SocialIcon social="mail" />
        Message me
      </a>
    </div>
  );
}
