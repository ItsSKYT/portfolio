<p align="center">
  <a href="https://skyt.dev"><img src=".github/readme/baner.webp" alt="Blok SKYT w przekroju, nocą" width="100%"></a>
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

Cała strona to jeden blok z wielkiej płyty w 3D. Każda część portfolio ma swoje piętro, a przewijanie wozi windą z dachu na podwórko i do domofonu.

| Piętro | Co tam jest |
|---|---|
| Dach | Neon SKYT i początek strony |
| 8 | O mnie |
| 7 | Co robię |
| 6 | anime.surf, sala kinowa |
| 5 | xDrives, szafy z szufladami |
| 4 | Rustify, gramofon |
| 3 | MoreRP, zamknięty garaż |
| 2 | Umiejętności, warsztat |
| 1 | Doświadczenie, klatka schodowa |
| 0 | Obecnie, tablica ogłoszeń |
| Podwórko | Poza kodem |
| Domofon | Kontakt |

<table>
<tr>
<td width="50%"><img src=".github/readme/noc.webp" alt="Motyw Noc"></td>
<td width="50%"><img src=".github/readme/dzien.webp" alt="Motyw Dzień"></td>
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

- Status z Discorda i to, czego słucham
- Aktywność z GitHuba

### Wygoda

- Dwa motywy: Noc i Dzień, na start według słońca nad Warszawą
- Paleta poleceń pod `Ctrl` + `K`
- Bez JavaScriptu albo WebGL zamiast sceny są zdjęcia pięter

</td>
<td width="50%" valign="top">

### Ruch

- Scena w [Three.js](https://threejs.org), modele z [Blendera](https://www.blender.org)
- Dźwig zdejmuje płyty z piętra, do którego dojeżdżasz
- Szuflady, gramofon, gołębie i pies reagują na mysz
- Intro raz na sesję
- Wszystko wyłącza się przy `prefers-reduced-motion`

### System projektowy

- Kolory, czcionki, odstępy i animacje w jednym pliku
- Obrazek podglądu linku robi się sam przy budowaniu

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
| Podstrony projektów | [`src/content/projects.ts`](src/content/projects.ts) |
| Kolory, czcionki, odstępy | [`design/tokens.json`](design/tokens.json), potem `bun run tokens` |
| Wygląd komponentów | [`src/styles`](src/styles) |
| Układ stron | [`src/components/pages`](src/components/pages) |
| Kolejność pięter i ujęcia kamery | [`src/scene/stops.ts`](src/scene/stops.ts) |
| Scenę 3D | [`src/scene/BlockScene.ts`](src/scene/BlockScene.ts) |
| Windę i okna pięter | [`src/components/block`](src/components/block) |
| Modele 3D | [`design/blok`](design/blok) |
| Przyciski, etykiety, paletę poleceń | [`src/components/skyt`](src/components/skyt) |
| Kartę Discorda | [`src/components/discord`](src/components/discord) |
| Aktywność z GitHuba | [`src/components/github`](src/components/github) |
| Stronę, błąd 404, obrazek podglądu | [`src/app`](src/app) |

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
