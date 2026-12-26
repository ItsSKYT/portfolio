import { changelog } from "@/content/changelog";
import { projectPages } from "@/content/projects";
import { changelogPath, projectPath, type Locale } from "@/content/ui";
import { getReleases } from "@/lib/releases";
import { ProjectPic } from "./ProjectPic";

/** The three newest releases, straight from GitHub. Without an answer from GitHub there is nothing here. */
export async function Releases({ locale, title, all }: { locale: Locale; title: string; all: string }) {
  const lists = await Promise.all(projectPages.map(async (p) => (p.repo ? (await getReleases(p.repo)).map((r) => ({ ...r, slug: p.slug, name: p.title })) : [])));
  const latest = lists.flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (!latest.length) return null;
  return (
    <div className="fresh">
      <div className="fresh__head" data-in="up">
        <h3 className="heading">{title}</h3>
        <a className="sk-link" href={changelogPath(locale)}>
          {all}
        </a>
      </div>
      <ol>
        {latest.map((r, i) => (
          <li key={r.slug + r.version} data-in="left" data-late={i}>
            <a href={projectPath(locale, r.slug)}>
              <span className="fresh__pic" aria-hidden="true">
                <ProjectPic slug={r.slug} />
              </span>
              <b>
                {r.name} <span>{r.version}</span>
              </b>
              <span className="fresh__what">{changelog[r.slug]?.[r.version]?.[locale][0]}</span>
              <time dateTime={r.date}>{new Date(r.date).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", timeZone: "Europe/Warsaw" })}</time>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
