// Makiety projektów, liczby i opowieści „po drodze” w obu językach. Wszystkie dane pochodzą z repo tych programów.

import type { Locale } from "./ui";

/** Pasma, zakres i ustawienia korektora takie same jak w Oxytone (crates/oxytone-audio, src/ui/pages.rs). */
export const EQ = {
  bands: [30, 60, 95, 150, 250, 400, 630, 1000, 2400, 4800, 8000, 15000],
  max: 6,
  q: 1.15,
  presets: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [5, 5, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0],
    [-6, -5, -4, -2, -1, 0, 0, 0, 0, 0, 0, 0],
    [-3, -2, -2, -1, 0, 1.5, 3, 4, 3.5, 2, 0, -1],
    [0, 0, 0, 0, 0, 0, 0, 1, 2.5, 4, 5, 5],
  ],
} as const;

const pl = {
  title: "Sprawdź sam.",
  lead: "Cztery małe makiety tego, co te programy naprawdę robią. Klikaj śmiało, nic nie zepsujesz.",
  pick: "Projekt",
  mock: "Makieta w przeglądarce",
  "anime-surf": {
    title: "Ta sama sekunda u wszystkich",
    text: "Wspólne oglądanie na anime.surf. Zatrzymaj albo przewiń w jednym oknie, a drugie zrobi to samo.",
    you: "Ty", friend: "Znajomy", play: "Odtwórz", pause: "Zatrzymaj", back: "Cofnij o 10 sekund", skip: "Przewiń o 10 sekund",
    said: { play: "wznawia", pause: "zatrzymuje", skip: "przewija", back: "cofa" }, idle: "Oba okna są w tej samej sekundzie.",
  },
  xdrives: {
    title: "Zapis nie czeka na sieć",
    text: "Zapisz plik i odłącz sieć w połowie wysyłania. Plik jest bezpieczny na Twoim dysku, a wysyłka ruszy dalej, gdy sieć wróci.",
    here: "Twój dysk", there: "Serwer", save: "Zapisz plik", cut: "Odłącz sieć", plug: "Podłącz sieć",
    files: ["zdjęcia.zip", "faktura.pdf", "projekt.psd", "notatki.txt", "film.mp4", "backup.sql"],
    wait: "czeka na sieć", sent: "wysłany", sending: "wysyła się",
    all: "Wszystko jest już na serwerze.", busy: "Zapisane. Reszta dzieje się w tle.", off: "Sieci nie ma, a pliki i tak są zapisane.",
  },
  oxytone: {
    title: "Dwanaście pasm pod palcem",
    text: "Te same pasma i ustawienia, które ma korektor w Oxytone. Włącz dźwięk i przesuwaj suwaki, a usłyszysz różnicę.",
    play: "Włącz dźwięk", stop: "Wyłącz dźwięk", presets: ["Płasko", "Więcej basu", "Mniej basu", "Wokal", "Jasno"], preset: "Ustawienia", band: "Pasmo", loop: "Krótka pętla wygenerowana na tej stronie",
  },
  riffle: {
    title: "Cisza usypia silnik",
    text: "Riffle gra przez odtwarzacz Apple schowany w tle. Po 30 sekundach ciszy usypia go, żeby nie zajmował komputera. Tutaj czas biegnie szybciej.",
    play: "Graj", pause: "Pauza", on: "Silnik gra", idle: "Cisza. Silnik zaśnie za", asleep: "Silnik śpi", wake: "Obudzi się, gdy znów naciśniesz Graj.", memory: "pamięci podczas grania, razem z silnikiem", seconds: "s",
  },
  numbers: [
    [
      { value: "3 dni", label: "na pierwszą wersję anime.surf" },
      { value: "9", label: "rodzajów dysków w xDrives" },
      { value: "~120 MB", label: "pamięci zajmuje Oxytone" },
      { value: "0", label: "sterowników do zainstalowania" },
    ],
    [
      { value: "12", label: "pasm w korektorze Oxytone" },
      { value: "~146 MB", label: "pamięci zajmuje grający Riffle" },
      { value: "28 MB", label: "to cały program Oxytone" },
      { value: "2", label: "serwery trzymają anime.surf" },
    ],
  ],
  way: {
    title: "Rzeczy, które wyszły po drodze.",
    lead: "Najciekawsze jest zwykle to, czego nie widać na zrzutach.",
    more: "Cała historia",
    hint: "Opowieści, przewijaj w bok",
    surf: { title: "Gdy jeden serwer ma kłopoty, drugi przejmuje ruch.", text: "anime.surf działa na dwóch serwerach. Nowa wersja wchodzi bez przerwy w działaniu, a nieudana sama się wycofuje." },
  },
  fresh: { title: "Ostatnio wydane", all: "Wszystkie wersje" },
};

