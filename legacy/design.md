# Satu Ketukan — Resonansi

On the first visit to the top of the page, the five stems of the Sabil mark unfold into MUSA’s Rp5.000 recording and curl into the S. Tapping the S at the top replays the sequence. Scrolling takes over immediately. The 60 blue slices open into a waveform, group into six KOMPAK cards, then stack into the three weights from KontribusiQ. The contact section brings the slices together in a ring.

## Keeping the interactions in sync

- `src/lib/data.ts` is the bilingual source for the work, personal contributions, links, case studies and toolkit. The project order in `ProjectRail.svelte` matches the three middle poses in `src/lib/webgl/sculpture.ts`. Retain the legacy indices when editing projects.
- `src/lib/showcase.ts` holds the banknote order, needs and scoring weights. Each row in `peaks.json` contains 240 amplitude peaks. Each slice takes the maximum of four consecutive peaks. Recording playback starts on request and stops when the demo leaves view or a dialog opens.
- KOMPAK simulates six of the eight app cards. The DOM buttons supply the icon paths and keyboard interaction. The renderer projects their hit targets onto the front faces and keeps the camera still while selecting cards.
- KontribusiQ uses sample data. The column heights represent fixed weights, 24, 12 and 24 slices. Switching people changes the weighted values in the report. Alya, Dika and Rani should score 94, 80 and 86.
- `src/lib/stage.ts` ties the shape, background and text to native scroll position on phones and desktops. Pausing mid-transition holds the pose. Scrolling back reverses it. Each chapter uses one small viewport height plus any distance needed to reach its last control. ResizeObserver measures the space for the artwork between the copy and the controls.
- A single canvas stays in the sticky frame through the three projects. The score columns fold into a wave on exit, the line in About draws as it comes into view, and the canvas moves to Contact where the wave opens into a ring. GSAP handles interaction feedback.
- `src/lib/signature.ts` shares audio peaks, the card palette and team data between the demos, the contact sculpture and the SVG fallback. The amount shapes the spokes, the selected card sets their colour and the three scores determine the illuminated portion of each arc. Direct visits use Rp5.000, blue and Alya. Changes last for the lifetime of the page. The email light sweep only runs after a successful copy.
- Opening a study reveals the native dialog from the artwork and shows the product before the written details. Closing it should restore focus without resetting the choices.
- Reduced motion skips the 3D module and uses the stacked layout. Without WebGL, the images in `static/resonance` and DOM buttons keep every demo usable. The numbering skips scene 2 because its fallback is the six functional HTML buttons.
- `src/styles/global.css` defines the fluid layout and uses local Geist throughout. The reading surface follows the saved theme. The project backgrounds retain their own palettes.

## Release checks

Run `npm run check` and `npm run build`, then use `npm run preview` at `/Sabil-s-Portofolio/`. Test ID and EN, both themes, touch and keyboard, reduced motion, disabled WebGL, audio failures, and closing a case study with Escape. Verify widths 320, 390, 768, 1024 and 1440 px.

At 390 × 844 and 1280 × 650, pause partway through each transition for a second. The shape should hold its pose and return to it when scrolling back. Rotate the phone on KOMPAK and check that the same project stays in view. At 360 × 500, scroll and tab to each case study button before moving on.

Choose Rp10.000, Belanja and Dika. In Contact, verify that the legend matches, the ring is pink, and the name stays legible. Repeat with WebGL unavailable. Check a direct visit to Contact and a fresh visit to the top. Copying the email should still give text feedback when motion is off.

Check the named project anchors, browser history and the legacy links. `#project-01` goes to KontribusiQ, `#project-02` to MUSA and `#project-03` to KOMPAK. `#projects` and `#works` open the first project.

<details>
<summary>Archived design notes from the previous version</summary>

# Design System & Redesign Contract — Sabil Ahmad Portfolio

> **Reference measured:** `https://atlasuiuxdesign.com/en/` (captured at `1440×900` via Playwright DOM & computed-style extraction)  
> **Target project:** `sabil-portfolio` (SvelteKit 5, static adapter, bilingual `EN`/`ID`, responsive `320px–1440px`)  
> **Approach:** Reference-led redesign (`antislop-pixel` Redesign Route + `design-taste-frontend` + `frontend-ui-engineering`). We adopt the measured visual architecture, token system, typography scale, spacing rhythm, and interaction craft — while keeping **100% of Sabil Ahmad's real content, real projects, real stack icons, and accessible SvelteKit architecture** (zero copied branding, zero invented testimonials/clients/logos).

---

## 1. Adapted `:root` Design Tokens (Atlas Architecture + Coastal Indigo & Mist Palette)

Layout, typography scale, spacing, radii, and elevation trace directly to `atlasuiuxdesign.com/en/`, mapped onto Sabil's signature **Coastal Indigo & Mist** palette (`#F7F9FC`, `#0F172A`, `#1D4ED8`, `#0B1221`, `#0F2352`, `#60A5FA`):

