import type { ReactNode } from "react";
import { Shell, siteMetadata } from "@/components/pages/Shell";

export { viewport } from "@/components/pages/Shell";
export const metadata = siteMetadata("pl");

export default function RootLayout({ children }: { children: ReactNode }) {
  return <Shell locale="pl">{children}</Shell>;
}
