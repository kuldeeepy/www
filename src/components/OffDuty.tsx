import billu from "../assets/billu.webp";
import PreviewLink from "./PreviewLink";

/** The "outside of work" line, shared by the homepage and /about. */
export default function OffDuty() {
  return (
    <p style={{ color: "var(--body-color)" }}>
      When I&apos;m not building, I&apos;m watching travel vlogs for a solo trip I keep
      postponing, doing pull-ups, or annoying my{" "}
      <PreviewLink src={billu} alt="Billu">
        cat
      </PreviewLink>{" "}
      🐾
    </p>
  );
}
