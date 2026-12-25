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

type Chapter = { title: string; text: string };
type Copy = {
  role: string;
  lead: string;
  imageAlt?: string;
  features: { title: string; text: string }[];
  /** Historia powstania: co było trudne, jak to rozwiązałem i co wyszło po drodze. Bez niej sekcji nie ma. */
  story?: { problem: Chapter; solution: Chapter; twist: Chapter };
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
        story: {
          problem: {
            title: "Dysk zwykle potrzebuje sterownika.",
            text: "Żeby system pokazał serwer jako zwykły dysk, program przeważnie musi dołożyć mu sterownik. W wersji 1.x był to inny dodatek na Windows, inny na Maca, a okno rysowała przeglądarka w środku.",
          },
          solution: {
            title: "System już umie podłączać dyski z sieci.",
            text: "W 2.0 napisałem wszystko od nowa. W Windows i na Macu xDrives uruchamia mały serwer SMB, dostępny tylko z Twojego komputera, a system podłącza go jak każdy dysk sieciowy. W Linuksie wystarcza FUSE. Został jeden plik i zero sterowników.",
          },
          twist: {
            title: "Test, który ubija program.",
            text: "Zapis nie czeka na sieć, więc awaria w złym momencie mogłaby zgubić plik. Jeden z testów wyłącza xDrives nagle, zaraz po zapisie, uruchamia go ponownie i sprawdza, czy na serwer trafiło wszystko co do bajta.",
          },
        },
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
        story: {
          problem: {
            title: "A drive usually needs a driver.",
            text: "For the system to show a server as a regular drive, a program normally has to add a driver. Version 1.x used one add-on for Windows and another for the Mac, and its window was drawn by a browser inside.",
          },
          solution: {
            title: "The system already knows how to mount network drives.",
            text: "For 2.0 I rewrote everything. On Windows and the Mac, xDrives starts a small SMB server that only your computer can reach, and the system mounts it like any network drive. On Linux, FUSE is enough. What's left is one file and no drivers.",
          },
          twist: {
            title: "A test that kills the program.",
            text: "Saving doesn't wait for the network, so a crash at the wrong moment could lose a file. One of the tests stops xDrives dead right after a save, starts it again and checks that every byte reached the server.",
          },
        },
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
    slug: "oxytone",
    title: "Oxytone",
    repo: "ItsSKYT/Oxytone",
    image: both("/projects/oxytone.webp", 1484, 921),
    og: "/og/oxytone.png",
    stack: ["Rust", "GPUI", "Tokio"],
    license: "GPL-3.0",
    systems: "Windows, macOS, Linux",
    brew: "oxytone",
    downloads: [
      { os: "windows", label: same("Windows"), match: /windows-x64\.zip$/, main: true },
      { os: "macos", label: same("macOS, Apple Silicon"), match: /macos-arm64\.zip$/, main: true },
      { os: "linux", label: same("Linux x64"), match: /linux-x64\.tar\.gz$/, main: true },
      { os: "linux", label: same("Linux ARM"), match: /linux-arm64\.tar\.gz$/ },
    ],
    copy: {
      pl: {
        role: "Lekki klient Spotify",
        lead: "Dawniej Rustify. Ta sama muzyka i ta sama biblioteka, ułamek pamięci. Natywny program, bez przeglądarki w środku.",
        imageAlt: "Oxytone w trybie demo, ze zmyślonymi utworami",
        features: [
          { title: "Lekki", text: "Około 120 MB pamięci i jeden program wielkości 28 MB." },
          { title: "Gra samodzielnie", text: "Wbudowany silnik nie potrzebuje innych programów i działa też z darmowym kontem." },
          { title: "DJ, z którym pogadasz", text: "Napisz, na co masz ochotę, albo daj mu wybrać. Mówi między utworami i sam uzupełnia kolejkę." },
          { title: "Twoje brzmienie", text: "12-pasmowy korektor, siedem efektów i jakość aż do bezstratnego FLAC, zależnie od konta." },
          { title: "Teksty i pliki z dysku", text: "Teksty przewijają się z muzyką. Zagra też Twoje MP3, FLAC, OGG, WAV i M4A." },
          { title: "Statystyki tylko dla Ciebie", text: "Godziny, dni z rzędu i ulubieni wykonawcy. Liczone na Twoim komputerze, nigdzie nie wysyłane." },
        ],
        story: {
          problem: {
            title: "Muzykę grał ktoś inny.",
            text: "Pierwsze wersje, jeszcze jako Rustify, miały mój interfejs, ale dźwięk wychodził z Soloista, osobnego programu Spotify. Trzeba było mieć Premium, własny klucz i co 90 dni pobierać go od nowa.",
          },
          solution: {
            title: "Własny silnik w środku.",
            text: "Od 0.3.0 Oxytone gra sam, także z darmowym kontem. Dźwięk przechodzi teraz przez mój program, więc mogłem dołożyć 12-pasmowy korektor, efekty i wybór wyjścia. Soloist został jako opcja, gdy chcesz przenosić muzykę między komputerem a telefonem.",
          },
          twist: {
            title: "Biblioteka poprzedniego konta.",
            text: "Po zmianie konta program dalej pamiętał nazwę starego i prosił Spotify o cudzą bibliotekę. W odpowiedzi dostawał tylko błąd 403. Teraz poprawia to sam przy starcie.",
          },
        },
        firstRun: [
          { os: "Windows", text: "Rozpakuj i uruchom plik .exe." },
          { os: "macOS", text: "Przenieś aplikację do Programów. Jeśli system ją zablokuje, zezwól na nią w Ustawieniach systemowych, w „Prywatność i ochrona”." },
          { os: "Linux", text: "Rozpakuj i uruchom ./install.sh." },
        ],
        notes: [
          "Wczesna wersja, więc coś może nie działać.",
          "To nieoficjalny program, niezwiązany ze Spotify AB. Może naruszać regulamin Spotify, używasz na własne ryzyko.",
        ],
      },
      en: {
        role: "A lightweight Spotify client",
        lead: "Formerly Rustify. The same music and the same library, a fraction of the memory. A native program with no browser inside.",
        imageAlt: "Oxytone in demo mode, with made-up songs",
        features: [
          { title: "Light", text: "About 120 MB of memory and a single 28 MB program." },
          { title: "Plays by itself", text: "The built-in engine needs no other programs and works with a free account too." },
          { title: "A DJ you can talk to", text: "Type what you're in the mood for, or let it pick. It talks between songs and keeps the queue filled." },
          { title: "Your sound", text: "A 12-band equalizer, seven effects and quality up to lossless FLAC, depending on your account." },
          { title: "Lyrics and local files", text: "Lyrics scroll with the music. It also plays your own MP3, FLAC, OGG, WAV and M4A files." },
          { title: "Statistics just for you", text: "Hours, streaks and top artists. Counted on your computer and never sent anywhere." },
        ],
        story: {
          problem: {
            title: "Something else played the music.",
            text: "The first versions, still called Rustify, had my interface, but the sound came from Soloist, a separate Spotify program. You needed Premium, a key of your own, and a fresh download every 90 days.",
          },
          solution: {
            title: "An engine of its own.",
            text: "Since 0.3.0 Oxytone plays by itself, with a free account too. The sound now goes through my program, so I could add a 12-band equalizer, effects and a choice of output. Soloist stayed as an option for moving music between your computer and phone.",
          },
          twist: {
            title: "The previous account's library.",
            text: "After changing accounts, the program still remembered the old name and asked Spotify for someone else's library. All it got back was a 403 error. Now it corrects itself at the next start.",
          },
        },
        firstRun: [
          { os: "Windows", text: "Unzip and run the .exe file." },
          { os: "macOS", text: "Move the app to Applications. If the system blocks it, allow it in System Settings, under “Privacy & Security”." },
          { os: "Linux", text: "Unpack and run ./install.sh." },
        ],
        notes: [
          "It's an early version, so some things may not work.",
          "An unofficial program, not affiliated with Spotify AB. It may go against Spotify's terms; use it at your own risk.",
        ],
      },
    },
  },
  {
    slug: "riffle",
    title: "Riffle",
    repo: "ItsSKYT/Riffle",
    image: both("/projects/riffle.webp", 1440, 900),
    og: "/og/riffle.png",
    stack: ["Rust", "GPUI", "WebView2"],
    license: "GPL-3.0",
    systems: "Windows 11",
    copy: {
      pl: {
        role: "Lekki klient Apple Music",
        lead: "Czarno-biały klient Apple Music na Windows. Interfejs jest natywny, a muzykę gra oficjalny odtwarzacz Apple, schowany w tle.",
        imageAlt: "Riffle, poglądowa makieta z przykładową zawartością",
        features: [
          { title: "Lekki", text: "Około 146 MB pamięci podczas grania, razem z silnikiem. W ciszy silnik zasypia." },
          { title: "Odkrywanie", text: "Start, gatunki, radio, wyszukiwarka oraz strony albumów i artystów." },
          { title: "Twoja biblioteka", text: "Utwory, albumy i playlisty po zalogowaniu." },
          { title: "Pełny ekran i mini", text: "Duży widok odtwarzania, mini odtwarzacz, motyw jasny i ciemny." },
          { title: "Sterowanie z klawiatury", text: "Skróty do wszystkiego, co ważne. Działają też klawisze multimedialne." },
          { title: "Logowanie u Apple", text: "Logujesz się na stronie Apple. Riffle nie widzi hasła ani tokenów." },
        ],
        story: {
          problem: {
            title: "Pełne utwory gra tylko odtwarzacz Apple.",
            text: "Apple nie daje na Windows innego sposobu na odtwarzanie chronionych utworów niż własny odtwarzacz na stronie. A Riffle miał być lekki, bez całej przeglądarki na ekranie.",
          },
          solution: {
            title: "Strona gra, Riffle rysuje.",
            text: "Odtwarzacz Apple działa schowany w tle, bez obrazów, stylów i czcionek, a wszystko, co widzisz, to natywny interfejs. Po 30 sekundach ciszy silnik zasypia. Razem wychodzi około 146 MB pamięci.",
          },
          twist: {
            title: "O jeden wyłącznik za daleko.",
            text: "Żeby silnik był lżejszy, wyłączyłem w nim wszystko, co wyglądało na zbędne. Jedna z tych opcji dostarczała moduł ochrony utworów, a bez niego nie zagra żaden cały. Moduł wrócił, a w kodzie został komentarz, żeby go nie ruszać.",
          },
        },
        notes: [
          "Gotowego pliku do pobrania jeszcze nie ma. Program budujesz sam, instrukcja jest na GitHubie.",
          "Pełne utwory i biblioteka wymagają subskrypcji Apple Music. Bez logowania grają 30-sekundowe fragmenty.",
          "Bardzo wczesna wersja, na razie tylko po polsku.",
          "To nieoficjalny program, niezwiązany z Apple Inc.",
        ],
      },
      en: {
        role: "A lightweight Apple Music client",
        lead: "A black-and-white Apple Music client for Windows. The interface is native, and Apple's official player handles the music, hidden in the background.",
        imageAlt: "Riffle, illustrative mockup with sample content",
        features: [
          { title: "Light", text: "About 146 MB of memory while playing, engine included. In silence, the engine goes to sleep." },
          { title: "Discovery", text: "Home, genres, radio, search, and album and artist pages." },
          { title: "Your library", text: "Songs, albums and playlists once you sign in." },
          { title: "Full screen and mini", text: "A large now-playing view, a mini player, and light and dark themes." },
          { title: "Keyboard control", text: "Shortcuts for everything that matters. Media keys work too." },
          { title: "Sign-in with Apple", text: "You sign in on Apple's own page. Riffle never sees your password or tokens." },
        ],
        story: {
          problem: {
            title: "Only Apple's player plays full songs.",
            text: "On Windows, Apple offers no other way to play protected songs than its own player on the web. And Riffle was meant to be light, without a whole browser on the screen.",
          },
          solution: {
            title: "The page plays, Riffle draws.",
            text: "Apple's player runs hidden in the background, without images, styles or fonts, and everything you see is a native interface. After 30 seconds of silence the engine goes to sleep. It adds up to about 146 MB of memory.",
          },
          twist: {
            title: "One switch too many.",
            text: "To make the engine lighter, I turned off everything in it that looked unnecessary. One of those options delivered the module that protects songs, and without it no full song will play. The module is back, and a comment in the code says to leave it alone.",
          },
        },
        notes: [
          "There's no ready-made download yet. You build it yourself; the guide is on GitHub, in Polish.",
          "Full songs and your library need an Apple Music subscription. Without signing in you get 30-second previews.",
          "A very early version, only in Polish for now.",
          "An unofficial program, not affiliated with Apple Inc.",
        ],
      },
    },
  },
];

export const getProject = (slug: string) => projectPages.find((p) => p.slug === slug);
