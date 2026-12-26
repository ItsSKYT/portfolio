// Pytania i odpowiedzi paska „Zapytaj o cokolwiek”. Fakty biorą się z site.ts, en.ts i projects.ts, tu są tylko zdania wokół nich.
// `keys` to początki słów bez polskich znaków. Klucz ze spacją musi wystąpić w całości.

import { projectPages } from "./projects";
import { content } from "./index";
import { changelogPath, homePath, projectPath, type Locale } from "./ui";

export type AskLink = { label: string; href: string; out?: boolean };
export type AskCard = "discord" | "mail" | `project:${string}`;
export type Answer = { text: string; items?: { title: string; text?: string }[]; links?: AskLink[]; card?: AskCard; act?: "gabi" | "light" | "dark" };
export type Topic = { id: string; ask: string; keys: string[]; answer: Answer };

type Pair = Record<Locale, string>;
const T = {
  who: { ask: { pl: "Kim jesteś?", en: "Who are you?" }, keys: ["kim jeste", "kto to", "kto ty", "kim ty", "o tobie", "opowiedz o sobie", "przedstaw", "sebastian", "skyt", "who are", "who is", "about you", "your name", "nazywa", "imie"] },
  projects: { ask: { pl: "Jakie masz projekty?", en: "What have you built?" }, keys: ["projekt", "zrobil", "stworzyl", "portfolio", "apki", "project", "built", "made", "work"] },
  hire: { ask: { pl: "Szukasz projektów?", en: "Are you available?" }, keys: ["szukasz", "wspolprac", "zlecen", "zatrudn", "praca", "prace", "dostepn", "oferta", "hire", "hiring", "available", "job", "collaborat", "freelanc", "looking for"] },
  contact: { ask: { pl: "Jak się z Tobą skontaktować?", en: "How do I reach you?" }, keys: ["kontakt", "skontaktow", "napisac do", "napisz", "mail", "email", "odpisuj", "zlapac", "contact", "reach", "write to", "reply", "message"] },
  services: { ask: { pl: "Co możesz dla mnie zrobić?", en: "What can you do for me?" }, keys: ["co robisz", "czym sie zajm", "co mozesz", "uslug", "co oferuj", "strone dla", "zrobisz", "what do you do", "can you do", "can you make", "can you build", "service", "offer"] },
  skills: { ask: { pl: "W czym programujesz?", en: "What do you code in?" }, keys: ["w czym", "technolog", "umiejetn", "umiesz", "znasz", "jezyk program", "stack", "narzedzi", "programuj", "skill", "tech", "tools", "languages", "code in", "do you know", "use"] },
  timeline: { ask: { pl: "Od kiedy to robisz?", en: "How long have you been at it?" }, keys: ["od kiedy", "jak dlugo", "doswiadczen", "os czasu", "histori", "kiedy zacz", "how long", "experience", "timeline", "when did", "history", "started"] },
  now: { ask: { pl: "Nad czym teraz pracujesz?", en: "What are you working on now?" }, keys: ["nad czym", "teraz robisz", "obecnie", "co nowego robisz", "working on", "right now", "these days", "currently"] },
  music: { ask: { pl: "Czego teraz słuchasz?", en: "What are you listening to?" }, keys: ["sluchasz", "muzyk", "piosenk", "utwor", "slucha", "online", "listening", "music", "song", "playing", "discord"] },
  free: { ask: { pl: "Co robisz poza kodem?", en: "What do you do off duty?" }, keys: ["poza kodem", "lubisz", "do you like", "hobby", "zainteresowan", "wolnym czas", "w cos grasz", "grasz", "ulubion", "off duty", "free time", "hobbies", "for fun", "games", "gry"] },
  dog: { ask: { pl: "Masz psa?", en: "Do you have a dog?" }, keys: ["pies", "psa", "psem", "owczar", "zwierz", "dog", "shepherd", "pet"] },
  where: { ask: { pl: "Skąd jesteś?", en: "Where are you from?" }, keys: ["skad jestes", "gdzie mieszk", "z jakiego", "polsk", "ktora godzina", "u ciebie godzina", "where are you", "where do you live", "poland", "what time", "located"] },
  news: { ask: { pl: "Co nowego w Twoich programach?", en: "What's new in your apps?" }, keys: ["co nowego", "nowa wersj", "nowe wersj", "aktualizac", "changelog", "zmiany", "what s new", "whats new", "update", "release"] },
  site: { ask: { pl: "Jak powstała ta strona?", en: "How was this site made?" }, keys: ["ta strona", "te strone", "tej strony", "ta stron", "this site", "this page", "this website"] },
  github: { ask: { pl: "Gdzie jest Twój kod?", en: "Where is your code?" }, keys: ["github", "jest kod", "kod zrodl", "twoj kod", "repo", "open source", "otwarty kod", "otwartym kod", "source code", "your code"] },
  bot: { ask: { pl: "Czy jesteś botem?", en: "Are you a bot?" }, keys: ["botem", "bot", "sztuczn", "ai", "chatgpt", "gpt", "robotem", "czlowiek", "a robot", "are you human", "artificial"] },
  hello: { ask: { pl: "Cześć!", en: "Hi!" }, keys: ["czesc", "hej", "siema", "dzien dobry", "witaj", "elo", "hello", "hi", "hey"] },
  thanks: { ask: { pl: "Dzięki!", en: "Thanks!" }, keys: ["dzieki", "dziekuj", "thanks", "thank"] },
  gabi: { ask: { pl: "Jestem Gabi", en: "I'm Gabi" }, keys: ["gabi", "gabrys", "kocham"] },
  light: { ask: { pl: "Włącz jasny motyw", en: "Switch to light" }, keys: ["jasny", "jasno", "light", "bialy motyw"] },
  dark: { ask: { pl: "Włącz ciemny motyw", en: "Switch to dark" }, keys: ["ciemny", "ciemno", "dark", "czarny motyw"] },
  lang: { ask: { pl: "Switch to English", en: "Przełącz na polski" }, keys: ["po angielsku", "angielsk", "english", "po polsku", "polish", "polski"] },
} satisfies Record<string, { ask: Pair; keys: string[] }>;

