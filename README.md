# Please Don't Leave

An unsubscribe button that runs away, and a character who really doesn't want you to go.

[Live](https://please-dont-leave.vercel.app) · [Code](src/App.jsx)

![Please Don't Leave](public/og.png)

## How

React and Motion, one component.

Bring the cursor close to Unsubscribe and it jumps away on a jelly spring, picking a landing spot that keeps it on screen and off the title and the Stay button. The character watches the cursor the whole time: worried near Unsubscribe, a sly smirk over Stay, a happy hop if you stay. After five escapes the button gives up — "…Fine." — and a tear wells up. On phones the button dodges the first taps instead; from the keyboard you can always leave right away, and with reduced motion it doesn't run at all.

How it's put together and the Safari quirks it works around are in [`CLAUDE.md`](CLAUDE.md).

## Run

```bash
npm install
npm run dev
```

---

Font: [Rubik](https://fonts.google.com/specimen/Rubik).
