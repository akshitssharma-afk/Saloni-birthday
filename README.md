# A Garden for Saloni

A surprise birthday website: a midnight botanical garden full of hand-drawn SVG lilies.
Plain HTML, CSS and vanilla JavaScript. No build step, no backend, no database.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, the birthday letter, shared SVG gradients |
| `style.css` | Palette, typography, layout, animations, reduced-motion rules |
| `script.js` | Lily/garden SVG generator, star + petal canvases, interactions |
| `assets/us.jpg` | The illustration that appears after she makes a wish |
| `assets/gym.jpg` | The gym photo, revealed when she taps the lily |
| `assets/favicon.svg` | Browser tab icon |

## Run it locally

Open `index.html` directly in a browser, or run a tiny server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Publish on GitHub Pages

1. Create a repository and push these files to the root of the `main` branch.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

All paths are relative, so it works from a sub-path without changes.

## Make it yours

- **Gym photo**: `assets/gym.jpg` (already included) sits between the three cards and the letter. A lily is shown first; when she taps it, petals burst and the photo blooms in, with the caption "Kithe dabde?" underneath. To swap the photo, replace that file (or change `src` in the `#gym` section of `index.html`). If the file is ever missing, the lily stays as decoration and the caption remains.
- **The letter**: edit the paragraphs inside `#letter` in `index.html`. The three card messages are in `.bloom-card__body` blocks above it.
- **Hero text**: the name (`Saloniiiii`) and the "My pretty little girl / Sundruu" lines are in the `<header class="hero">` block.
- **Palette**: all colours are CSS variables at the top of `style.css`.
- **Lilies**: the garden layout lives in `GARDENS` in `script.js`. Each entry is one plant (position, colour `white`/`pink`, size, `bud: 1` for a closed bud).

## Little surprises (so you know they exist)

- Tap the **moon** for a flurry of shooting stars.
- Tap any **lily** in the three cards to open its message (Grace, Joy and Kindness).
- Tap the **lily above "Kithe dabde?"** to bloom in the gym photo.
- Tap anywhere on the page for a tiny shower of petals; on desktop a gold sparkle trail follows the cursor.
- The **Make a Wish** button (with an optional typed wish that stays on her own screen only) triggers the petal explosion and a petal rain, then reveals a message and the illustration.
- **Replay the opening** at the bottom restarts the cinematic intro.

## Notes

- **Fonts** (Cormorant Garamond and Jost) load from Google Fonts. If they can't load, elegant system serif/sans fallbacks take over. To self-host, download the fonts into `assets/` and replace the `<link>` in `index.html` with `@font-face` rules.
- **Accessibility**: semantic headings, labelled controls, keyboard focus styles, ARIA state on the cards, and a live status message when a wish is made.
- **Reduced motion**: with `prefers-reduced-motion`, animations collapse to their end state, stars are drawn once, and petals/bursts are disabled. The content stays fully usable.
- **Performance**: lilies are generated as lightweight SVG, canvases are capped at 2× pixel ratio, particle counts shrink on phones, and animation pauses when the tab is hidden.
- There is no music on purpose: browsers block autoplay and it can startle people.
