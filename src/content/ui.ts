// Krótkie napisy interfejsu w obu językach. Treść strony jest w site.ts (polski) i en.ts (angielski).

export type Locale = "pl" | "en";
export const locales: Locale[] = ["pl", "en"];

const pl = {
  skip: "Przejdź do treści",
  navLabel: "Główna",
  tools: "Narzędzia",
  tech: "Technologie",
  open: "Otwórz",
  otherLang: { short: "EN", label: "English version", command: "Zmień język na angielski", done: "Switch to English" },
  theme: { toLight: "Włącz jasny motyw", toDark: "Włącz ciemny motyw", light: "Jasny motyw", dark: "Ciemny motyw", isLight: "Motyw: Dzień", isDark: "Motyw: Noc" },
  copy: { button: "Kopiuj", done: "Skopiowano", live: "Skopiowano do schowka", ok: "Skopiowano", fail: "Nie udało się skopiować:" },
  palette: {
    sections: "Sekcje", actions: "Akcje", links: "Linki", projects: "Projekty", top: "Na górę", copyEmail: "Kopiuj adres e-mail", writeEmail: "Napisz maila",
    theme: "Przełącz motyw", themeHint: "Noc / Dzień", intro: "Odtwórz intro", title: "Paleta komend", search: "Szukaj: sekcja, akcja, link…",
    results: "Wyniki", empty: "Nic nie pasuje do", choose: "wybierz", run: "uruchom", openLabel: "Otwórz paletę komend",
  },
  country: "Polska",
  now: "Teraz",
  connecting: "Łączenie",
  unavailable: "Zobacz profil",
  listening: "Słucha",
  listeningOn: "Słucha na",
  listeningIn: "Słucha w",
  playing: "Gra w",
  of: "z",
  building: "Rozwijam",
  availability: "Dostępność",
  day: { night: "pewnie śpię", morning: "rano, kawa", day: "w ciągu dnia", evening: "wieczór", late: "późno, ale jeszcze siedzę" },
  discord: {
    live: "Discord / na żywo", loading: "Ładowanie statusu Discord", statusDown: "Status niedostępny",
    down: "Nie udało się teraz pobrać statusu. Profil na Discordzie działa normalnie.",
    desktop: "Komputer", mobile: "Telefon", web: "Przeglądarka", badges: "Odznaki Discord", none: "Brak aktywności w tej chwili",
    openProfile: "Otwórz profil na Discordzie", onDiscord: "na Discordzie",
    status: { online: "Online", idle: "Zaraz wracam", dnd: "Nie przeszkadzać", offline: "Offline" },
    activity: { playing: "Gra w", streaming: "Streamuje", listening: "Słucha", watching: "Ogląda", competing: "Rywalizuje w", other: "Aktywność" },
  },
  github: { last: "Ostatnio", weeks: "Aktywność z 4 tygodni", repos: "Repozytoria", stars: "Gwiazdki", followers: "Obserwujący", since: "Od", today: "dziś", down: "GitHub chwilowo nie odpowiada.", profile: "Zobacz profil" },
  toTop: "Do góry ↑",
  glass: { sections: "Sekcje", more: "Zobacz projekt" },
  project: {
    eyebrow: "Projekt", back: "Wszystkie projekty", download: "Pobierz", downloadFor: "Pobierz na", visit: "Otwórz", code: "Kod na GitHubie",
    features: "Co potrafi", story: "Jak to powstało", twist: "Po drodze", problem: "Problem", solution: "Rozwiązanie", install: "Pobieranie", notes: "Dobrze wiedzieć", next: "Następny projekt", stack: "Zbudowane w",
    version: "Wersja", released: "Wydano", downloads: "Pobrania", license: "Licencja", systems: "Systemy", status: "Stan", file: "Plik", size: "Rozmiar",
    allFiles: "Wszystkie wydania na GitHubie", firstRun: "Pierwsze uruchomienie", homebrew: "albo przez Homebrew", shot: "Zrzut ekranu",
  },
  changelog: { title: "Co nowego", lead: "Nowe wersje xDrives i Oxytone.", onGithub: "Wydanie na GitHubie", empty: "GitHub chwilowo nie odpowiada." },
  notFound: { title: "404: Nie znaleziono", code: "Błąd 404", text: "Ta strona nie istnieje albo została przeniesiona.", back: "Wróć na stronę główną" },
};

