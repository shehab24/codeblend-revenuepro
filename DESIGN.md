# CodeBlend design system: "Studio Light"

Direction A, chosen by the user on 2026-12-10. Brand colours come from the founder's LinkedIn banner and posts; the layout follows the live codeblend.co/en hero that the user prefers. Product facts live in `PRODUCT.md`.

Tokens are implemented in `src/app/globals.css` (`@theme`) and used as Tailwind classes (`bg-ink`, `text-brand-700`, `rounded-card`, `shadow-card`, `font-display`, `ease-out-expo`).

## 1. Idea

A white, confident studio page. Ink-black type and buttons carry the authority, and green does real work: it marks the one emphasized word, live states, prices and the closing band. Mint grounds the process section. Proof (prices, days, real work, real reviews) is set large; decoration is not.

Rhythm across a page: white → white → **ink** (stats and ticker) → **mint** (process) → white (pricing) → white (work) → mint (reviews) → white (blog, FAQ) → **green** (final call to action) → **ink** footer. Never two dark sections in a row.

## 2. Colour

| Role | Token | Hex | Use |
|---|---|---|---|
| Ink | `ink` | `#0F1713` | Headings, body on light, primary button, dark sections |
| Paper | `white` | `#FFFFFF` | Default ground |
| Mint | `brand-50` | `#EFFAF4` | Process and review sections, quiet fills |
| Mint tile | `brand-200` | `#C1EFD3` | Number tiles, chips on white |
| Green | `brand-500` | `#12A15E` | Emphasized headline word (large text only, 3.3:1), dots, rules, icons |
| Green text | `brand-700` | `#0A7343` | Green text below 24px, links, green buttons (white text 5.9:1) |
| Deep green | `brand-900` | `#0F3B27` | Dark cards, the final call-to-action band |
| Body | `body` | `#3F4D45` | Paragraph text on white (8.9:1) |
| Muted | `muted` | `#5B6B62` | Secondary text and captions (5.6:1 on white, 5.2:1 on mint) |
| Line | `line` | `#E2EAE5` | Borders and dividers, tinted from green |

Rules:

- No slate or blue-grey: every neutral is tinted from the ink and green family.
- Green text under 24px is always `brand-700`, never `brand-500`.
- On ink and deep green, secondary text is `white/70`, accents `brand-300`.
- No gradients on text and no purple. The only gradient permitted is the soft radial glow behind the hero card.

## 3. Type

| Voice | Face | Notes |
|---|---|---|
| Display | **Schibsted Grotesk** (400–800 + italic, `font-display`) | Dealt by the taste skill for a service studio. A sturdy neo-grotesk with a true italic for the one emphasized word. |
| Text | **Geist** (`font-sans`, already loaded) | UI and paragraphs |
| Bangla | **Anek Bangla** (display) / **Noto Sans Bengali** (text) | Bangla glyphs fall back automatically; body `leading-[1.75]` on /bn |

Scale (fluid; Tailwind utilities in brackets):

| Step | Size | Weight / tracking / leading |
|---|---|---|
| Display (`text-display`) | clamp(2.6rem → 5.25rem) | 600, -0.035em, 1.02 |
| H2 (`text-h2`) | clamp(2rem → 3.25rem) | 600, -0.03em, 1.08 |
| H3 (`text-h3`) | 1.375rem | 600, -0.015em, 1.25 |
| Stat numeral (`text-stat`) | clamp(2.75rem → 4.5rem) | 600, -0.04em, 1, tabular |
| Lead | 1.1875rem | 400, 1.6, max 60ch |
| Body | 1rem | 400, 1.65, max 68ch |
| Small | 0.875rem | 500 |
| Micro | 0.8125rem | 600 (tags and pills only) |

The emphasized word is `<em>`: Schibsted italic 700 in `brand-500`, one per heading at most. There are no eyebrow or kicker labels above headings; a heading speaks for itself. Section numbers appear only where order matters (process steps).

## 4. Space and layout

- 4px base. Steps used: 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Container: `max-w-[76rem]` with `px-5 sm:px-8`; content edges are equal on both sides.
- Section padding: `py-section`, clamp(4.5rem → 8rem). More space above a heading than below it: heading to body 16–24px, block to block 48–64px.
- Grid: 12 columns on desktop, splits at 7/5 or 6/6; one column below 768px; buttons full-width below 640px.

## 5. Shape and depth

| Token | Value | Use |
|---|---|---|
| `rounded-pill` | 999px | Buttons, tags, the availability pill |
| `rounded-field` | 12px | Inputs, small tiles |
| `rounded-card` | 20px | Cards, screenshots, panels |
| `rounded-panel` | 28px | Large bands (final call to action, pricing panel) |
| `shadow-card` | `0 1px 0 #E2EAE5, 0 12px 32px -18px rgb(15 59 39 / .28)` | Resting cards (always with a `line` border) |
| `shadow-lift` | `0 28px 60px -28px rgb(15 59 39 / .38)` | Hover state and the hero card |

No hard offset shadows, no glass, and no coloured bars down one side of a box.

## 6. Components

- **Buttons:** one pair everywhere.
  - Primary: `bg-ink text-white`, hover `bg-brand-700`.
  - Secondary: white with a `line` ring, hover mint.
  - Both are pills, 48px tall (44px minimum hit area), and 52px in the hero.
  - Press: `scale(.97)` over 120ms. Labels are a verb plus an object ("Get a free quote").
- **Availability pill:** white, `line` ring, live green dot with a slow pulse (static under reduced motion).
- **Price tag:** "from $499" with the price in Schibsted 600 and the "from" in `muted`.
- **Cards:** white, 1px `line` border, `shadow-card`, `rounded-card`. Linked cards lift 2px on hover. Never a nested card.
- **Strikethrough comparison:** the agency figure in `muted` with a 2px green strike that draws in on view, then the CodeBlend figure in ink.
- **Stats:** large numerals over a small label in a bordered row. Only true numbers; unconfirmed ones carry a `TODO` in the copy file.
- **Marquee:** one ink ticker strip. It pauses on hover and focus, and shows a still row under reduced motion.
- **FAQ:** native `<details>` accordion, `line` dividers, plus icon rotates 45°.
- **Focus:** `outline: 2px solid #12A15E; outline-offset: 3px` on every control.
- **Selection:** `brand-200` ground with ink text.

## 7. Motion

| Token | Value |
|---|---|
| `ease-out-expo` | `cubic-bezier(.16, 1, .3, 1)` |
| Hover / press | 150 / 120 ms |
| UI change | 240 ms |
| Hero entrance | 700–900 ms, staggered 70 ms, from `y: 16px` + opacity, played once on load |
| Marquee | 40 s linear loop |

- GSAP (with ScrollTrigger) runs only the hero entrance, the strike-draw moment and the marquee. Hover and press states are CSS.
- Sections do not fade in one after another; there is one authored moment per page.
- With `prefers-reduced-motion: reduce`, everything renders in its final state and nothing stays hidden.
