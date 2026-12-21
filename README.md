# Carnet

A quiet language notebook: English and French, one page per day, five words waiting each morning.

Rebuilt as a real app from the original single-file prototype, with the same design, type, colours,
spacing, copy and behaviour.

## Stack

React 18 + TypeScript + Vite + Tailwind CSS. No other runtime dependencies.

## Run

```bash
npm install
npm run dev      # http://localhost:5173/carnet/
npm run build    # static build in dist/
npm run preview  # serve the build at http://localhost:4173/carnet/
```

The build uses `base: '/carnet/'` so it can be served from a project page at
`https://<user>.github.io/carnet/`.

## Where things live

| Path | What |
| --- | --- |
| `src/data/book.ts` | The notebook: both sections, every entry, and the words' copy |
| `src/lib/notebook.ts` | The list per section: sorted by date, numbered oldest first |
| `src/lib/waiting.ts` | The daily batch: the five words opened longest ago |
| `src/lib/storage.ts` | `localStorage` under `carnet.v2` (section, reviewed dates, today's batch) |
| `src/lib/date.ts` | Today, Yesterday, weekday headings |
| `src/lib/text.ts` | Accent-folding search, ids, the highlighted part of an example |
| `src/hooks/useSpeech.ts` | The speak buttons (Web Speech API) |
| `src/components/*` | Top bar, masthead, day group, entry, dock |
| `src/index.css` | The prototype's palette, easings and animations, plus Tailwind layers |

## Notes

- Everything is local: the notebook lives in `localStorage`, speech uses the browser's own voice,
  and the only network request is the Google Fonts stylesheet.
- `prefers-reduced-motion` is honoured the same way the prototype does it.
