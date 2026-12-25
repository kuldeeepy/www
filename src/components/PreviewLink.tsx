// `children` is a string because the hover sweep repaints it from data-text.
type Props = { children: string; src: string; alt: string };

/** Inline link that reveals an image preview on hover. */
export default function PreviewLink({ children, src, alt }: Props) {
  return (
    <a
      className="preview-link"
      data-text={children}
      href={src}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span className="preview-tooltip">
        <img src={src} alt={alt} loading="lazy" />
      </span>
    </a>
  );
}
