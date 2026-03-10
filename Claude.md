# BérTükör

Hungarian salary (bruttó ↔ nettó) calculator optimized for mobile speed, SEO, and clarity.

Primary goals:
- Sub-1s load time
- Excellent mobile UX
- Fully crawlable HTML for SEO
- Minimal JavaScript
- Accurate, annually updated Hungarian tax calculations

---

## Tech Stack

### Framework
- Astro with React islands

### UI
- React only for interactive components
- Radix Primitives for accessible interaction patterns (see Interaction Patterns for allowed primitives)

### Styling
- Vanilla CSS with CSS Modules
- Global design tokens in `src/styles/tokens.css`
- No Tailwind
- No CSS-in-JS
- No inline styles

### Typography
- General Sans (UI text)
- Kode Mono (numbers, salary values)
- Self-hosted `.woff2` files in `public/fonts/`
- `font-display: swap` on all `@font-face` declarations
- Preload both fonts in `<head>` via `<link rel="preload">`

### Hosting
- Static site deployed to Cloudflare Pages

---

## Project Structure

```
src/
  components/
    Calculator/
      Calculator.jsx
      Calculator.module.css
    SalaryBreakdown/
      SalaryBreakdown.jsx
      SalaryBreakdown.module.css
    PercentileGauge/
      PercentileGauge.jsx
      PercentileGauge.module.css
  layouts/
    Base.astro
  pages/
    index.astro
  styles/
    tokens.css
    base.css
  utils/
    salary.ts
    percentiles.ts
  data/
    tax-rules-2026.ts
    percentiles-2026.ts
public/
  fonts/
    general-sans-variable.woff2
    kode-mono-variable.woff2
```

Rules:
- One `.jsx` file and one `.module.css` file per component
- No shared component CSS except tokens/base
- Keep components small and focused
- Tax rules and statistical data live in `src/data/` with year suffixes for easy annual updates

---

## State Management

`Calculator` is a single React island that owns all state.

- Slider, input field, and result display all live inside one island
- State is lifted to `Calculator` and passed down as props
- No cross-island communication needed
- Use `useState` for input values, `useMemo` for derived calculations
- Debounce slider input at 16ms (requestAnimationFrame) to prevent layout thrash during drag

Do NOT split Calculator into multiple Astro islands — shared state between islands requires serialization and adds unnecessary complexity.

---

## Calculator Logic

All salary calculations live in `src/utils/salary.ts`.

### Tax Year: 2026

Tax rules are defined in `src/data/tax-rules-2026.ts` and imported by the utils. When tax rates change (typically each January), create a new `tax-rules-YYYY.ts` file and update the import.

### Current Rates (2026)

| Item | Rate |
|---|---|
| SZJA (személyi jövedelemadó) | 15% of bruttó |
| TB járulék (társadalombiztosítási járulék) | 18.5% of bruttó |
| **Total employee deduction** | **33.5% of bruttó** |
| SZOCHO (szociális hozzájárulási adó) — employer side | 13% of bruttó |

### Nettó formula

```
nettó = bruttó − (bruttó × 0.15) − (bruttó × 0.185)
nettó = bruttó × 0.665
```

### Tax credits (adókedvezmények)

Supported credits:
- **Családi kedvezmény** — per dependent child count, doubled from 2026 (1 child: 133,340 HUF/month tax base allowance → 20,000 HUF/month net savings; 2 children: 266,660 HUF/month each → 40,000 HUF/month each; 3+: 440,000 HUF/month each → 66,000 HUF/month each). If SZJA is insufficient to absorb the full credit, the remainder rolls over to reduce TB járulék ("családi járulékkedvezmény").
- **Személyi adókedvezmény** — for earners at or below minimum wage (first marriage exemption: 33,335 HUF/month tax base reduction for up to 24 months)
- **25 év alatti SZJA mentesség** — full SZJA exemption for workers under 25, up to the average national gross wage ceiling (693,740 HUF/month for 2026, based on July 2025 KSH data)
- **30 év alatti anyák kedvezménye** — mothers under 30 are fully exempt from SZJA with no income cap (cap removed as of 2026)
- **Kétgyermekes anyák kedvezménye** (new in 2026) — mothers raising 2+ children are exempt from SZJA, available until age 40
- **NÉTAK (4+ gyermekes anyák)** — lifetime SZJA exemption for mothers who have raised 4+ children; extended to 3+ children from October 2025

Note: credit values change annually. Pin them in `tax-rules-YYYY.ts`.

### Bidirectional Calculation

