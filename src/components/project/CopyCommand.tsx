"use client";

import { useUi } from "@/lib/locale";
import { copyText } from "@/lib/ui";

/** A terminal command with a copy button. */
export function CopyCommand({ command }: { command: string }) {
  const t = useUi();
  return (
    <span className="pj__cmd">
      <code>{command}</code>
      <button type="button" onClick={() => void copyText(command)}>
        {t.copy.button}
      </button>
    </span>
  );
}
