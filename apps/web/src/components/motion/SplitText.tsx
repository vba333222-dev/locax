import type { ElementType, ReactNode } from "react";

/**
 * Kinetic headline: each word rises out of its own clip when the element is revealed (CSS: .split in globals.css).
 * Server component. Words stay real text with real spaces, so screen readers, search, copy and translation read it normally.
 * Intl.Segmenter splits per locale, so Japanese and Chinese break into words, not single characters.
 */
export function SplitText({
  text,
  locale,
  as: Tag = "span",
  className,
  delay = 0,
  accent,
}: {
  text: string;
  locale: string;
  as?: ElementType;
  className?: string;
  /** Index offset for the stagger, to continue after a previous SplitText. */
  delay?: number;
  /** Wraps every word, e.g. to colour a second line. */
  accent?: (word: ReactNode) => ReactNode;
}) {
  let i = delay;
  const parts = [...new Intl.Segmenter(locale, { granularity: "word" }).segment(text)].map((s, k) => {
    if (/^\s+$/.test(s.segment)) return s.segment;
    const word = (
      <span key={k} className="split-word">
        <span className="split-inner" style={{ "--i": i++ } as React.CSSProperties}>
          {s.segment}
        </span>
      </span>
    );
    return accent ? <span key={k}>{accent(word)}</span> : word;
  });
  return (
    <Tag className={className} data-reveal="split">
      {parts}
    </Tag>
  );
}