export type TopicId = keyof typeof T;
/** Pytania, które zmieniają się w pasku u góry strony. */
export const EXAMPLES: string[] = ["who", "project:xdrives", "hire", "skills", "dog", "project:riffle", "music", "site"];

export function topics(locale: Locale): Topic[] {
  const pl = locale === "pl", other: Locale = pl ? "en" : "pl";
  const { site, about, services, skills, experience, now, personal, contact, projects, sections, home } = content[locale];
  const at = (key: string) => `${homePath(locale)}#${sections.find((s) => s.key === key)?.id}`;
  const all = [projects.lead, ...projects.others];
  const mine = all.map((p) => ({ title: p.title, text: p.role }));
  const links = all.map((p) => ({ label: p.title, href: projectPath(locale, p.slug!) }));
  const discord: AskLink = { label: "Discord", href: site.links.discord, out: true };
  const github: AskLink = { label: "GitHub", href: site.links.github, out: true };

  const answers: Record<TopicId, Answer> = {
    who: { text: pl ? `Jestem SKYT, a tak naprawdę Sebastian. ${site.role}, czyli junior, który ciągle się uczy, ale lubi robić rzeczy.` : `I'm SKYT, or Sebastian in real life. ${site.role}: still a junior, always learning, and I like making things.`, links: [{ label: sections[0].label, href: at("about") }] },
    projects: { text: pl ? "Cztery własne projekty działają i wciąż je rozwijam:" : "Four projects of my own are up and running, and I'm still building them:", items: mine, links },
    hire: { text: contact.lead, card: "mail", links: [discord] },
    contact: { text: contact.lead, card: "mail", links: [discord] },
    services: { text: services.kicker, items: services.items.map((s) => ({ title: s.title, text: s.text })), links: [{ label: home.writeToMe, href: at("contact") }] },
    skills: { text: about.text, items: skills.groups.map((g) => ({ title: g.name, text: g.items.join(", ") })) },
    timeline: { text: experience.lead, items: experience.years.flatMap((y) => y.stops).map((s) => ({ title: s.date, text: s.entries.map((e) => e.title).join(", ") })), links: [{ label: sections.find((s) => s.key === "experience")!.label, href: at("experience") }] },
    now: { text: `${now.items[0].title}. ${now.items[0].text}`, links: [links[0]] },
    music: { text: pl ? "Widać to na żywo, bo mój Discord wie, co gra:" : "You can see it live, because my Discord knows what's playing:", card: "discord" },
    free: { text: personal.lead },
    dog: { text: pl ? "Tak, owczarka niemieckiego. Spacery z nim to jedna z moich ulubionych rzeczy poza kodem." : "Yes, a German Shepherd. Our walks are one of my favourite things away from code.", links: [{ label: personal.title.replace(".", ""), href: at("personal") }] },
    where: { text: pl ? "Z Polski. Moją godzinę widać na dole każdej strony." : "Poland. My local time is at the bottom of every page." },
    news: { text: pl ? "Wszystkie nowe wersje opisuję na jednej stronie." : "I describe every new version on one page.", links: [{ label: pl ? "Co nowego" : "What's new", href: changelogPath(locale) }] },
    site: { text: pl ? "Przy pomocy Next.js, z nudów. Niebo, balony, dysk i owczarek to obrazy 3D zrobione specjalnie dla niej, a kod jest otwarty." : "With Next.js, out of boredom. The sky, the balloons, the drive and the dog are 3D pictures made just for it, and the code is open.", links: [{ label: pl ? "Kod tej strony" : "Code of this site", href: `${site.links.github}/portfolio`, out: true }] },
    github: { text: pl ? "Na GitHubie. xDrives, Oxytone i Riffle mają otwarty kod." : "On GitHub. xDrives, Oxytone and Riffle are open source.", links: [github] },
    bot: { text: pl ? "Tak. Odpowiada ta strona, bez żadnego AI: dopasowuje pytanie do tego, co tu napisałem. Na maile i na Discordzie odpisuję sam." : "Yes. This page answers, with no AI: it matches your question to what I wrote here. Emails and Discord I answer myself.", card: "mail" },
    hello: { text: pl ? "Cześć! Pytaj śmiało." : "Hi! Ask away." },
    thanks: { text: pl ? "Nie ma za co." : "You're welcome." },
    gabi: { text: "Gabi? Chwila…", act: "gabi" },
    light: { text: pl ? "Gotowe, jest dzień." : "Done, it's day.", act: "light" },
    dark: { text: pl ? "Gotowe, jest noc." : "Done, it's night.", act: "dark" },
    lang: { text: pl ? "The same page in English is one tap away." : "Ta sama strona po polsku jest o jedno dotknięcie stąd.", links: [{ label: pl ? "English version" : "Wersja polska", href: homePath(other) }] },
  };
  return [
    ...(Object.keys(T) as TopicId[]).map((id) => ({ id, ask: T[id].ask[locale], keys: T[id].keys, answer: answers[id] })),
    ...projectPages.map((p) => ({
      id: `project:${p.slug}`,
      ask: pl ? `Co to jest ${p.title}?` : `What is ${p.title}?`,
      keys: NAMES[p.slug],
      answer: { text: p.copy[locale].lead, card: `project:${p.slug}` as const },
    })),
  ];
}

