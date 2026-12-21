# Carnet

A quiet language notebook: English and French, one page per day, five words waiting each morning.

Built from the hand-designed single-file prototype, with the same design, type, colours, spacing,
copy and behaviour, plus the search sheet, the filter sheet, the learned circle and the bottom bar.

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
| `src/lib/storage.ts` | `localStorage` under `carnet.v2`: section, reviewed dates, today's batch, order, show, learned |
| `src/lib/date.ts` | Today, Yesterday, weekday headings |
| `src/lib/text.ts` | Accent-folding search, ids, the highlighted part of an example |
| `src/lib/motion.ts` | Reduced motion, and the 420ms scroll the search jump uses |
| `src/hooks/useSpeech.ts` | The speak buttons (Web Speech API) |
| `src/components/*` | Top bar, masthead, day group, entry, bottom bar, search sheet, filter sheet |
| `src/index.css` | Palette, easings and the animations, plus Tailwind layers |

## The pieces

- **Bottom bar**: a round search button, a round filter button, and the accent pill that switches
  the language (the pill reads the greeting of the language it switches to).
- **Search sheet**: opens from the bottom, a hairline field with the magnifier at the left and a clear
  button once there is text, live rows under it. Each row sets the letters the query matches in the
  accent, in the word and in the respelling. Picking a row closes the sheet, scrolls to the entry in
  420ms, opens it, and marks it briefly. A quiet line when nothing matches.
- **Filter sheet**: two blocks of type, no boxes. Each block opens with a small caps label over a
  hairline rule. Order is two words on one line (Newest, Oldest) with a small arrow each; Show is
  three (Everything, Still waiting, Known) with a line stack, a clock and a check, and the count each
  would show underneath. The chosen word and its icon take the accent, and a drawn stroke slides under
  the word in 240ms. One tap applies it; the count line in the masthead reads back what is active.
- **Learned**: the circle at the left of a row. Learning folds the row away in 240ms and moves it to
  the Known group at the end of the section; tapping again puts it back.
- **Accent**: one slate, `#7e8cb8`, on the language pill, the play buttons, the chosen word and icon
  in the filter sheet with the stroke under it, the matched letters in a search row, and the brief
  mark after a search jump. Nothing else is coloured.

## Notes

- Everything is local: the notebook lives in `localStorage`, speech uses the browser's own voice,
  and the only network request is the Google Fonts stylesheet.
- `prefers-reduced-motion` is honoured: every animation is off, and everything still works.
