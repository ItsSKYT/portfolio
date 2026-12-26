// Cała polska treść strony. Angielska jest w en.ts (ten sam układ), podstrony projektów w projects.ts.

import type { Status } from "@/components/skyt/Primitives";

export const site = {
  /** Publiczny adres (meta/OG). Nadpisz zmienną SITE_URL przy buildzie. */
  url: process.env.SITE_URL ?? "https://skyt.dev",
  name: "SKYT",
  realName: "Sebastian",
  role: "Junior Full Stack Developer",
  location: "Polska",
  description: "SKYT, Junior Full Stack Developer. Robię strony i apki od frontu po backend. Twórca anime.surf.",
  email: "hello@skyt.dev",
  discordId: "490026522560823296",
  github: "ItsSKYT",
  availability: "Szukam ciekawych projektów",

  links: {
    github: "https://github.com/ItsSKYT",
    discord: "https://discord.com/users/490026522560823296",
    spotify: "https://open.spotify.com/user/puede.santiago?si=677482f8b65e476e",
  },

  footer: {
    year: 2026,
    note: "Zbudowane przy pomocy Next.js z nudów.",
  },
};

export type SectionKey = "about" | "services" | "projects" | "skills" | "experience" | "now" | "personal" | "contact";
export type Section = { key: SectionKey; id: string; label: string };

export type ProjectItem = {
  index: string;
  year: string;
  title: string;
  /** Podstrona projektu (slug z projects.ts). */
  slug?: string;
  status: Status;
  statusLabel: string;
  role: string;
  description: string;
  facts?: { label: string; value: string }[];
  stack: string[];
};

/** Numerowane sekcje w kolejności wyświetlania: numery w nagłówkach i nawigacji liczą się stąd. */
export const sections = [
  { key: "about", id: "o-mnie", label: "O mnie" },
  { key: "projects", id: "projekty", label: "Projekty" },
  { key: "services", id: "co-robie", label: "Co robię" },
  { key: "skills", id: "umiejetnosci", label: "Umiejętności" },
  { key: "experience", id: "os-czasu", label: "Oś czasu" },
  { key: "now", id: "obecnie", label: "Obecnie" },
  { key: "personal", id: "poza-kodem", label: "Poza kodem" },
  { key: "contact", id: "kontakt", label: "Kontakt" },
] satisfies Section[];

export const hero = {
  hello: "Cześć, jestem SKYT",
  lead: "Tworzę",
  words: ["strony.", "aplikacje.", "API.", "backendy."],
  srLead: "strony i aplikacje.",
  tagline: "Wciąż się uczę, ale myślę, że wychodzi mi to nienajgorzej. Frontend, backend, baza danych, wdrożenie na serwer.",
};

export const about = {
  /** Wielkie zdanie. W klamrach są małe rzeczy między słowami: oko, przełącznik motywu, baza i puls serwera. */
  statement:
    "SKYT {eye} to tak naprawdę Sebastian. Jestem jeszcze juniorem, czyli ciągle się uczę, ale lubię robić rzeczy: od interfejsu, {switch} przez API i bazę, {base} aż po trzymanie tego {pulse} na produkcji.",
  things: { eye: "Oko, które patrzy za Tobą", switch: "Przełącz motyw", base: "Baza danych", pulse: "Puls serwera" },
  text:
    "Najczęściej siedzę w React / Next.js i Node.js, a aplikacje na komputer piszę w Rust. Do tego bazy danych, proxy, serwer, wdrożenie. Wszystko, czego potrzebujesz do działania aplikacji.",
  stats: [
    { value: "4", label: "działające własne projekty" },
    { value: "10+", label: "zrealizowanych projektów" },
    { value: "500+", label: "godzin nauki" },
    { value: "1000+", label: "godzin kodowania" },
  ],
};

