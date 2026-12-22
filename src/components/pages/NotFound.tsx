import { Stage } from "@/components/block/Stage";
import { Still } from "@/components/block/Stop";
import { Button } from "@/components/skyt";
import { homePath, ui, type Locale } from "@/content/ui";

/** The lift stops between two storeys. */
export function NotFound({ locale }: { locale: Locale }) {
  const t = ui[locale];
  return (
    <main className="nf">
      <div className="nf__scene">
        <Stage stops={["stuck"]} copy={{ closed: t.block.closed, notes: [], flow: t.block.flow, listening: t.listening }} />
        <Still stop="stuck" locale={locale} />
      </div>
      <div className="nf__text">
        <p className="plate">
          <b>{t.notFound.code}</b>
        </p>
        <h1 className="display-xl">404</h1>
        <p className="body-l">{t.notFound.text}</p>
        <Button size="lg" href={homePath(locale)}>
          {t.notFound.back}
        </Button>
      </div>
    </main>
  );
}
