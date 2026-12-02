export default function RevealHeading({
  as: Tag = "h2", lines, className = "", timing = "", decorative = false, ...props
}) {
  const label = lines.map(({ text }) => text).join(" ");

  return (
    <Tag {...props} className={`display reveal-heading ${className}`} data-heading-reveal={timing}
      aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}>
      {lines.map(({ text, italic }) => {
        const Line = italic ? "em" : "span";
        return (
          <Line key={text} className="heading-line" aria-hidden="true">
            {text.split(" ").map((word, wordIndex) => (
              <span key={wordIndex}>
                {wordIndex > 0 ? " " : null}
                <span className="heading-word">
                  {Array.from(word).map((char, index) => <span key={index} className="heading-char">{char}</span>)}
                </span>
              </span>
            ))}
          </Line>
        );
      })}
    </Tag>
  );
}
