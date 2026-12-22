# Modele bloku

Wszystkie modele powstają z kodu w Pythonie w Blenderze. Światło dzienne i nocne jest wypalane osobno, a strona płynnie miesza oba.

```bash
cd design/blok
python3.13 -m venv venv
venv/bin/pip install -r requirements.txt
npm install
bash build.sh drives
```

Skrypt przyjmuje jedną lub więcej nazw: `roof`, `about`, `services`, `anime`, `drives`, `music`, `garage`, `workshop`, `stairs`, `lobby`, `ground`, `shell`, `lift`, `clouds`, `panel0`, `panel1`, `panel2`. Gotowe pliki trafiają do `public/block`. `SPP=40` daje czystsze światło, ale liczy się dłużej.

| Plik | Co robi |
|---|---|
| `lib.py` | Kształty, materiały, kolory i światło |
| `rooms.py` | Pokoje |
| `outside.py` | Dach, płyty, winda i podwórko |
| `bake.py`, `dn.py` | Wypalanie światła i odszumianie |
| `pack.mjs`, `webp.py` | Kompresja modeli i tekstur |