export const services = {
  title: "Od interfejsu po serwer.",
  kicker: "Wszystko, czego potrzebujesz do działania aplikacji.",
  items: [
    { title: "Strony internetowe", text: "Od interfejsu po gotowy, działający serwis. Najczęściej w React i Next.js.", tags: ["Next.js", "React", "Tailwind CSS"] },
    { title: "Aplikacje webowe", text: "Interaktywne aplikacje, w których front i backend grają razem.", tags: ["TypeScript", "Redux", "Framer Motion"] },
    { title: "Aplikacje na komputer", text: "Lekkie, natywne programy na Windows, macOS i Linuksa. Bez przeglądarki w środku.", tags: ["Rust", "GPUI", "Tokio"] },
    { title: "API i backend", text: "Serwer i API, które spinają aplikację z danymi.", tags: ["Node.js", "Express", "GraphQL", "tRPC"] },
    { title: "Bazy danych i wdrożenie", text: "Bazy danych, proxy, serwer i wdrożenie. Też to, co dzieje się po premierze.", tags: ["PostgreSQL", "Prisma", "Caddy", "Cloudflare"] },
  ],
};

export const projects: { title: string; lead: ProjectItem; others: ProjectItem[] } = {
  title: "Rzeczy, które działają.",
  lead: {
    index: "01",
    year: "od 03.2025",
    title: "anime.surf",
    slug: "anime-surf",
    status: "building",
    statusLabel: "Wciąż rozwijany",
    role: "Platforma z anime",
    description:
      "Strona do oglądania anime z masą funkcji. Jest ich tyle, że ciężko je wszystkie wypisać, najlepiej sprawdzić samemu. Projekt cały czas się rozwija i regularnie dochodzą nowe funkcje.",
    facts: [
      { label: "Rola", value: "Owner & Maintainer" },
      { label: "Start", value: "Marzec 2025" },
      { label: "Wcześniej", value: "AniWorld.pl" },
      { label: "Pierwsza wersja", value: "W 3 dni" },
    ],
    stack: ["Next.js", "Tailwind CSS", "Node.js", "Axios", "Prisma", "MariaDB", "Express", "Caddy", "Cloudflare"],
  },
  others: [
    {
      index: "02",
      year: "od 08.2026",
      title: "xDrives",
      slug: "xdrives",
      status: "building",
      statusLabel: "Wciąż rozwijany",
      role: "Zdalne dyski jak lokalne",
      description: "Serwery i chmura jako zwykłe dyski w systemie. Otwarty kod, bez reklam i bez śledzenia.",
      stack: ["Rust", "GPUI", "SMB", "FUSE"],
    },
    {
      index: "03",
      year: "od 12.2026",
      title: "Oxytone",
      slug: "oxytone",
      status: "building",
      statusLabel: "Wciąż rozwijany",
      role: "Lekki klient Spotify",
      description: "Dawniej Rustify. Ta sama muzyka, ułamek pamięci. Działa na Windows, Linuksie i macOS, otwarty kod.",
      stack: ["Rust", "GPUI", "Tokio"],
    },
    {
      index: "04",
      year: "od 12.2026",
      title: "Riffle",
      slug: "riffle",
      status: "building",
      statusLabel: "Wciąż rozwijany",
      role: "Lekki klient Apple Music",
      description: "Czarno-biały i natywny, na Windows. Muzykę gra oficjalny odtwarzacz Apple. Otwarty kod.",
      stack: ["Rust", "GPUI", "WebView2"],
    },
  ],
};

