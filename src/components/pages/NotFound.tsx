import { AskBar } from "@/components/niebo/Ask";
import { Pic, SkyPic } from "@/components/niebo/Pic";
import { Button } from "@/components/skyt";
import { Header } from "@/components/pages/Header";
import { homePath, ui, type Locale } from "@/content/ui";

export function NotFound({ locale }: { locale: Locale }) {
  const t = ui[locale];
  return (
    <>
      <Header locale={locale} otherHref={homePath(locale === "pl" ? "en" : "pl")} lost />
      <main id="main" className="lost">
        <div className="sky lost__sky" data-scene="">
          <SkyPic name="puffb" className="lost__c1" />
          <SkyPic name="puffa" className="lost__c2" />
          <SkyPic name="bank" className="lost__c3" />
          <svg className="lost__trail" viewBox="0 0 800 420" aria-hidden="true" focusable="false">
            <path d="M0 330C140 300 190 90 330 90s150 210 30 210S260 120 420 60s250 40 330 200" />
          </svg>
          <Pic name="plane-a" className="lost__plane" eager />
          <div className="lost__text">
            <h1 className="display-xl">{t.notFound.code}</h1>
            <p className="lead">{t.notFound.text}</p>
            <AskBar />
            <Button size="lg" href={homePath(locale)}>
              {t.notFound.back}
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
