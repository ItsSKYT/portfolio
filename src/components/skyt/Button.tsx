import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Arrow } from "./Arrow";

type Own = {
  /** primary = signal fill (one per view); ghost = plain plate. */
  variant?: "primary" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: "arrow" | null;
  className?: string;
  children?: ReactNode;
};
type LinkProps = Own & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Own> & { href: string };
type NativeProps = Own & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Own> & { href?: undefined };

/** A lift button: it sits proud of the panel and sinks when pressed. Renders <a> when href is set. */
export function Button({ variant = "primary", size = "md", icon = "arrow", className, children, ...rest }: LinkProps | NativeProps) {
  const classes = cx("sk-btn", `sk-btn--${variant}`, `sk-btn--${size}`, className);
  const content = (
    <>
      <span>{children}</span>
      {icon === "arrow" && <Arrow />}
    </>
  );
  if (typeof rest.href === "string") {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={classes}>
      {content}
    </button>
  );
}
