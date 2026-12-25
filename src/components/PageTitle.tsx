import type { CSSProperties } from "react";
import ScrambleText from "./ScrambleText";

type Props = { children: string; style?: CSSProperties };

export default function PageTitle({ children, style }: Props) {
  return (
    <ScrambleText
      as="h1"
      style={{
        fontSize: "1.125rem",
        fontWeight: 500,
        lineHeight: 1,
        color: "var(--body-color-highlighted)",
        ...style,
      }}
    >
      {children}
    </ScrambleText>
  );
}
