/**
 * Odometer display: each digit is a 0-9 strip that slides to its value (CSS in globals.css).
 * The strip is drawn by CSS content, so the DOM text stays the plain formatted number for copy, search and screen readers.
 */
export function RollingNumber({ text }: { text: string }) {
  const chars = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="roll">
        {chars.map((ch, i) => {
          // keyed from the right so the units digit stays the same element when the number grows
          const place = chars.length - i;
          return /\d/.test(ch) ? (
            <span key={place} className="roll-digit" style={{ "--d": ch, "--i": Math.min(place, 8) } as React.CSSProperties} />
          ) : (
            <span key={`s${place}`} className="roll-sep" data-ch={ch} />
          );
        })}
      </span>
    </>
  );
}
