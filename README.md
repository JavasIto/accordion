# Button Accordion

A browser-based chromatic button accordion simulator for the **right-hand treble side**. Play with your computer keyboard or by clicking the on-screen buttons. Sound is generated in real time with the Web Audio API.

## Features

- **C-system** and **B-system** chromatic layouts (3, 4, or 5 rows)
- Full-size keyboard with ~18 buttons per row
- Synthesized accordion-style tone (layered reeds, vibrato, warm filter)
- Computer keyboard mapping aligned to C-system row patterns
- Mouse and touch support
- Optional key hints and octave labels on buttons

## Quick start

This app uses ES modules, so it must be served over HTTP (opening `index.html` directly in the browser may not work).

```powershell
cd path\to\Accordion
python -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

Click anywhere on the page once to enable audio (required by browser autoplay policies).

## Computer keyboard layout (C-system)

Each row follows the diminished-7th pattern (notes advance by minor thirds). The octave rises every 4 keys along a row.

| Accordion row | Keys | Starts with | Pattern |
|---------------|------|-------------|---------|
| 1 (bottom) | `z x c v b n m , . /` | **Z = C** | C → Eb → F# → A |
| 2 | `s d f g h j k l ; ' \` | **S = C#** | C# → E → G → Bb |
| 3 | `e r t y u i o p [ ]` | **E = D** | D → F → Ab → B |
| 4 | `4 5 6 7 8 9 0 - =` | **4 = Eb** | Eb → F# → A → C |

Example: `z` = C4, `x` = Eb4, `c` = F#4, `v` = A4, `b` = C5, and so on.

Keyboard mapping is active in **C-system** mode. Use the on-screen buttons when **B-system** is selected.

## C-system row pattern

On a real chromatic button accordion, each row is a diminished-7th arpeggio. Three unique rows cover all 12 chromatic notes; rows 4 and 5 duplicate rows 1 and 2 for alternate fingerings.

| Row | Notes |
|-----|-------|
| 1 (outer) | C — Eb — F# — A |
| 2 | C# — E — G — Bb |
| 3 | D — F — Ab — B |
| 4 | *(repeat of row 1)* |
| 5 | *(repeat of row 2)* |

C notes are marked with an orange outline; F notes with a dashed outline (similar to tactile markers on a real instrument).

## Project structure

```
Accordion/
├── index.html      # Main page
├── css/
│   └── style.css   # Layout and button styling
└── js/
    ├── app.js      # UI, input handling, rendering
    ├── audio.js    # Web Audio accordion synthesis
    ├── keyboard.js # Computer keyboard → note mapping
    ├── layout.js   # C/B-system button grid generation
    └── music.js    # Pitch and frequency utilities
```

## Requirements

- A modern browser with Web Audio API support (Chrome, Firefox, Edge, Safari)
- Python 3 (or any static file server) for local development

## License

No license specified. All rights reserved unless otherwise noted.
