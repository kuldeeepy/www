import { useState, type CSSProperties, type MouseEvent } from "react";

const GLYPHS = "ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// The three glyphs a character flickers through; `.scramble` in index.css reads them.
const randomGlyphs = () =>
  ["--char-1", "--char-2", "--char-3"].map((name) => {
    const glyph = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
    return [name, `"${glyph}"`] as const;
  });

type Props = {
  children: string;
  as: "h1" | "h2";
  /** Play once on mount, as well as on hover. */
  onLoad?: boolean;
  style?: CSSProperties;
};

export default function ScrambleText({ children, as: Tag, onLoad = true, style }: Props) {
  const [initialGlyphs] = useState(() => [...children].map(randomGlyphs));

  const replay = (e: MouseEvent<HTMLHeadingElement>) => {
    const text = e.currentTarget.querySelector<HTMLElement>("[data-scramble]");
    if (!text) return;
    text.querySelectorAll<HTMLElement>("[data-char]").forEach((el) => {
      for (const [name, value] of randomGlyphs()) el.style.setProperty(name, value);
    });
    text.classList.remove("scramble");
    void text.offsetWidth; // reflow, so re-adding the class restarts the animation
    text.classList.add("scramble");
  };

  return (
    <Tag onMouseEnter={replay} style={{ cursor: "default", ...style }}>
      <span data-scramble className={onLoad ? "scramble" : ""} aria-hidden>
        {[...children].map((char, i) => (
          <span
            key={i}
            data-char={char}
            style={{ "--index": i, ...Object.fromEntries(initialGlyphs[i] ?? []) } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>
      <span className="sr-only">{children}</span>
    </Tag>
  );
}
