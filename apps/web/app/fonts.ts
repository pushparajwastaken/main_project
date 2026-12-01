// PlacedIn type families, loaded with next/font/google: the files are
// downloaded at build time and served from this app (no runtime requests to
// Google). All four are licensed under the SIL Open Font License 1.1 — see
// docs/typography.md. Each exposes a CSS variable that the shared theme maps
// to a font token (packages/ui/src/styles/globals.css):
//
//   --font-syne           → font-display  (display: hero, index titles, big numbers)
//   --font-space-grotesk  → font-heading  (UI: headings, card titles, buttons, nav)
//   --font-inter          → font-sans     (body: paragraphs, descriptions, forms)
//   --font-jetbrains-mono → font-mono     (technical metadata, the brand signature)
//
// All four are variable fonts: one file per family covers every weight used.
// Never declare font families anywhere else; use the type-* utilities.
import { Inter, JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";

export const displayFont = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

export const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const bodyFont = Inter({
  subsets: ["latin"],
  // Variable font with the optical-size axis: text sizes get the open, sturdy
  // cut and larger sizes the tighter display cut automatically.
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

export const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  // next/font's generated fallback would be a metric-adjusted Arial, which is
  // proportional: counters and metadata would lose their alignment while the
  // font loads. A real monospace fallback keeps the mono character instead.
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Menlo",
    "Consolas",
    "monospace",
  ],
});

export const fontVariables = [
  displayFont.variable,
  headingFont.variable,
  bodyFont.variable,
  monoFont.variable,
];
