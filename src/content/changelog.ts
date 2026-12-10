// Opisy wydań na stronie „Co nowego”. Wersje i daty przychodzą z GitHuba.
// Wydanie bez wpisu tutaj pokazuje punkty ze swojego opisu na GitHubie.

import type { Locale } from "./ui";

export const changelog: Record<string, Record<string, Record<Locale, string[]>>> = {
  xdrives: {
    "2.0.0": {
      pl: [
        "Program napisany od nowa: jedna natywna aplikacja na Windows, macOS i Linuksa, bez instalowania sterowników.",
        "Zapis nie czeka na sieć. Pliki wysyłają się w tle, także po awarii.",
        "Nowy wygląd, jasny i ciemny, po polsku i angielsku.",
        "Połączenia z wersji 1.x wczytują się same.",
        "Windows: potrzebny jest Windows 11 24H2 lub nowszy.",
      ],
      en: [
        "Rewritten from scratch: one native app for Windows, macOS and Linux, with no drivers to install.",
        "Saving doesn't wait for the network. Files upload in the background, also after a crash.",
        "A new look, light and dark, in English and Polish.",
        "Connections from 1.x load by themselves.",
        "Windows: requires Windows 11 24H2 or newer.",
      ],
    },
    "1.0.1": { pl: ["Wersja na Maki z Apple Silicon i prostsza instrukcja pierwszego uruchomienia."], en: ["A build for Apple Silicon Macs and simpler first-launch instructions."] },
    "1.0.0": { pl: ["Pierwsze wydanie."], en: ["First release."] },
  },
  rustify: {
    "0.2.0": {
      pl: [
        "AI DJ z zapowiedziami głosowymi.",
        "Urządzenia: przenoszenie muzyki między telefonem, komputerem i Rustify.",
        "Inteligentne losowanie, które dokłada polecane utwory.",
        "Wczytuje ostatnią sesję po uruchomieniu i pamięta rozmiar okna.",
        "Nowe ustawienia: konto, odtwarzanie, pamięć podręczna i język.",
        "Naprawiony pusty odtwarzacz przy starcie.",
      ],
      en: [
        "AI DJ with voice introductions.",
        "Devices: move the music between your phone, computer and Rustify.",
        "Smart shuffle that mixes in recommendations.",
        "Picks up your last session at start and remembers the window size.",
        "New settings: account, playback, cache and language.",
        "Fixed an empty player at start-up.",
      ],
    },
    "0.1.0": { pl: ["Pierwsze wydanie."], en: ["First release."] },
  },
};