export const skills = {
  title: "Narzędzia na co dzień.",
  lead: "Wybierz ikonkę, a pokażę, gdzie tego używam.",
  words: { all: "Wszystko", filter: "Dziedzina", list: "Technologie", made: "Użyte w", offer: "Robię w tym", near: "Z tej samej dziedziny" },
  groups: [
    { name: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Redux", "Shadcn/UI"] },
    { name: "Backend", items: ["Node.js", "Express", "Axios", "GraphQL", "tRPC", "Python", "C++"] },
    { name: "Aplikacje na komputer", items: ["Rust", "GPUI", "Tokio"] },
    { name: "Bazy danych", items: ["PostgreSQL", "MariaDB", "MongoDB", "Redis", "Prisma"] },
    { name: "DevOps i chmura", items: ["Caddy", "Cloudflare", "Windows Server", "Linux"] },
  ],
};

export type TimelineStop = { date: string; entries: { title: string; slug: string; role: string; text: string }[] };

export const experience: { title: string; lead: string; years: { year: "2025" | "2026"; stops: TimelineStop[] }[] } = {
  title: "Krok po kroku.",
  lead: "Pracowałem nad wieloma projektami, od stron internetowych po serwery FiveM. Ciężko byłoby wylistować wszystkie, ale te cztery mają swoją datę.",
  years: [
    {
      year: "2025",
      stops: [
        {
          date: "Marzec 2025",
          entries: [
            {
              title: "anime.surf",
              slug: "anime-surf",
              role: "Owner & Maintainer",
              text: "Wcześniej znana jako AniWorld.pl. Projekt założony właściwie z nudów. Pierwsza wersja strony powstała w 3 dni. Dużo się przy nim nauczyłem i wciąż go rozwijam.",
            },
          ],
        },
      ],
    },
    {
      year: "2026",
      stops: [
        {
          date: "Sierpień 2026",
          entries: [
            {
              title: "xDrives",
              slug: "xdrives",
              role: "Zdalne dyski jak lokalne",
              text: "Pierwsza wersja wyszła pod koniec sierpnia. W grudniu napisałem program od nowa: jeden natywny plik na Windows, macOS i Linuksa, bez instalowania sterowników.",
            },
          ],
        },
        {
          date: "Grudzień 2026",
          entries: [
            {
              title: "Oxytone",
              slug: "oxytone",
              role: "Lekki klient Spotify",
              text: "Na początku jako Rustify. Trzy tygodnie później dostał nową nazwę, nowy wygląd i własny silnik odtwarzania.",
            },
            {
              title: "Riffle",
              slug: "riffle",
              role: "Lekki klient Apple Music",
              text: "Po Spotify przyszła pora na Apple Music. Interfejs jest natywny, a muzykę gra oficjalny odtwarzacz Apple.",
            },
          ],
        },
      ],
    },
  ],
};

export const now = {
  title: "Wciąż się uczę.",
  kicker: "Jestem jeszcze juniorem, czyli ciągle się uczę. Ale lubię robić rzeczy i myślę, że wychodzi mi to nienajgorzej.",
  items: [
    { label: "Rozwijam", title: "anime.surf", text: "Projekt cały czas się rozwija i regularnie dodaję nowe funkcje." },
    { label: "Na co dzień", title: "React / Next.js i Node.js", text: "Tu siedzę najczęściej, ale to nie jedyne, co potrafię." },
    { label: "Szukam", title: "Ciekawych projektów i współpracy", text: "Strony, aplikacje, API, bazy danych i wdrożenie. Mail albo Discord." },
  ],
};

export const personal = {
  title: "Poza kodem.",
  lead: "Poza kodem uwielbiam gry, oglądanie anime, spacery z moim owczarkiem niemieckim i wiele innych rzeczy.",
  text: "Najprościej złapać mnie na Discordzie. Niżej widać na żywo, czy jestem dostępny i czego akurat słucham.",
  interests: ["Gry", "Anime", "Spacery z owczarkiem niemieckim"],
};

export const contact = {
  lead: "Szukam ciekawych projektów i współpracy. Mail albo Discord, zwykle odpisuję w ciągu doby.",
  title: "Napisz",
};

/** Ukryta niespodzianka: serduszko w stopce (3 szybkie kliknięcia). */
export const easterEgg = {
  heartLabel: "Serduszko",
  question: "Czy nazywasz się Gabi?",
  yes: "Tak",
  no: "Nie",
  message: "Kocham Cię",
  note: "Dla Gabi",
  close: "Zamknij",
};

/** Stałe napisy strony głównej. */
export const home = {
  seeProjects: "Zobacz projekty",
  writeToMe: "Napisz do mnie",
  write: "Napisz",
};

export const pl = { site, sections: sections as Section[], hero, about, services, projects, skills, experience, now, personal, contact, home, easterEgg };
export type Content = typeof pl;
