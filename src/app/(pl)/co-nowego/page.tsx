import { ChangelogPage, changelogMetadata } from "@/components/pages/ChangelogPage";

export const revalidate = 3600;
export const metadata = changelogMetadata("pl");

export default function Page() {
  return <ChangelogPage locale="pl" />;
}
