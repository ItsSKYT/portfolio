import { Button } from "@/components/skyt";
import { site } from "@/content/site";
import { homePath, ui, type Locale } from "@/content/ui";

export function NotFound({ locale }: { locale: Locale }) {
  const t = ui[locale].notFound;
  return (
    <main className="nf">
      <div className="nf__top">
        <span>{site.name}</span>
        <span>{t.code}</span>
      </div>
      <div>
        <h1 className="nf__num">
          4<span>0</span>4
        </h1>
        <div className="nf__row">
          <p className="body-l">{t.text}</p>
          <Button href={homePath(locale)} variant="ghost">
            {t.back}
          </Button>
        </div>
      </div>
    </main>
  );
}
