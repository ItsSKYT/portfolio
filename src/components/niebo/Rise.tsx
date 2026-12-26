import { cx, vars } from "@/lib/cx";

/** A title whose words climb out from behind an edge as it comes up the window. */
export function Rise({ text, id, className, as: Tag = "h2", letters }: { text: string; id?: string; className?: string; as?: "h2" | "h3" | "p" | "span"; letters?: boolean }) {
  const parts = letters ? [...text] : (text.match(/\S+\s*/g) ?? []);
  return (
    <Tag id={id} className={cx("rise", className)} data-rise="">
      {parts.map((w, i) => (
        <span key={i} className="rise__edge">
          <span data-w="" style={vars({ "--i": i })}>
            {w}
          </span>
        </span>
      ))}
    </Tag>
  );
}