export type Play = typeof pl;

const en: Play = {
  title: "Try it yourself.",
  lead: "Four small models of what these programs really do. Click away, you can't break anything.",
  pick: "Project",
  mock: "A model in your browser",
  "anime-surf": {
    title: "The same second for everyone",
    text: "Watch parties on anime.surf. Pause or skip in one window and the other does the same.",
    you: "You", friend: "A friend", play: "Play", pause: "Pause", back: "Back 10 seconds", skip: "Skip 10 seconds",
    said: { play: "resumes", pause: "pauses", skip: "skips ahead", back: "goes back" }, idle: "Both windows are at the same second.",
  },
  xdrives: {
    title: "Saving doesn't wait for the network",
    text: "Save a file and unplug the network halfway through. The file is safe on your disk, and the upload carries on once the network is back.",
    here: "Your disk", there: "Server", save: "Save a file", cut: "Unplug the network", plug: "Plug it back in",
    files: ["photos.zip", "invoice.pdf", "project.psd", "notes.txt", "film.mp4", "backup.sql"],
    wait: "waiting for the network", sent: "uploaded", sending: "uploading",
    all: "Everything is on the server now.", busy: "Saved. The rest happens in the background.", off: "No network, and the files are saved anyway.",
  },
  oxytone: {
    title: "Twelve bands at your fingertips",
    text: "The same bands and presets as the equalizer in Oxytone. Turn the sound on, move the sliders and hear the difference.",
    play: "Turn the sound on", stop: "Turn the sound off", presets: ["Flat", "More bass", "Less bass", "Vocals", "Bright"], preset: "Presets", band: "Band", loop: "A short loop generated on this page",
  },
  riffle: {
    title: "Silence puts the engine to sleep",
    text: "Riffle plays through Apple's player hidden in the background. After 30 seconds of silence it puts the player to sleep, to leave your computer alone. Here time runs faster.",
    play: "Play", pause: "Pause", on: "The engine is playing", idle: "Silence. The engine sleeps in", asleep: "The engine is asleep", wake: "It wakes up when you press Play again.", memory: "of memory while playing, engine included", seconds: "s",
  },
  numbers: [
    [
      { value: "3 days", label: "to the first version of anime.surf" },
      { value: "9", label: "kinds of drives in xDrives" },
      { value: "~120 MB", label: "of memory is all Oxytone takes" },
      { value: "0", label: "drivers to install" },
    ],
    [
      { value: "12", label: "bands in the Oxytone equalizer" },
      { value: "~146 MB", label: "of memory for Riffle while it plays" },
      { value: "28 MB", label: "is the whole Oxytone program" },
      { value: "2", label: "servers keep anime.surf up" },
    ],
  ],
  way: {
    title: "Things that came up along the way.",
    lead: "The best parts are usually the ones no screenshot shows.",
    more: "The whole story",
    hint: "Stories, scroll sideways",
    surf: { title: "If one server has trouble, the other takes over.", text: "anime.surf runs on two servers. New versions go live with no downtime, and a failed one rolls itself back." },
  },
  fresh: { title: "Recently released", all: "All versions" },
};

export const play: Record<Locale, Play> = { pl, en };
