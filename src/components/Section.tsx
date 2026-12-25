import type { ReactNode } from "react";
import ScrambleText from "./ScrambleText";

type SectionProps = { children: ReactNode; delay?: number; gap?: string };

export function Section({ children, delay = 0, gap = "0.7rem" }: SectionProps) {
  return (
    <div className="animate-section">
      <section
        style={{ animationDelay: `${delay}s`, display: "flex", flexDirection: "column", gap }}
      >
        {children}
      </section>
    </div>
  );
}

export function SectionHeading({ children }: { children: string }) {
  return (
    <ScrambleText
      as="h2"
      onLoad={false}
      style={{
        fontWeight: 400,
        fontSize: "1rem",
        color: "var(--body-color-highlighted)",
        lineHeight: 1.5,
        marginBottom: "0.25rem",
      }}
    >
      {children}
    </ScrambleText>
  );
}