const NAMES: Record<string, string[]> = {
  "anime-surf": ["anime surf", "animesurf", "aniworld", "anime"],
  xdrives: ["xdrive", "x drive", "sftp", "dysk", "raidrive"],
  oxytone: ["oxytone", "rustify", "spotify"],
  riffle: ["riffle", "apple music"],
};

type Detail = { keys: string[]; ask: (name: string) => Pair; answer: (slug: string, locale: Locale) => Answer | null };
const page = (slug: string) => projectPages.find((p) => p.slug === slug)!;
const repo = (slug: string): AskLink[] => (page(slug).repo ? [{ label: "GitHub", href: `https://github.com/${page(slug).repo}`, out: true }] : []);

/** Dopytania o konkretny projekt: „jak go pobrać?”, „działa na Macu?”. Bez nazwy chodzi o projekt z poprzedniego pytania. */
export const DETAILS: Detail[] = [
  {
    keys: ["pobra", "pobier", "sciagn", "zainstal", "instal", "uruchom", "download", "install", "get it", "get "],
    ask: (n) => ({ pl: `Jak pobrać ${n}?`, en: `How do I get ${n}?` }),
    answer: (slug, l) => {
      const p = page(slug), copy = p.copy[l], href = `${projectPath(l, slug)}#${l === "pl" ? "projekty" : "projects"}-files`;
      if (p.downloads) return { text: l === "pl" ? `Pliki ${p.title} są na podstronie projektu. Przy pierwszym uruchomieniu:` : `The ${p.title} files are on the project's page. On first launch:`, items: copy.firstRun?.map((f) => ({ title: f.os, text: f.text })), links: [{ label: l === "pl" ? "Pobieranie" : "Download", href }, ...repo(slug)] };
      if (p.visit) return { text: l === "pl" ? "Niczego nie trzeba pobierać, to strona." : "There's nothing to download, it's a website.", links: [{ label: p.title, href: p.visit, out: true }] };
      return { text: copy.notes?.[0] ?? copy.lead, links: repo(slug) };
    },
  },
  {
    keys: ["windows", "mac", "macu", "maca", "macos", "macbook", "macintosh", "linux", "system", "telefon", "android", "ios", "dziala na", "wymag", "works on", "run on", "phone", "require"],
    ask: (n) => ({ pl: `Na czym działa ${n}?`, en: `What does ${n} run on?` }),
    answer: (slug, l) => {
      const p = page(slug), need = p.copy[l].notes?.find((n) => /Wymaga|Requires/.test(n));
      if (!p.systems) return { text: l === "pl" ? "To strona, więc wystarczy przeglądarka. Można ją też zainstalować jak aplikację." : "It's a website, so a browser is enough. You can also install it like an app.", links: [{ label: p.title, href: p.visit!, out: true }] };
      return { text: `${p.title}: ${p.systems}.${need ? ` ${need}` : ""}`, links: [{ label: p.title, href: projectPath(l, slug) }] };
    },
  },
  {
    keys: ["powsta", "trudn", "problem", "dlaczego", "czemu", "jak zrobil", "histori", "why", "how was", "how did", "hard", "story", "made"],
    ask: (n) => ({ pl: `Co było trudne przy ${n}?`, en: `What was hard about ${n}?` }),
    answer: (slug, l) => {
      const s = page(slug).copy[l].story;
      return s ? { text: s.problem.title, items: [{ title: l === "pl" ? "Problem" : "Problem", text: s.problem.text }, { title: l === "pl" ? "Rozwiązanie" : "Solution", text: s.solution.text }], links: [{ label: l === "pl" ? "Cała historia" : "The whole story", href: projectPath(l, slug) + "#pj-story" }] } : null;
    },
  },
  {
    keys: ["darmow", "koszt", "ile kosztuje", "platn", "cena", "licencj", "free", "cost", "price", "license", "paid"],
    ask: (n) => ({ pl: `Czy ${n} jest darmowy?`, en: `Is ${n} free?` }),
    answer: (slug, l) => {
      const p = page(slug);
      return p.license ? { text: l === "pl" ? `Tak. Kod jest otwarty, na licencji ${p.license}.` : `Yes. It's open source, under ${p.license}.`, links: repo(slug) } : null;
    },
  },
  {
    keys: ["pamiec", "ram", "lekki", "lekka", "zjada", "memory", "lightweight", "heavy"],
    ask: (n) => ({ pl: `Ile pamięci zajmuje ${n}?`, en: `How much memory does ${n} use?` }),
    answer: (slug, l) => {
      const light = page(slug).copy[l].features.find((f) => f.title === "Lekki" || f.title === "Light");
      return light ? { text: light.text, links: [{ label: page(slug).title, href: projectPath(l, slug) }] } : null;
    },
  },
  {
    keys: ["potrafi", "funkcj", "umie ", "robi", "ma w sobie", "feature", "can it", "does it do", "able"],
    ask: (n) => ({ pl: `Co potrafi ${n}?`, en: `What can ${n} do?` }),
    answer: (slug, l) => ({ text: page(slug).copy[l].role + ".", items: page(slug).copy[l].features, links: [{ label: page(slug).title, href: projectPath(l, slug) }] }),
  },
];

export const LOST: Record<Locale, string> = {
  pl: "Tego tu nie napisałem. Zapytaj mnie wprost, zwykle odpisuję w ciągu doby.",
  en: "I haven't written about that here. Ask me directly, I usually reply within a day.",
};
export const TECH: Record<"yes" | "no", (name: string, group: string) => Pair> = {
  yes: (name, group) => ({ pl: `Tak, ${name} to jedno z moich narzędzi (${group}).`, en: `Yes, ${name} is one of my tools (${group}).` }),
  no: () => ({ pl: "Tego nie ma na mojej liście. Na co dzień używam:", en: "That one isn't on my list. Day to day I use:" }),
};
