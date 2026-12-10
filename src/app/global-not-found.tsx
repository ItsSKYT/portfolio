import { NotFound } from "@/components/pages/NotFound";
import { Shell, siteMetadata } from "@/components/pages/Shell";
import { ui } from "@/content/ui";

export { viewport } from "@/components/pages/Shell";
export const metadata = { ...siteMetadata("pl"), title: ui.pl.notFound.title, alternates: undefined, robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <Shell locale="pl">
      <NotFound locale="pl" />
    </Shell>
  );
}