The calculator supports **both directions**:
- Bruttó → Nettó (default)
- Nettó → Bruttó (reverse)

The user can toggle direction. The util API exposes both:

```ts
calculateFromBrutto(brutto: number, options: TaxOptions): SalaryBreakdown
calculateFromNetto(netto: number, options: TaxOptions): SalaryBreakdown
```

### Types

```ts
interface TaxOptions {
  childCount: number;        // 0 = no family credit
  isUnder25: boolean;        // enables under-25 SZJA exemption
  isMotherUnder30: boolean;  // enables 30 év alatti anyák kedvezménye
  isMotherOf2Plus: boolean;  // enables kétgyermekes anyák kedvezménye (age < 40)
  isMotherOf4Plus: boolean;  // enables NÉTAK lifetime exemption
  taxYear: number;           // e.g. 2026
}

interface SalaryBreakdown {
  brpiutto: number;            // gross monthly salary
  szpija: number;              // personal income tax
  tbJpipiularpiulek: number;   // social contribution (employee)
  netto: number;             // net monthly salary
  munkpiaaltatoiKoltseg: number; // total employer cost (bruttó + SZOCHO)
  szocho: number;            // employer-side social tax
  adpiiokedvezmeny: number;    // total tax credit applied
  effpiektivAdo: number;       // effective tax rate as decimal (0–1)
}
```

(Note: field names above are illustrative — use clean camelCase in implementation: `brutto`, `szja`, `tbJarulpiulek`, `netto`, `munkaaltatoiKoltseg`, `szocho`, `adpiiokedvezmeny`, `effpiektivAdo`.)

### Rules
- Pure functions only
- No UI logic
- All inputs and outputs are typed
- Currency: HUF
- Values represent **monthly salary**
- Return integers (round to nearest HUF using `Math.round`)

### Edge Cases

| Scenario | Behavior |
|---|---|
| Input is 0 | Show all zeros, no error |
| Input is negative | Clamp to 0 |
| Input below minimum wage (2026: 322,800 HUF) | Calculate normally, show informational note |
| Input above reasonable max (e.g. 50,000,000 HUF) | Clamp slider, allow manual input |
| Non-numeric input | Ignore keystroke, keep last valid value |
| Family credit exceeds tax liability | Credit reduces tax to 0, does not go negative |

---

## Percentile Gauge

The `PercentileGauge` component shows where the entered salary falls relative to the Hungarian salary distribution.

### Data Source
- KSH (Központi Statisztikai Hivatal) salary distribution data
- Hardcoded at build time in `src/data/percentiles-2026.ts`
- Structured as an array of `[percentile, grossMonthlySalary]` pairs
- Updated annually when KSH publishes new data
- Use linear interpolation between data points for smooth gauge positioning

### Display
- Visual gauge (arc or bar) showing percentile position
- Label: e.g. "A munkavállalók 72%-ánál magasabb"
- Updates reactively as the user adjusts salary input

---

## Styling Rules

All styling must use design tokens.

Example:
```css
padding: var(--space-4);
color: var(--color-text);
border-radius: var(--radius-md);
```

Do NOT hardcode:
```css
padding: 16px;
color: #111;
```

Tokens live in `src/styles/tokens.css`.

### Token Groups

