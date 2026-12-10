// Podstrony projektów (/projekty/… i /en/projects/…), w kolejności przycisku „Następny projekt”.

import type { Locale } from "./ui";

export type Os = "windows" | "macos" | "linux";

export type Download = {
  os: Os;
  label: Record<Locale, string>;
  /** Pasuje do nazwy pliku w najnowszym wydaniu na GitHubie. */
  match: RegExp;
  /** Domyślny plik dla tego systemu (przycisk u góry strony). */
  main?: boolean;
};

type Copy = {
  role: string;
  lead: string;
  imageAlt?: string;
  features: { title: string; text: string }[];
  firstRun?: { os: string; text: string }[];
  notes?: string[];
  facts?: { label: string; value: string }[];
};

export type Project = {
  slug: string;
  title: string;
  /** Publiczne repo „właściciel/nazwa”: stąd wersja, pobrania i pliki. */
  repo?: string;
  visit?: string;
  image?: Record<Locale, { src: string; width: number; height: number }>;
  /** Obrazek podglądu linku. */
  og: string;
  stack: string[];
  license?: string;
  systems?: string;
  downloads?: Download[];
  brew?: string;
  copy: Record<Locale, Copy>;
};

const both = (src: string, width: number, height: number) => ({ pl: { src, width, height }, en: { src, width, height } });
const same = (label: string) => ({ pl: label, en: label });

