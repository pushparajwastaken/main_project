# PlacedIn typography

PlacedIn's type system has four families. Each has a single job:

| Role         | Family         | Token          | Used for                                                                                     |
| ------------ | -------------- | -------------- | -------------------------------------------------------------------------------------------- |
| Display      | Syne 700/800   | `font-display` | Hero wordmark, index-page titles (Sheets, Roadmaps, Saved), large numbers. Uppercase accent. |
| UI / heading | Space Grotesk  | `font-heading` | Content headings, card titles, subject/topic names, buttons, toggles, navigation links.      |
| Body         | Inter (opsz)   | `font-sans`    | Paragraphs, descriptions, problem titles, form labels and messages, supporting text.         |
| Technical    | JetBrains Mono | `font-mono`    | Paths (`~/sheets/…`), counters, progress, difficulty, dates, eyebrows. The brand signature.  |

The rules that keep it art-directed rather than "four random fonts":

- **Display is an accent.** Use it for a few words at most. Never use it for paragraphs, lists or learning content. It is always uppercase.
- **Space Grotesk is the voice of the interface.** Everything you click or scan as a heading uses it.
- **Inter carries all reading.** Long learning content stays at 14–19px, with comfortable line heights and lines of 70 characters or fewer.
- **Mono marks anything machine-like**: identifiers, numbers, metadata. Small uppercase mono labels (`type-eyebrow`) introduce sections.

## Tokens

All type styles live in `packages/ui/src/styles/typography.css` as Tailwind
utilities. Use them instead of raw `font-*` / `text-*` / `tracking-*` classes.
Colour is never part of a token.

Sizes listed as a range are fluid. They scale with the viewport from about 375px to about 1280px.

| Token               | Family         | Size      | Weight | Line height | Tracking | Transform |
| ------------------- | -------------- | --------- | ------ | ----------- | -------- | --------- |
| `type-display-xl`   | Syne           | 36 → 88px | 800    | 0.92        | −0.01em  | uppercase |
| `type-display-lg`   | Syne           | 32 → 52px | 700    | 1.0         | 0        | uppercase |
| `type-display-stat` | Syne           | 30 → 40px | 700    | 1.0         | −0.01em  | tabular   |
| `type-heading-xl`   | Space Grotesk  | 30 → 44px | 600    | 1.08        | −0.025em |           |
| `type-heading-lg`   | Space Grotesk  | 22 → 28px | 600    | 1.2         | −0.02em  |           |
| `type-heading-md`   | Space Grotesk  | 18px      | 600    | 1.3         | −0.012em |           |
| `type-heading-sm`   | Space Grotesk  | 15px      | 600    | 1.4         | −0.005em |           |
| `type-body-lg`      | Inter          | 17 → 19px | 400    | 1.6         | −0.006em |           |
| `type-body-md`      | Inter          | 16px      | 400    | 1.6         | −0.003em |           |
| `type-body-sm`      | Inter          | 14px      | 400    | 1.55        | 0        |           |
| `type-caption`      | Inter          | 12px      | 400    | 1.45        | 0        |           |
| `type-label`        | Space Grotesk  | 14px      | 500    | 1.25        | −0.005em |           |
| `type-meta`         | JetBrains Mono | 12px      | 400    | 1.4         | −0.01em  | tabular   |
| `type-meta-sm`      | JetBrains Mono | 11px      | 500    | 1.35        | −0.005em | tabular   |
| `type-eyebrow`      | JetBrains Mono | 11px      | 500    | 1.3         | +0.12em  | uppercase |

Where each token is used:

- **Landing page:** `type-display-xl`.
- **Index pages** (Sheets, Roadmaps, Saved): `type-display-lg`.
- **Content titles** (a sheet's or roadmap's name, the dashboard welcome): `type-heading-xl`.
- **Auth and 404 titles**, and the section headings on Saved: `type-heading-lg`.
- **Cards and subjects:** `type-heading-md`.
- **Topics and small titles:** `type-heading-sm`.
- **Percentages and totals:** `type-display-stat`.

