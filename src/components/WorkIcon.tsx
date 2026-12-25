import { useState, type CSSProperties } from "react";
import type { Job } from "../types";

const TILE: CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 9,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
const LETTER: CSSProperties = {
  ...TILE,
  background: "var(--border-color)",
  fontSize: "0.95rem",
  fontWeight: 500,
  color: "var(--body-color-faded)",
};

// A real company logo is a square that already carries its own background, so
// it fills the tile. A favicon is a small glyph and needs the padding.
const LOGO: CSSProperties = { display: "block", width: "100%", height: "100%", objectFit: "cover" };
const FAVICON: CSSProperties = { display: "block", width: 22, height: 22, objectFit: "contain" };

export default function WorkIcon({ job: { logo, favicon, company } }: { job: Job }) {
  const [failed, setFailed] = useState(false);
  const src = logo ?? favicon;

  if (!src || failed) return <span style={LETTER}>{company[0]}</span>;

  return (
    <span className={`work-icon-wrap${logo ? " has-logo" : ""}`} style={TILE}>
      <img src={src} alt="" style={logo ? LOGO : FAVICON} onError={() => setFailed(true)} />
    </span>
  );
}