export type Ui = typeof pl;

const en: Ui = {
  skip: "Skip to content",
  navLabel: "Main",
  tools: "Tools",
  tech: "Technologies",
  open: "Open",
  otherLang: { short: "PL", label: "Wersja polska", command: "Switch to Polish", done: "Przełącz na polski" },
  theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme", light: "Light theme", dark: "Dark theme", isLight: "Theme: Day", isDark: "Theme: Night" },
  copy: { button: "Copy", done: "Copied", live: "Copied to clipboard", ok: "Copied", fail: "Could not copy:" },
  palette: {
    sections: "Sections", actions: "Actions", links: "Links", projects: "Projects", top: "Back to top", copyEmail: "Copy email address", writeEmail: "Write an email",
    theme: "Switch theme", themeHint: "Night / Day", intro: "Replay intro", title: "Command palette", search: "Search: section, action, link…",
    results: "Results", empty: "Nothing matches", choose: "select", run: "run", openLabel: "Open command palette",
  },
  country: "Poland",
  now: "Now",
  connecting: "Connecting",
  unavailable: "View profile",
  listening: "Listening to",
  listeningOn: "Listening on",
  listeningIn: "Listening in",
  playing: "Playing",
  of: "of",
  building: "Building",
  availability: "Availability",
  day: { night: "probably asleep", morning: "morning, coffee", day: "daytime", evening: "evening", late: "late, but still up" },
  discord: {
    live: "Discord / live", loading: "Loading Discord status", statusDown: "Status unavailable",
    down: "Couldn't load the status right now. The Discord profile itself works fine.",
    desktop: "Desktop", mobile: "Phone", web: "Browser", badges: "Discord badges", none: "No activity right now",
    openProfile: "Open Discord profile", onDiscord: "on Discord",
    status: { online: "Online", idle: "Be right back", dnd: "Do not disturb", offline: "Offline" },
    activity: { playing: "Playing", streaming: "Streaming", listening: "Listening to", watching: "Watching", competing: "Competing in", other: "Activity" },
  },
  github: { last: "Latest", weeks: "Activity over 4 weeks", repos: "Repositories", stars: "Stars", followers: "Followers", since: "Since", today: "today", down: "GitHub isn't responding right now.", profile: "View profile" },
  toTop: "Back to top ↑",
  glass: { sections: "Sections", more: "See the project" },
  project: {
    eyebrow: "Project", back: "All projects", download: "Download", downloadFor: "Download for", visit: "Open", code: "Code on GitHub",
    features: "What it does", story: "How it was made", twist: "Along the way", problem: "Problem", solution: "Solution", install: "Download", notes: "Good to know", next: "Next project", stack: "Built with",
    version: "Version", released: "Released", downloads: "Downloads", license: "License", systems: "Systems", status: "Status", file: "File", size: "Size",
    allFiles: "All releases on GitHub", firstRun: "First launch", homebrew: "or with Homebrew", shot: "Screenshot",
  },
  changelog: { title: "What's new", lead: "New versions of xDrives and Oxytone.", onGithub: "Release on GitHub", empty: "GitHub isn't responding right now." },
  notFound: { title: "404: Not found", code: "Error 404", text: "This page doesn't exist or has moved.", back: "Back to the home page" },
};

export const ui: Record<Locale, Ui> = { pl, en };

/** Dictionary for code outside React (toasts): follows <html lang>. */
export const uiNow = (): Ui => ui[document.documentElement.lang === "en" ? "en" : "pl"];

export const homePath = (locale: Locale) => (locale === "en" ? "/en" : "/");
export const changelogPath = (locale: Locale) => (locale === "en" ? "/en/changelog" : "/co-nowego");
export const projectPath = (locale: Locale, slug: string) => (locale === "en" ? `/en/projects/${slug}` : `/projekty/${slug}`);

/** "1 pobranie", "3 pobrania", "12 pobrań" / "1 download", "12 downloads". */
export function downloadsText(locale: Locale, n: number) {
  const num = n.toLocaleString(locale);
  if (locale === "en") return `${num} ${n === 1 ? "download" : "downloads"}`;
  const form = new Intl.PluralRules("pl").select(n);
  return `${num} ${form === "one" ? "pobranie" : form === "few" ? "pobrania" : "pobrań"}`;
}