```css
:root {
  /* Canvas & Surfaces (Coastal Mist) */
  --color-bg: #f7f9fc;           /* Body mist canvas */
  --color-surface: #ffffff;      /* Elevated card / sleeve surface */
  --color-surface-muted: #edf1f7;/* Card stage / soft mist-slate fill */
  --color-surface-subtle: #e3eaf4;/* Secondary subtle surface */

  /* Ink & Deep Navy Contrast Bands */
  --color-ink: #0f172a;          /* Primary slate ink */
  --color-navy: #0b1221;         /* Abyssal Deep Navy (floating nav dock & footer) */
  --color-navy-elevated: #111b30;/* Elevated navy surface */
  --color-navy-band: #0f2352;    /* Deep Maritime Indigo (Process grid band) */
  --color-text-secondary: #263348;
  --color-text-muted: #4b596e;   /* Body copy (~6.6:1 on #f7f9fc) */
  --color-text-subtle: #627187;  /* Meta indices (~4.6:1 on #f7f9fc) */

  /* Brand & Accent System (Coastal Cobalt & Sky) */
  --color-accent: #1d4ed8;       /* Primary Cobalt accent, links, eyebrows (~6.7:1) */
  --color-accent-hover: #1e40af; /* Hover Cobalt (~8.6:1) */
  --color-accent-tint: #dce7ff;  /* Coastal Ice highlight wash & badge tint */
  --color-cta-bg: #1d4ed8;       /* Primary light-mode CTA */
  --color-cta-ink: #ffffff;      /* Crisp white on Cobalt */
  --color-sky: #60a5fa;          /* Luminous Sky accent on dark navy bands (~8.1:1) */
  --color-sky-hover: #93c5fd;    /* Hover Sky on dark (~11.2:1) */
  --color-sky-ink: #0b1221;      /* Deep navy ink on Sky pills */

  /* Borders */
  --color-border: #d8e0ec;
  --color-border-strong: #b8c6da;
  --color-focus: #1d4ed8;

  /* Typography (Measured from Reference) */
  --font-display: "Geist", "Inter", system-ui, -apple-system, sans-serif;
  --font-body: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, monospace;

  /* Radii & Layout (Measured from Reference) */
  --radius-sm: 12px;
  --radius-md: 18px;
  --radius-lg: 24px;
  --radius-pill: 9999px;
  --container: 1280px;
}
```

### Measured Typography Scale (`1440px` desktop)

| Role | Family | Weight | Size | Line Height | Letter Spacing | Color |
|---|---|---:|---:|---:|---:|---|
| `h1` (Hero Display) | `Geist` | `500` | `clamp(2.85rem, 6.6vw, 5.95rem)` (`~95px` @ 1440) | `1.0` | `-0.035em` | `#1C1C1C` (accent word `#005840` on soft lime highlight) |
| `h2` (Section Display) | `Geist` | `500` | `clamp(2.1rem, 3.9vw, 3.5rem)` (`56px` @ 1440) | `1.02` | `-0.035em` | `#1C1C1C` / `#F9F9F9` on dark |
| `h3` (Card / Step Title) | `Geist` | `500` | `clamp(1.35rem, 1.9vw, 1.75rem)` (`28px` @ 1440) | `1.1` | `-0.02em` | `#1C1C1C` / `#F9F9F9` on dark |
| Body (`p`) | `Inter` | `400` | `16px` (`1rem`) | `1.55` (`24.8px`) | `0` | `#5E5E5E` |
| Eyebrow / Index | `Geist Mono` | `500` | `12px` (`0.75rem`) | `1.2` | `+0.08em` uppercase | `#005840` (light) / `#E7FF25` (dark) |
| Nav / Pill Button | `Inter` | `500` | `13px–14px` | `1.0` | `-0.01em` | `#1C1C1C` on `#E7FF25` or `#FFFFFF` |

---

## 2. Reference Visual Patterns Mapped to Sabil's Portfolio