export const projectPages: Project[] = [
  {
    slug: "anime-surf",
    title: "anime.surf",
    visit: "https://anime.surf",
    image: both("/projects/anime-surf.webp", 1440, 900),
    og: "/og/anime-surf.png",
    stack: ["Next.js", "React", "TypeScript", "Prisma", "MariaDB", "Express", "Caddy", "Cloudflare"],
    copy: {
      pl: {
        role: "Platforma z anime",
        lead: "Strona do oglądania anime z polskimi napisami. Odtwarzacz, katalog, znajomi i wspólne oglądanie w jednym miejscu.",
        imageAlt: "Strona główna anime.surf",
        features: [
          { title: "Własny odtwarzacz", text: "Wybór źródła i jakości, polskie napisy, miniatury na pasku i powrót do miejsca przerwania." },
          { title: "Wspólne oglądanie", text: "Ten sam odcinek, ta sama sekunda. Wystarczy link, bez zakładania konta." },
          { title: "Offline", text: "Odcinki można pobrać i obejrzeć bez internetu, a stronę zainstalować jak aplikację." },
          { title: "Szukanie po zrzucie", text: "Wrzucasz kadr, a strona mówi, z jakiego jest anime." },
          { title: "Co dziś obejrzeć?", text: "Trzy pytania i trzy propozycje, gdy nie możesz się zdecydować." },
          { title: "Znajomi i osiągnięcia", text: "Czat, grupy, profile, listy i rangi za obejrzane odcinki. Do tego własny bot na Discordzie." },
        ],
        facts: [{ label: "Rola", value: "Owner & Maintainer" }, { label: "Start", value: "Marzec 2025" }, { label: "Wcześniej", value: "AniWorld.pl" }, { label: "Pierwsza wersja", value: "W 3 dni" }],
        notes: [
          "Działa na dwóch serwerach. Gdy główny ma kłopoty, drugi przejmuje ruch.",
          "Nowa wersja wchodzi bez przerwy w działaniu, a nieudana sama się wycofuje.",
          "Strona jest po polsku.",
        ],
      },
      en: {
        role: "Anime platform",
        lead: "A site for watching anime with Polish subtitles. A player, a catalogue, friends and watch parties in one place.",
        imageAlt: "The anime.surf home page",
        features: [
          { title: "Its own player", text: "Choice of source and quality, Polish subtitles, timeline thumbnails, and it resumes where you stopped." },
          { title: "Watch parties", text: "The same episode at the same second. All you need is a link, no account." },
          { title: "Offline", text: "Download episodes to watch without internet, and install the site like an app." },
          { title: "Search by screenshot", text: "Drop in a frame and the site tells you which anime it's from." },
          { title: "What to watch tonight?", text: "Three questions, three suggestions, for when you can't decide." },
          { title: "Friends and achievements", text: "Chat, groups, profiles, lists, and ranks for watched episodes. Plus a Discord bot of its own." },
        ],
        facts: [{ label: "Role", value: "Owner & Maintainer" }, { label: "Started", value: "March 2025" }, { label: "Formerly", value: "AniWorld.pl" }, { label: "First version", value: "In 3 days" }],
        notes: [
          "Runs on two servers. If the main one has trouble, the other takes over.",
          "New versions go live with no downtime, and a failed one rolls itself back.",
          "The site itself is in Polish.",
        ],
      },
    },
  },
  {
    slug: "xdrives",
    title: "xDrives",
    repo: "ItsSKYT/xDrives",
    image: { pl: { src: "/projects/xdrives-pl.webp", width: 1600, height: 780 }, en: { src: "/projects/xdrives-en.webp", width: 1600, height: 780 } },
    og: "/og/xdrives.png",
    stack: ["Rust", "GPUI", "Tokio", "SMB", "FUSE"],
    license: "MIT",
    systems: "Windows, macOS, Linux",
    brew: "xdrives",
    downloads: [
      { os: "windows", label: same("Windows"), match: /windows-x64\.exe$/, main: true },
      { os: "macos", label: same("macOS, Apple Silicon"), match: /macos-arm64\.dmg$/, main: true },
      { os: "macos", label: same("macOS, Intel"), match: /macos-x64\.dmg$/ },
      { os: "linux", label: same("Linux x64, .deb"), match: /linux-x86_64\.deb$/ },
      { os: "linux", label: same("Linux x64, .tar.gz"), match: /linux-x86_64\.tar\.gz$/ },
      { os: "linux", label: same("Linux ARM, .deb"), match: /linux-aarch64\.deb$/ },
      { os: "linux", label: same("Linux ARM, .tar.gz"), match: /linux-aarch64\.tar\.gz$/ },
    ],
    copy: {
      pl: {
        role: "Zdalne dyski jak lokalne",
        lead: "Podłącza serwery i chmury jako zwykłe dyski: litery w Windows, wolumeny na Macu, katalogi w Linuksie. Jeden program, bez reklam i bez śledzenia.",
        imageAlt: "xDrives: lista dysków, nowy dysk i ustawienia",
        features: [
          { title: "Dziewięć rodzajów dysków", text: "SFTP, WebDAV, FTP, FTPS, S3, SMB, Google Drive, OneDrive i Dropbox." },
          { title: "Zapis nie czeka na sieć", text: "Pliki trafiają najpierw na Twój dysk i wysyłają się w tle. Po awarii wysyłka rusza dalej." },
          { title: "Szybki odczyt", text: "Dane pobierają się z wyprzedzeniem i zostają w pamięci podręcznej." },
          { title: "Nic nie ginie po cichu", text: "Gdy plik zmienił się w dwóch miejscach naraz, zostają obie wersje." },
          { title: "SSH jednym kliknięciem", text: "Terminal na serwerze otworzysz prosto z programu." },
          { title: "Bezpieczne hasła", text: "Trzyma je system: Menedżer poświadczeń, pęk kluczy albo Secret Service." },
        ],
        firstRun: [
          { os: "Windows", text: "Niczego nie trzeba instalować. W oknie SmartScreen wybierz „Więcej informacji”, potem „Uruchom mimo to”." },
          { os: "macOS", text: "Przeciągnij xDrives do Programów i otwórz. Potem zezwól na niego w Ustawieniach systemowych, w „Prywatność i ochrona”." },
          { os: "Linux", text: "Potrzebny jest pakiet fuse3." },
        ],
        notes: [
          "Wymaga Windows 11 24H2, macOS 12, Ubuntu 22.04 albo Debiana 12. Nowsze też działają.",
          "Google Drive, OneDrive i Dropbox wymagają własnego identyfikatora aplikacji. Formularz podpowiada, gdzie go utworzyć.",
          "Na Macu tagi i etykiety Findera nie zapisują się na serwerach. Treść plików jest bezpieczna.",
        ],
      },
      en: {
        role: "Remote drives, like local ones",
        lead: "Mounts servers and cloud storage as regular drives: letters in Windows, volumes on a Mac, folders in Linux. One program, no ads, no tracking.",
        imageAlt: "xDrives: drive list, new drive and settings",
        features: [
          { title: "Nine kinds of drives", text: "SFTP, WebDAV, FTP, FTPS, S3, SMB, Google Drive, OneDrive and Dropbox." },
          { title: "Saving doesn't wait", text: "Files land on your disk first and upload in the background. After a crash, the upload resumes." },
          { title: "Fast reading", text: "Data is fetched ahead and kept in a cache." },
          { title: "No silent overwrites", text: "If a file changed in two places at once, you keep both versions." },
          { title: "SSH in one click", text: "Open a terminal on the server straight from the app." },
          { title: "Safe passwords", text: "The system keeps them: Credential Manager, the keychain or Secret Service." },
        ],
        firstRun: [
          { os: "Windows", text: "There's nothing to install. In SmartScreen choose “More info”, then “Run anyway”." },
          { os: "macOS", text: "Drag xDrives to Applications and open it. Then allow it in System Settings, under “Privacy & Security”." },
          { os: "Linux", text: "You need the fuse3 package." },
        ],
        notes: [
          "Requires Windows 11 24H2, macOS 12, Ubuntu 22.04 or Debian 12, or anything newer.",
          "Google Drive, OneDrive and Dropbox need your own client ID. The form shows where to create one.",
          "On a Mac, Finder tags and labels are not stored on remote servers. File contents are safe.",
        ],
      },
    },
  },
  {
    slug: "rustify",
    title: "Rustify",
    repo: "ItsSKYT/rustify",
    image: both("/projects/rustify.webp", 1440, 900),
    og: "/og/rustify.png",
    stack: ["Rust", "GPUI", "Tokio"],
    license: "GPL-3.0",
    systems: "Windows, macOS, Linux",
    brew: "rustify",
    downloads: [
      { os: "windows", label: same("Windows"), match: /windows-x64\.zip$/, main: true },
      { os: "macos", label: same("macOS, Apple Silicon"), match: /macos-arm64\.zip$/, main: true },
      { os: "linux", label: same("Linux x64"), match: /linux-x64\.tar\.gz$/, main: true },
      { os: "linux", label: same("Linux ARM"), match: /linux-arm64\.tar\.gz$/ },
    ],
    copy: {
      pl: {
        role: "Lekki klient Spotify",
        lead: "Ta sama muzyka i ta sama biblioteka, ułamek pamięci. Natywny program zamiast przeglądarki przebranej za odtwarzacz.",
        imageAlt: "Rustify, poglądowa makieta z przykładową zawartością",
        features: [
          { title: "Lekki", text: "Okno zajmuje około 115 MB pamięci. Oficjalna aplikacja na tym samym komputerze: około 400 MB." },
          { title: "Cała biblioteka", text: "Polubione, playlisty, albumy, wykonawcy i podcasty. Playlisty da się też edytować." },
          { title: "Teksty piosenek", text: "Przewijają się z muzyką. Kliknięcie linijki przenosi w to miejsce utworu." },
          { title: "AI DJ i radio", text: "DJ Spotify z zapowiedziami, radio utworu i autoodtwarzanie." },
          { title: "Twoje urządzenia", text: "Przenosisz muzykę między telefonem, komputerem i Rustify." },
          { title: "Cztery języki", text: "Polski, angielski, niemiecki i hiszpański." },
        ],
        firstRun: [
          { os: "Windows", text: "Rozpakuj i uruchom rustify.exe." },
          { os: "macOS", text: "Przenieś Rustify.app do Programów. Za pierwszym razem kliknij prawym przyciskiem i wybierz „Otwórz”." },
          { os: "Linux", text: "Rozpakuj i uruchom ./install.sh." },
        ],
        notes: [
          "Potrzebujesz Spotify Premium i darmowego odtwarzacza Soloist od Spotify. Instrukcja jest na GitHubie.",
          "Wczesna wersja, więc coś może nie działać.",
          "To nieoficjalny program, niezwiązany ze Spotify AB. Używasz na własne ryzyko.",
        ],
      },
      en: {
        role: "A lightweight Spotify client",
        lead: "The same music and the same library, a fraction of the memory. A native program instead of a browser dressed up as a player.",
        imageAlt: "Rustify, illustrative mockup with sample content",
        features: [
          { title: "Light", text: "The window takes about 115 MB of memory. The official app on the same computer: about 400 MB." },
          { title: "Your whole library", text: "Liked songs, playlists, albums, artists and podcasts. You can edit playlists too." },
          { title: "Lyrics", text: "They scroll with the music. Click a line to jump to it." },
          { title: "AI DJ and radio", text: "Spotify's DJ with its introductions, track radio and autoplay." },
          { title: "Your devices", text: "Move the music between your phone, computer and Rustify." },
          { title: "Four languages", text: "English, Polish, German and Spanish." },
        ],
        firstRun: [
          { os: "Windows", text: "Unzip and run rustify.exe." },
          { os: "macOS", text: "Move Rustify.app to Applications. The first time, right-click it and choose “Open”." },
          { os: "Linux", text: "Unpack and run ./install.sh." },
        ],
        notes: [
          "You need Spotify Premium and Spotify's free Soloist player. The guide is on GitHub.",
          "It's an early version, so some things may not work.",
          "An unofficial program, not affiliated with Spotify AB. Use it at your own risk.",
        ],
      },
    },
  },
];

export const getProject = (slug: string) => projectPages.find((p) => p.slug === slug);
