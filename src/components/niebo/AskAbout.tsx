"use client";

import { useUi } from "@/lib/locale";
import { ask } from "./Ask";

/** Ready questions that open the conversation. */
export function AskAbout({ questions }: { questions: string[] }) {
  const t = useUi().ask;
  return (
    <div className="about-it">
      <p>{t.more}</p>
      <ul className="chat__next">
        {questions.map((q) => (
          <li key={q}>
            <button type="button" onClick={() => ask(q)}>
              {q}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