Global defaults are set in `packages/ui/src/styles/globals.css`:

- `body` uses Inter with optical sizing.
- `h1`–`h4` default to Space Grotesk with `text-wrap: balance`.
- `p` uses `text-wrap: pretty`.
- `code`, `kbd`, `samp` and `pre` use JetBrains Mono.
- Shared shadcn components use the tokens too:
  - badge → `type-meta-sm`
  - label → `type-body-sm`
  - accordion trigger and panel → `type-label` / `type-body-sm`
  - card, card title and card description → `type-body-sm` / `type-heading-md` / `type-body-sm`
  - button → `font-heading`, keeping the button's own size variants
- Input keeps shadcn's 16px (phones) / 14px (desktop) size in Inter. The 16px minimum stops iOS Safari zooming into fields, and its line height is tied to the control's height.
- Toasts: Sonner hard-codes a system font stack, so the Toaster sets `font-family: var(--font-sans)` itself.

## Loading

Fonts are configured once in `apps/web/app/fonts.ts`:

- They load through `next/font/google`. The files are downloaded at **build time** and served from the app's own origin, so browsers never request Google Fonts, and font metrics are adjusted to avoid layout shift. A build therefore needs network access to Google Fonts. CI has it.
- All four load as **variable fonts** (one file per family; Inter also uses its optical-size axis). Don't pass explicit `weight` arrays: on Next 16.2, the Turbopack dev server fails to resolve the font files ("next/font/google queries have exactly one entry"), even though `next build` works.
- Each family exposes a CSS variable (`--font-syne`, `--font-space-grotesk`, `--font-inter` and `--font-jetbrains-mono`). The theme maps these to the tokens above, with system fallbacks.

## Licensing and sources

| Family         | Licence                   | Source                            | Notes                                     |
| -------------- | ------------------------- | --------------------------------- | ----------------------------------------- |
| Syne           | SIL Open Font License 1.1 | Google Fonts (`next/font/google`) | Free for commercial use and self-hosting. |
| Space Grotesk  | SIL Open Font License 1.1 | Google Fonts (`next/font/google`) | Free for commercial use and self-hosting. |
| Inter          | SIL Open Font License 1.1 | Google Fonts (`next/font/google`) | Free for commercial use and self-hosting. |
| JetBrains Mono | SIL Open Font License 1.1 | Google Fonts (`next/font/google`) | Free for commercial use and self-hosting. |

The OFL allows using, embedding and serving these fonts in a commercial product.
It does not allow selling the fonts on their own. No font files are committed to
this repository.

### Fonts that were considered and not shipped

**LEMON MILK (Marsnev) was the preferred display face, but it is not shipped.**

- The free release is licensed for personal use only.
- Commercial use requires a donation or a licence from the designer.
- No licence found permits redistribution, so the font files can't be committed or bundled.
- A paid "Lemon Milk Pro" exists separately, for example on MyFonts.

Using it in PlacedIn would require **a commercial licence covering web embedding (a webfont licence) from Marsnev**, and then self-hosting it with `next/font/local`. In code, the swap is one line: point `--font-display` in `globals.css` at the new font variable. Every display usage follows, because display styles are only applied through the `type-display-*` tokens.

The other display candidates:

- **Clash Display** (Indian Type Foundry, via Fontshare) is free under the ITF Free Font License. Its terms on redistribution, such as committing files to a repository, are unclear, and it requires attribution. Not used, to avoid those obligations.
- **Bebas Neue** (OFL) is a condensed all-caps face. It is the opposite proportion to LEMON MILK, which is wide, and it is very common in generic designs.
- **Outfit** (OFL) is a clean geometric face, but too neutral to carry a brand accent.
- **Syne** (OFL) was chosen. In uppercase at 700–800 it is wide, geometric and editorial, which is the closest legally usable match for LEMON MILK's character.

The licensing information above is a summary for engineering purposes, not legal
advice. Confirm the terms with the foundry before licensing a commercial font.
