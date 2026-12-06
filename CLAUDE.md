# Please Don't Leave — project notes

Live: https://please-dont-leave.vercel.app
Repo: https://github.com/helloitsyana/please-dont-leave
Vite + React + Motion. Code lives in `src/App.jsx` and `src/index.css`. Vercel deploys automatically on every push to `main`.

Run locally: `npm install`, then `npm run dev`.

## How it works

### Layout
```
main (fixed to the window edges)
  section.body  — the character: a head as wide as the screen, shape from headShape()
    .hair       — round puffs placed along the head's arc
    Face        — SVG: brows, eyes (pupils follow the cursor), mouth, tear
    h1          — fixed 3-line area, the text changes with AnimatePresence
    .actions    — Stay, and Unsubscribe inside a .home wrapper that never moves
```

### State
- `status`: `asking` → `stayed` or `left`.
- `offset`: how far Unsubscribe is from its home; Motion animates `x`/`y` to it on a spring.
- `tries`: escapes so far; at `GIVE_UP` (5) the button stops running and the title becomes "…Fine."
- `look`: where the pupils point (-1..1). `worried`, `hoverStay`: drive the mood.
- `mood` is derived: happy (stayed), sad (left), glad/sly (hovering Stay), sulk (gave up), scared (cursor near Unsubscribe), calm.

### Running away
- `runAway` on every mouse move: closer than `SCARE` (100px) → `jumpFrom(cursor)`; closer than `WORRY` (150px) → scared face.
- `findSpot` tries 72 spots (24 directions × 3 distances) and keeps those that stay on screen, don't touch the title, Stay or the face, and aren't near the cursor. Strictest check first (the whole flight, including the ~40% jelly overshoot), then looser ones, so the button always finds somewhere to go.
- One escape per jump: a 400ms cooldown (`COOLDOWN`), and no escape counted if there was nowhere to go.
- Phones: `pointerdown` from a finger dodges and sets `dodged`, so the click that follows is ignored.
- Keyboard and reduced motion: the button never runs.

### Head and hair
`headShape(w, h)` returns a half ellipse as wide as the window: a half circle on phones, flattened on wide screens (arc height ≤ 34% of the window). Hair puffs are spread at equal distances along the arc (it walks the arc in small steps and measures its length), so wide screens get more puffs.

### Tokens (`:root`)
`--page` (pink), `--body` (orange, white text 4.0:1), `--ink`, `--on-body`, `--primary` (Stay, yellow), `--plain` (Unsubscribe, white). Font: Rubik 700/800.

## Accessibility
- Real `<button>`s; the title has `aria-live="polite"`.
- Keyboard users can always unsubscribe; hidden Unsubscribe is `inert`.
- `useReducedMotion`: no running, calm springs, no shiver/hop, the tear doesn't roll.

## Bugs already fixed (don't reintroduce)
| Bug | Cause | Fix |
| --- | --- | --- |
| A second "ghost" Unsubscribe stayed on screen in Safari | Safari didn't erase a moved (transformed) button removed from the page | never unmount it: hide with `visibility: hidden` + `inert`; also `will-change: transform` keeps it on its own layer |
| Title jumped straight to "Fine" | the mouse fires many moves while the button is still flying; each counted as an escape | 400ms cooldown, count only real jumps |
| Button landed on the title / Stay or flew off screen | it jumped straight away from the cursor | `findSpot` with blocked areas and the overshoot check |
| Pupils could vanish in Safari | Motion animated `r` as CSS, Safari only reads it as an attribute | `r` as an attribute, size changes through `scale` |
| Top of the eyes was cut off | the positioned fluffy edge painted over the face | the face is positioned too |
| Pink strip under the character | `100dvh` was shorter than the window in some views | `main { position: fixed; inset: 0 }` |
| Buttons jumped when the title changed | titles of different length | fixed 3-line title area |

## Working rules
- Test in Chrome **and** Safari, and on a real phone.
- Small commits in English, authored by Yana only, no Co-Authored-By line.
- Check for personal data and ask Yana before every push or deploy.
- After visual changes, regenerate `public/og.png` (1200×630) with the dev server running, before the first blink:
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=1320,700 --force-device-scale-factor=1 --virtual-time-budget=1500 --screenshot=/tmp/og.png "http://localhost:5174/"
  sips --resampleWidth 1200 /tmp/og.png --out /tmp/og.png && sips --cropToHeightWidth 630 1200 --cropOffset 0 0 /tmp/og.png --out public/og.png
  ```
- Demo video: the `iphone-demo-video` skill, desktop mode (`make_desktop_stage.py`), recorded from a single-file build.
