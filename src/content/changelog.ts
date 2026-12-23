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
  oxytone: {
    "0.3.0": {
      pl: [
        "Nowa nazwa: Rustify to teraz Oxytone. Ustawienia i logowanie przenoszą się same.",
        "Nowy wygląd, logo i sześć motywów, w tym jasny.",
        "Wbudowany silnik odtwarzania. Soloist jest już opcjonalny.",
        "Jakość od 96 kb/s do bezstratnej, 12-pasmowy korektor i siedem efektów.",
        "Nowy DJ, któremu możesz napisać, na co masz ochotę.",
        "Paleta poleceń, mini odtwarzacz, pętla A–B i wyłącznik czasowy.",
        "Pliki z dysku i statystyki słuchania, liczone na Twoim komputerze.",
        "Naprawiony błąd biblioteki po zmianie konta.",
      ],
      en: [
        "A new name: Rustify is now Oxytone. Settings and login move over by themselves.",
        "A new design, logo and six themes, one of them light.",
        "A built-in playback engine. Soloist is now optional.",
        "Quality from 96 kbps to lossless, a 12-band equalizer and seven effects.",
        "A new DJ that takes typed requests.",
        "Command palette, mini player, A–B loop and sleep timer.",
        "Local files and listening statistics, counted on your computer.",
        "Fixed a library error after switching accounts.",
      ],
    },
    "0.2.0": {
      pl: [
        "AI DJ z zapowiedziami głosowymi.",
        "Urządzenia: przenoszenie muzyki między telefonem, komputerem i Oxytone.",
        "Inteligentne losowanie, które dokłada polecane utwory.",
        "Wczytuje ostatnią sesję po uruchomieniu i pamięta rozmiar okna.",
        "Nowe ustawienia: konto, odtwarzanie, pamięć podręczna i język.",
        "Naprawiony pusty odtwarzacz przy starcie.",
      ],
      en: [
        "AI DJ with voice introductions.",
        "Devices: move the music between your phone, computer and Oxytone.",
        "Smart shuffle that mixes in recommendations.",
        "Picks up your last session at start and remembers the window size.",
        "New settings: account, playback, cache and language.",
        "Fixed an empty player at start-up.",
      ],
    },
    "0.1.0": { pl: ["Pierwsze wydanie."], en: ["First release."] },
  },
};
