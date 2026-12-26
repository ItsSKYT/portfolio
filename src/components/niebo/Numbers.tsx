type Line = { value: string; label: string }[];

/** Two long lines of numbers that travel in opposite directions with the scroll. */
export function Numbers({ lines }: { lines: Line[] }) {
  return (
    <div className="numbers" data-scene="">
      {lines.map((line, i) => (
        <ul key={i} data-slide={i ? 0.42 : -0.42} className={i ? "numbers__line numbers__line--back" : "numbers__line"}>
          {line.map((n) => (
            <li key={n.label}>
              <b>{n.value}</b>
              <span>{n.label}</span>
            </li>
          ))}
          {line.map((n) => (
            <li key={`${n.label}-2`} aria-hidden="true">
              <b>{n.value}</b>
              <span>{n.label}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
