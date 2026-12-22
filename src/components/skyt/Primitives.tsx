import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Inline link whose underline draws in from the left on hover and leaves to the right. */
export function TextLink({ tone, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { tone?: "sky" | "signal" }) {
  return <a {...rest} className={cx("sk-link", tone && `sk-link--${tone}`, className)} />;
}

/** Mono pill naming a technology or a short fact. */
export function Tag({ tone = "neutral", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "signal" | "sky" }) {
  return <span {...rest} className={cx("sk-tag", `sk-tag--${tone}`, className)} />;
}

const STATUS_WORDS = { live: "Na żywo", building: "W budowie", archived: "Archiwum" } as const;
export type Status = keyof typeof STATUS_WORDS;

/** A state word with a dot: live pulses, building breathes, archived is still. The word is always shown. */
export function StatusBadge({ status = "live", children, className }: { status?: Status; children?: ReactNode; className?: string }) {
  return (
    <span className={cx("sk-status", `sk-status--${status}`, className)}>
      <span className="sk-status__dot" aria-hidden="true" />
      <span>{children ?? STATUS_WORDS[status]}</span>
    </span>
  );
}
