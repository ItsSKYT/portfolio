"use client";

import { useSyncExternalStore } from "react";
import type { Os } from "@/content/projects";
import { Button } from "../skyt/Button";

const NAMES: Record<Os, string> = { windows: "Windows", macos: "macOS", linux: "Linux" };

/** The visitor's desktop system; null on phones, tablets and anything unknown. */
function detectOs(): Os | null {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/.test(ua)) return null;
  if (/Windows/.test(ua)) return "windows";
  if (/Macintosh/.test(ua)) return navigator.maxTouchPoints > 1 ? null : "macos"; // an iPad calls itself a Mac
  if (/Linux/.test(ua) && !/aarch64|arm/i.test(ua)) return "linux";
  return null;
}

const subscribe = () => () => {};

/** Downloads the right file for the visitor's system, or scrolls to the list when there is no obvious one. */
export function DownloadButton({ files, label, labelFor, fallbackHref }: { files: { os: Os; url: string }[]; label: string; labelFor: string; fallbackHref: string }) {
  const os = useSyncExternalStore(subscribe, detectOs, () => null);
  const file = files.find((f) => f.os === os);
  return (
    <Button size="lg" href={file?.url ?? fallbackHref}>
      {file ? `${labelFor} ${NAMES[file.os]}` : label}
    </Button>
  );
}
