import { content } from "@/content";
import { DETAILS, LOST, TECH, topics, type Answer } from "@/content/ask";
import { projectPages } from "@/content/projects";
import type { Locale } from "@/content/ui";

export type Reply = Answer & { /** The project this is about, for "and on a Mac?". */ about?: string; /** Questions to go on with. */ next: string[] };

/** Lower-case words without diacritics or punctuation, so that "Umiejętności?" and "umiejetnosci" are the same. */
export const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9+#]+/g, " ").trim();

/** How well the keys fit: a phrase counts more than a word, a long beginning more than a short one. */
function fit(query: string, keys: string[]) {
  const words = query.split(" "), padded = ` ${query} `;
  let best = 0;
  for (const key of keys) {
    const k = key.trim();
    const hit = k.includes(" ") ? padded.includes(` ${k}`) : words.some((w) => (k.length < 4 ? w === k : w.startsWith(k)));
    if (hit) best = Math.max(best, k.length + (k.includes(" ") ? 6 : 0));
  }
  return best;
}

const ASKS_ABOUT_TOOLS = /\b(znasz|umiesz|uzywasz|korzystasz|programujesz w|piszesz w|do you know|do you use|can you use|have you used)\b/;

export function answer(question: string, locale: Locale, before?: string): Reply {
  const query = fold(question), all = topics(locale);
  const byId = (id: string) => all.find((t) => t.id === id)!;
  const projects = projectPages.map((p) => ({ slug: p.slug, title: p.title, fit: fit(query, byId(`project:${p.slug}`).keys) })).sort((a, b) => b.fit - a.fit);
  const named = projects[0].fit > 0 ? projects[0] : undefined, about = named?.slug ?? before;
  const more = (slug: string, but?: unknown) =>
    DETAILS.filter((d) => d !== but && d.answer(slug, locale)).slice(0, 3).map((d) => d.ask(projectPages.find((p) => p.slug === slug)!.title)[locale]);
  const usual = (but: string) => ["projects", "skills", "hire", "dog"].filter((id) => id !== but).slice(0, 3).map((id) => byId(id).ask);

  const best = all.filter((t) => !t.id.startsWith("project:")).map((t) => ({ t, fit: fit(query, t.keys) })).sort((a, b) => b.fit - a.fit)[0];

  if (about) {
    const detail = DETAILS.map((d) => ({ d, fit: fit(query, d.keys) })).sort((a, b) => b.fit - a.fit)[0];
    const found = detail.fit > 0 && (named || detail.fit >= best.fit) ? detail.d.answer(about, locale) : null;
    if (found) return { ...found, about, next: more(about, detail.d) };
  }
  if (named && named.fit + 2 >= best.fit) return { ...byId(`project:${named.slug}`).answer, about: named.slug, next: more(named.slug) };

  const groups = content[locale].skills.groups;
  for (const g of groups)
    for (const item of g.items) {
      const tool = fold(item), stem = tool.length > 3 ? tool : `${tool} `;
      if (` ${query} `.includes(` ${stem}`)) return { text: TECH.yes(item, g.name)[locale], items: [{ title: g.name, text: g.items.join(", ") }], next: usual("skills") };
    }
  if (ASKS_ABOUT_TOOLS.test(query) && query.split(" ").length > 1) return { ...byId("skills").answer, text: TECH.no("", "")[locale], next: usual("skills") };

  if (best.fit > 0) return { ...best.t.answer, next: usual(best.t.id) };
  return { text: LOST[locale], card: "mail", next: usual("") };
}
