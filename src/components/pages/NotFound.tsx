import { Stage } from "@/components/glass/Stage";
import { Still } from "@/components/glass/Still";
import { Word } from "@/components/glass/Word";
import { Button } from "@/components/skyt";
import { homePath, ui, type Locale } from "@/content/ui";

export function NotFound({ locale }: { locale: Locale }) {
  const t = ui[locale];
  return (
    <main className="nf">
      <Stage form="broken" />
      <h1 className="nf__word">
        <Word word="404" />
      </h1>
      <Still form="broken" />
      <div className="nf__text">
        <p className="lead">{t.notFound.text}</p>
        <Button size="lg" href={homePath(locale)}>
          {t.notFound.back}
        </Button>
      </div>
    </main>
  );
}
