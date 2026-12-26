// Krótkie napisy interfejsu w obu językach. Treść strony jest w site.ts (polski) i en.ts (angielski).

export type Locale = "pl" | "en";
export const locales: Locale[] = ["pl", "en"];

const pl = {
  skip: "Przejdź do treści",
  navLabel: "Główna",
  tech: "Technologie",
  open: "Otwórz",
  otherLang: { short: "EN", label: "English version" },
  copy: { button: "Kopiuj", done: "Skopiowano", live: "Skopiowano do schowka", ok: "Skopiowano", fail: "Nie udało się skopiować:" },
  menu: { open: "Menu", close: "Zamknij menu", title: "Menu", theme: "Motyw", system: "Motyw systemu", light: "Jasny motyw", dark: "Ciemny motyw", home: "Start" },
  ask: {
    label: "O co chcesz zapytać?", tryIt: "Spróbuj:", docked: "Zapytaj o cokolwiek…", send: "Zapytaj", close: "Zamknij rozmowę", title: "Zapytaj SKYT-a",
    note: "Odpowiada ta strona, bez AI. Zna tylko to, co tu napisałem.", more: "Możesz też zapytać", copyMail: "Kopiuj adres", again: "Od nowa",
  },
  links: "Linki",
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
  toTop: "Do góry",
  more: "Zobacz projekt",
  fresh: "Nowe",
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
  tech: "Technologies",
  open: "Open",
  otherLang: { short: "PL", label: "Wersja polska" },
  copy: { button: "Copy", done: "Copied", live: "Copied to clipboard", ok: "Copied", fail: "Could not copy:" },
  menu: { open: "Menu", close: "Close menu", title: "Menu", theme: "Theme", system: "System theme", light: "Light theme", dark: "Dark theme", home: "Home" },
  ask: {
    label: "What would you like to know?", tryIt: "Try:", docked: "Ask anything…", send: "Ask", close: "Close the conversation", title: "Ask SKYT",
    note: "This page answers, without AI. It only knows what I wrote here.", more: "You can also ask", copyMail: "Copy the address", again: "Start over",
  },
  links: "Links",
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
  toTop: "Back to top",
  more: "See the project",
  fresh: "New",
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
