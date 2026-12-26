<p align="center">
  <a href="https://skyt.dev"><img src=".github/readme/baner.webp" alt="Niebo z chmurami, dwa balony, samolocik i napis: Cześć, jestem SKYT" width="100%"></a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-4f46e5?style=for-the-badge&logo=nextdotjs&logoColor=white&labelColor=0a0a0a">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-4f46e5?style=for-the-badge&logo=react&logoColor=white&labelColor=0a0a0a">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-4f46e5?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0a0a0a">
  <img alt="Strona" src="https://img.shields.io/website?url=https%3A%2F%2Fskyt.dev&label=skyt.dev&up_message=online&style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=0a0a0a&color=4f46e5">
</p>

<p align="center">
  <a href="https://skyt.dev"><b>skyt.dev</b></a> ·
  <a href="#co-w-środku"><b>Co w środku</b></a> ·
  <a href="#szybki-start"><b>Szybki start</b></a> ·
  <a href="#gdzie-co-jest"><b>Gdzie co jest</b></a> ·
  <a href="#wdrożenie"><b>Wdrożenie</b></a>
</p>

---

Moje portfolio: kim jestem, co robię i jak się ze mną skontaktować. Działa pod adresem **[skyt.dev](https://skyt.dev)**.

Cała strona dzieje się pod niebem. Każdy projekt jest na nim czymś innym: anime.surf to deska surfingowa, xDrives to dysk podpięty kablem do chmury, a Oxytone i Riffle to balony. Układ jest inspirowany stylem [America.gov](https://america.gov): dużo bieli, szeryfowe nagłówki, wielkie zaokrąglone karty i pasek, w którym można o coś zapytać.

<table>
<tr>
<td width="50%"><img src=".github/readme/noc.webp" alt="Motyw Noc: gwiazdy, fioletowe chmury i balony"></td>
<td width="50%"><img src=".github/readme/dzien.webp" alt="Motyw Dzień: jasne niebo, chmury i balony"></td>
</tr>
<tr>
<td align="center"><b>Noc</b></td>
<td align="center"><b>Dzień</b></td>
</tr>
</table>

## Co w środku

<table>
<tr>
<td width="50%" valign="top">

### Na żywo

- Status z Discorda i to, czego słucham, na Spotify albo w Apple Music
- Aktywność z GitHuba z ostatnich 4 tygodni

### Zapytaj o cokolwiek

- Pasek w niebie odpowiada na pytania o mnie i o projekty, po polsku i angielsku
- Bez AI i bez serwera: dopasowuje pytanie do treści strony, w przeglądarce
- Rozumie dopytania, np. „a na Macu?”
- `Ctrl` + `K` albo `/` otwiera rozmowę

</td>
<td width="50%" valign="top">

### Ruch

- Treść wskakuje razem ze scrollem, w obie strony tak samo
- Słowa wielkiego zdania wyłaniają się z rozmycia, a między nimi są małe rzeczy do klikania
- Na osi czasu niebo robi się coraz późniejsze
- „Sprawdź sam” to cztery działające makiety: wspólne oglądanie, zapis bez sieci, korektor z dźwiękiem i usypianie silnika
- Ikonki technologii unoszą się na niebie, rosną przy kursorze i pokazują, gdzie dana rzecz jest użyta
- Usługi mają małe ruchome obrazki, a warstwy nieba przesuwają się za kursorem
- Owczarek patrzy za kursorem, a na telefonie za scrollem, i czasem mrugnie
- Samolocik leci po wykropkowanej trasie, a opowieści przesuwają się w bok
- Przy `prefers-reduced-motion` wszystko stoi na miejscu
- Bez bibliotek do animacji i bez WebGL, więc strona jest lekka na telefonie

### Obrazy i system projektowy

- Chmury, balony, dysk, deska, samolocik i owczarek to własne rendery w `public/niebo`
- Znaki technologii pochodzą z [Simple Icons](https://simpleicons.org) (CC0), a kafelki są w `public/tech`
- Kolory, czcionki, odstępy i animacje w jednym pliku
- Trzy ustawienia motywu: jak w systemie, Dzień i Noc

</td>
</tr>
</table>

## Szybki start

```bash
git clone https://github.com/ItsSKYT/portfolio.git
cd portfolio
bun install
bun run dev
```

| Polecenie | Co robi |
|---|---|
| `bun run dev` | Podgląd w trakcie pracy |
| `bun run build` i `bun run start` | Wersja produkcyjna |
| `bun run build:static` | Statyczna strona do `out/`, np. na Cloudflare Pages |
| `bun run tokens` | Odświeża style po zmianie tokenów |
| `npm run lint` | Sprawdza kod |

`SITE_URL` ustawia adres w podglądach linków (domyślnie `https://skyt.dev`).

## Gdzie co jest

| Chcesz zmienić | Plik |
|---|---|
| Teksty po polsku i linki | [`src/content/site.ts`](src/content/site.ts) |
| Teksty po angielsku | [`src/content/en.ts`](src/content/en.ts) |
| Podstrony projektów i „Jak to powstało” | [`src/content/projects.ts`](src/content/projects.ts) |
| Kolory, czcionki, odstępy | [`design/tokens.json`](design/tokens.json), potem `bun run tokens` |
| Makiety, liczby i „Rzeczy, które wyszły po drodze” | [`src/content/play.ts`](src/content/play.ts), działanie w [`src/components/demo`](src/components/demo) |
| Pytania i odpowiedzi paska | [`src/content/ask.ts`](src/content/ask.ts) |
| Jak pasek dopasowuje pytania | [`src/lib/ask.ts`](src/lib/ask.ts) |
| Wygląd komponentów | [`src/styles`](src/styles) |
| Układ stron | [`src/components/pages`](src/components/pages) |
| Niebo, zdanie, oś czasu, owczarek, menu | [`src/components/niebo`](src/components/niebo) |
| Ikonki technologii | [`public/tech`](public/tech), nazwy w [`src/content/tech.ts`](src/content/tech.ts) |
| Ruch treści przy przewijaniu | [`src/components/niebo/Scroll.tsx`](src/components/niebo/Scroll.tsx) |
| Obrazy | [`public/niebo`](public/niebo), rozmiary w [`src/content/pics.ts`](src/content/pics.ts) |
| Przyciski, etykiety, serduszko | [`src/components/skyt`](src/components/skyt) |
| Kartę Discorda | [`src/components/discord`](src/components/discord) |
| Aktywność z GitHuba | [`src/components/github`](src/components/github) |
| Stronę, błąd 404, obrazek podglądu | [`src/app`](src/app) |

Czcionki: [STIX Two Text](https://fonts.google.com/specimen/STIX+Two+Text) i [Host Grotesk](https://fonts.google.com/specimen/Host+Grotesk), obie na licencji SIL OFL.

> [!NOTE]
> `src/styles/tokens.css` generuje się z `tokens.json`. Nie edytuj go ręcznie.

## Wdrożenie

```mermaid
flowchart LR
    M["Gałąź main"] --> B["Budowanie<br/>obok strony"] --> T{"Test"}
    T -- "działa" --> S["Podmiana<br/>i restart"] --> W["skyt.dev"]
    T -- "błąd" --> O["Zostaje<br/>stara wersja"]
    W -. "rollback" .-> P["Poprzednia<br/>wersja"]

    classDef main fill:#4f46e5,stroke:#4f46e5,color:#ffffff
    classDef spare fill:#1e1b4b,stroke:#6366f1,color:#ffffff
    class B,S,W main
    class M,T,O,P spare
```

```bash
npm run deploy:vps
```

Coś poszło nie tak? Powrót do poprzedniej wersji:

```bash
bash scripts/deploy-vps.sh rollback
```

---

<p align="center">
  <a href="https://skyt.dev"><b>skyt.dev</b></a> · <a href="https://anime.surf"><b>anime.surf</b></a> · <a href="https://github.com/ItsSKYT"><b>GitHub</b></a>
</p>
