"use client";

import { createContext, useContext, type ReactNode } from "react";
import { ui, type Locale } from "@/content/ui";

const LocaleContext = createContext<Locale>("pl");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
/** Interface strings in the page's language. */
export const useUi = () => ui[useLocale()];