#### Spacing
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
```

#### Radii
```css
--radius-sm: 6px;
--radius-md: 10px;
--radius-lg: 16px;
--radius-full: 9999px;
```

#### Shadows
```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.06);
--shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
```

#### Colors, typography sizes, and layout tokens
Defined in the Figma file. Claude should reference the Figma design system for exact values and add them to `tokens.css` before using them.

---

## Layout System

Mobile-first layout.

### Breakpoints
```css
--bp-sm: 480px;   /* small phones → large phones */
--bp-md: 768px;   /* phones → tablets */
--bp-lg: 1024px;  /* tablets → desktop */
```

### What changes at each breakpoint

| Breakpoint | Changes |
|---|---|
| Base (< 480px) | Single column, full-width inputs, compact spacing |
| `sm` (≥ 480px) | Slightly wider input fields, relaxed spacing |
| `md` (≥ 768px) | Breakdown section can sit side-by-side with input if design allows |
| `lg` (≥ 1024px) | Centered card layout with visible whitespace |

### Primary layout constraints
- Max content width: **520px**
- Centered column layout
- Large tap targets (≥ 44px height)

Example container:
```css
max-width: 520px;
margin: 0 auto;
padding: var(--space-4);
```

---

## Typography

### Fonts

UI text:
```css
font-family: "General Sans", system-ui, sans-serif;
```

Numbers / salary:
```css
font-family: "Kode Mono", monospace;
```

### Rules
- Salary numbers always use mono font
- Large numeric emphasis for results
- Minimum font size: 14px
- Use `font-variant-numeric: tabular-nums` on Kode Mono to prevent layout shift as numbers change

---

## Interaction Patterns

### Allowed Radix Primitives

Only import these — each one counts toward the JS budget:
- `@radix-ui/react-slider` — salary input slider
- `@radix-ui/react-tooltip` — info tooltips on tax line items
- `@radix-ui/react-toggle-group` — bruttó/nettó direction toggle

Do NOT add additional Radix packages without checking bundle size impact against the 50 KB JS budget.

### Rules
- Radix provides behavior and accessibility
- All visual styling is custom via CSS Modules
- No Radix themes or default styles

---

## UX Principles

The calculator must feel instant.

Rules:
- Recalculate results on every input change (no submit button)
- Immediate visual feedback
- Clear salary breakdown with labeled line items
- Direction toggle (bruttó → nettó or nettó → bruttó) is prominent and obvious

Focus areas:
- Clarity
- Legibility
- Fast interaction
- No loading states needed (all calculation is client-side)

---

## SEO

### Page Metadata

```html
<html lang="hu">
```

Title:
```
Bruttó Nettó Kalkulátor 2026 | BérTükör
```

Meta description:
```
Számold ki a nettó fizetésed a bruttó béredből pillanatok alatt. Frissített 2026-os adó- és járulékkulcsokkal.
```

### Structured Data

Include `FAQPage` JSON-LD schema with 3–5 common questions, e.g.:
- Mennyi a nettó fizetésem 500 000 Ft bruttóból?
- Hogyan számolják ki a nettó bért?
- Mennyi adót fizetek a fizetésem után?

### Open Graph / Social

```html
<meta property="og:title" content="Bruttó Nettó Kalkulátor 2026 | BérTükör">
<meta property="og:description" content="Számold ki a nettó fizetésed pillanatok alatt.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://bertukor.hu">
<meta property="og:image" content="/og-image.png">
```

### Crawlability
- All salary breakdown content renders in static HTML (Astro SSG)
- JavaScript enhances interactivity but the page is meaningful without it
- Canonical URL: `https://bertukor.hu`
- Include a `robots.txt` and basic `sitemap.xml`

---

## Accessibility

Rules:
- All inputs have visible `<label>` elements
- Slider supports keyboard interaction (arrow keys, Home/End)
- Visible focus states on all interactive elements
- Minimum contrast ratio: WCAG AA (4.5:1 for text, 3:1 for large text)
- Touch targets ≥ 44px
- Salary results are wrapped in `aria-live="polite"` so screen readers announce updates
- Direction toggle uses `aria-pressed` or equivalent Radix semantics

---

## Performance Budget

| Metric | Target |
|---|---|
| JS shipped (gzipped) | < 50 KB |
| CSS (gzipped) | < 20 KB |
| Fonts (both, woff2) | < 80 KB combined |
| Lighthouse Performance | 95+ |
| LCP | < 1.0s |
| CLS | < 0.05 |
| FID | < 50ms |

Avoid:
- Large dependencies
- UI framework bundles (no Material UI, Chakra, etc.)
- Animation libraries
- Any dependency > 15 KB gzipped without explicit justification

### Bundle Checks
Before adding any npm package, check its size at [bundlephobia.com](https://bundlephobia.com). If it pushes total JS past 50 KB gzipped, find an alternative or implement the feature manually.

---

## Language

UI language: **Hungarian**

Examples:
```
Bruttó fizetés
Nettó fizetés
Adók és járulékok
Munkáltatói költség
Családi kedvezmény
```

Code, comments, git commits, and variable names: **English**

---

## Annual Update Checklist

Each January (or when tax law changes):

1. Create `src/data/tax-rules-YYYY.ts` with new rates
2. Update `src/data/percentiles-YYYY.ts` when KSH publishes new data
3. Update the `<title>` and meta description year references
4. Update FAQ structured data if thresholds changed
5. Update minimum wage constant
6. Test all edge cases against new rules
7. Update this document's "Current Rates" section

---

## Design Source

Figma file: https://www.figma.com/design/2bcFvnoE1Dv9dSNFwG4KVJ/B%C3%A9rt%C3%BCk%C3%B6r?node-id=0-1&p=f&t=N3JlXmcG4MDbpTYz-0


Claude should follow spacing, color, and layout decisions from the design system. If a token is needed that doesn't yet exist in `tokens.css`, add it following the existing naming convention before using it.