| Section (Sabil's Portfolio) | Reference Visual Inspiration (`atlasuiuxdesign.com`) | Concrete Adaptation (Real Data Only, Zero Slop) |
|---|---|---|
| **Floating Header (`Header.svelte`)** | Centered dark charcoal (`#1C1C1C`) floating pill dock with connected circular/capsule pods: Brand mark \| Nav links with active white pill \| Language pod (`EN/ID`) \| Lime CTA pill + arrow circle. | Keep Sabil's `SA` monogram mark, links (`Home`, `Work`, `Toolkit`, `Process`, `About`, `Contact`), `EN / ID` toggle, compact theme toggle, and primary CTA (`Email me` / `Kirim email` -> `#contact`). Mobile collapses into clean pill bar + full-height accessible drawer. |
| **Hero (`Hero.svelte`)** | Centered massive `Geist` 500 headline on crisp `#F9F9F9` canvas with subtle forest-green + lime highlight accent word; horizontal real-work preview strip immediately visible above the fold; concise 2-line description + paired Lime Pill CTA + circular arrow + text secondary link. | **Headline (plain, category-first):** Software & Mobile Developer statement + hard fact (Banjarbaru · 3 real web & Android apps, live WITA status). **Visual strip:** Displays Sabil's 3 real project showcases (`KontribusiQ`, `MUSA`, `KOMPAK`) in crisp elevated device/showcase frames clickable straight into Case Studies — zero fake stock mockups, zero blocking preloader. |
| **Selected Work (`ProjectRail.svelte`)** | Split section header (`SELECTED WORK` forest-green eyebrow + `56px` `Geist` H2 left; short description + `View GitHub →` link right). Rounded `24px` `#EEF0EE` showcase cards with tactile frosted-glass folder-sleeve footer, index/year badge, role/status metadata, and dark circular `→` action button that opens the full accessible Case Study dialog. | 3 real projects (`01 KontribusiQ` featured wide or balanced editorial grid + `02 MUSA` + `03 KOMPAK`). Keep full Case Study modal (keyboard `Esc`/`←`/`→`, focus management), live demo button for KontribusiQ, and GitHub links. No captions explaining pictures. |
| **Toolkit (`+page.svelte`)** | Clean structured bento / service-module grid on light `#F9F9F9` with `#FFFFFF` / `#EEF0EE` `24px` cards, hairline `#E4E6E3` borders, mono index `01–04`, and crisp interactive chips. | 4 real groups (`Mobile`, `Frontend`, `Backend`, `Workflow`) with all 18 real official SVG brand icons (`static/icons/*.svg`) and direct project anchor links (`KontribusiQ`, `MUSA`, `KOMPAK`). |
| **Process (`#process`)** | Full-bleed **Deep Forest Green (`#004733` / `#005840`)** band with subtle `1px` architectural square grid lines (`rgba(249,249,249,0.06)`), `#F9F9F9` display H2, `#E7FF25` acid-lime index numbers (`01`–`05`) & luminous SVG connector path linking the steps. | Sabil's 5 real stages (`01 Understand` → `02 Design` → `03 Build` → `04 Test` → `05 Ship`) in an editorial sticky-left / stepped-right layout (stacks cleanly on mobile/tablet) with restrained SVG progress stroke (`prefers-reduced-motion` safe). |
| **About (`#about`)** | Editorial founder/developer profile on light `#F9F9F9` canvas: availability pill, crisp `Geist` headline, concise bio + 2 real metrics (`02 Shipped Android client apps`, `01 Live full-stack web app`), and clean `2×2` facts ledger (`Banjarbaru, ID`, `IT · UIN Antasari`, `Web & Mobile Dev`, `KontribusiQ`). | Zero invented testimonials, zero fake client logo marquee, zero stock portraits. Clean typographic editorial hierarchy. |
| **Contact & Footer (`#contact` + `footer`)** | Light rounded-bottom contact closing card (`border-radius: 0 0 32px 32px`) transitioning over a **Charcoal `#1C1C1C`** full-width footer with subtle dark architectural grid lines, clean link columns, `BACK TO TOP ↑`, and a bold dotted/geometric typographic `SABIL AHMAD` wordmark at the base. | Real contact actions (`Send email` lime pill + `Copy email` button with copied feedback), real directory links (`sabilahmaddd@gmail.com`, LinkedIn, GitHub), live WITA clock, and print-friendly stylesheet preserved. |

---

## 3. Anti-Slop & Engineering Guardrails

1. **Zero invented proof:** No fake testimonials, fake client logo strips, fake ratings, or stock photos.
2. **Equal content edges & container discipline:** Every section shares `--container: 1280px` (`padding-inline: 40px` desktop, `20px` mobile) with zero horizontal overflow at `320px`, `390px`, `768px`, `1024px`, and `1440px`.
3. **Color contrast (WCAG AA+):**
   - `#1C1C1C` on `#F9F9F9` (`16.3:1`)
   - `#5E5E5E` on `#F9F9F9` (`6.2:1`)
   - `#005840` on `#F9F9F9` (`8.1:1`)
   - `#1C1C1C` on `#E7FF25` (`15.6:1`)
   - `#F9F9F9` & `#E7FF25` on `#004733` (`10.2:1` / `9.7:1`)
   - Never use violet/purple anywhere in the custom theme.
4. **Motion restraint:** Hero enters cleanly once on load; hover micro-interactions use composite-only `transform`/`opacity` (`240ms`), buttons step/press subtly, cards lift `2px`, photos zoom `1.03` inside clipped frames. No scroll-jacking, no card tilt, no permanent invisible content when JS/reduced-motion is active.
5. **Accessibility & Performance:** Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), skip-to-content link, `44px` minimum tap targets on mobile, full keyboard support for mobile drawer and Case Study dialog, `svelte-check` clean + `vite build` clean + Playwright visual verification across `1440`, `1024`, `768`, `390`, and `320`.

</details>
