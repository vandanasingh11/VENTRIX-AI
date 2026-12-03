---
name: Orbital Mission Console
colors:
  surface: '#081421'
  surface-dim: '#081421'
  surface-bright: '#2f3a48'
  surface-container-lowest: '#040f1c'
  surface-container-low: '#111c2a'
  surface-container: '#15202e'
  surface-container-high: '#1f2b39'
  surface-container-highest: '#2a3644'
  on-surface: '#d8e3f6'
  on-surface-variant: '#bec8ce'
  inverse-surface: '#d8e3f6'
  inverse-on-surface: '#26313f'
  outline: '#889298'
  outline-variant: '#3e484d'
  surface-tint: '#74d2fa'
  primary: '#caedff'
  on-primary: '#003546'
  primary-container: '#79d7ff'
  on-primary-container: '#005d78'
  inverse-primary: '#006684'
  secondary: '#90cdff'
  on-secondary: '#003350'
  secondary-container: '#3898d7'
  on-secondary-container: '#002c46'
  tertiary: '#78ffd8'
  on-tertiary: '#00382b'
  tertiary-container: '#59e2bc'
  on-tertiary-container: '#00624e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#bde9ff'
  primary-fixed-dim: '#74d2fa'
  on-primary-fixed: '#001f2a'
  on-primary-fixed-variant: '#004d64'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#90cdff'
  on-secondary-fixed: '#001e31'
  on-secondary-fixed-variant: '#004b72'
  tertiary-fixed: '#73f9d3'
  tertiary-fixed-dim: '#52ddb7'
  on-tertiary-fixed: '#002018'
  on-tertiary-fixed-variant: '#005140'
  background: '#081421'
  on-background: '#d8e3f6'
  surface-variant: '#2a3644'
typography:
  headline-xl:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
    letterSpacing: 0em
  body-lg:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-md:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
  body-sm:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 14px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '400'
    lineHeight: 12px
    letterSpacing: 0.06em
  data-mono-lg:
    fontFamily: JetBrains Mono
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: -0.01em
  data-mono-md:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
spacing:
  gutter: 0.75rem
  gutter-desktop: 1rem
  margin: 1rem
  margin-desktop: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system synthesizes the analytical precision of enterprise aerospace flight telemetry with the density and exactitude of advanced institutional financial terminals. The brand personality is calculated, authoritative, rigorous, and technologically sovereign. 

Designed specifically for venture analysts, quantitative founders, and autonomous agent orchestration teams, the interface functions as a digital mission control. The design movement embraces a hyper-structured, high-density **Technical Minimalism** paired with telemetry HUD ergonomics: ultra-fine structural grids, deliberate status signaling, zero superfluous decoration, and uncompromising operational clarity. It avoids consumer-grade softness in favor of relentless information fidelity, calibrated to make complex, multi-agent validation simulations instantly inspectable.

## Colors

The palette establishes an orbital night environment engineered to minimize eye strain during intensive monitoring cycles while preserving high-contrast visual hierarchies:

- **Canvas & Structural Layers**: Base viewport sits at `#050D17`. Structural panels, dashboards, and docked tooling use `#091522` and elevated surface `#0B1928`.
- **Delimiters & Grid Lines**: All internal bounds, data cell dividers, and container limits are rendered in crisp, technical slate `#23465E`.
- **Primary & Secondary Telemetry**: Electric Cyan (`#79D7FF`) serves as the primary system driver, used for key interactive triggers, selected vectors, and active multi-agent paths. Cerulean (`#4DA8E8`) provides secondary state tracking, secondary navigation, and contextual linkages.
- **Text & Readouts**: Primary high-clarity telemetry text uses `#E8F3FA`. Subordinate labels, axis descriptions, and passive metadata use muted slate-blue `#91A9BC`.
- **Semantic Indicators**: Validation passes, positive yield metrics, and operational readiness are indicated by `#36C7A3`. Agent warnings, risk flags, and threshold alerts use amber `#E3B66B`. Critical simulation errors leverage `#FF5C5C`.

## Typography

Typography enforces absolute visual order across dense data environments:

- **Display & Section Titles (Space Grotesk)**: Chosen for its angular, engineered rhythm and scientific aesthetic. Headings are concise, clinical, and typically set in sentence case or uppercase for node headers.
- **Narrative & System Analysis (Geist)**: Provides neutral, ultra-legible, low-fatigue reading for synthetic agent rationales, market narrative summaries, and multi-threaded simulation logs.
- **Metrics, Telemetry & Status Codes (JetBrains Mono)**: Applied across all numerical outputs, financial valuations, agent identifiers, matrix arrays, timestamps, and confidence scores. Tabular figures ensure column-aligned balance during real-time data streaming.

## Layout & Spacing

The layout philosophy mirrors multi-monitor tactical consoles, employing a strict, high-density fluid grid system with minimal dead space:

- **Grid Architecture**: Standard desktop layouts utilize a 12- or 24-column dynamic grid with compact 12px (`gutter`) to 16px (`gutter-desktop`) gutters. Elements lock into fixed-height header toolbars (40px) and status strips (24px), flanked by collapsible telemetry rails.
- **Data Density**: Internal component padding is tightly throttled: micro data matrices utilize `space-xs` (4px) and `space-sm` (8px), whereas primary module interiors cap at `space-md` (12px) or `space-lg` (16px).
- **Responsive Adaptations**:
  - **Desktop (≥ 1280px)**: Persistent multi-pane flight deck: agent pipeline graph, real-time stress testing matrices, and simulation control console visible simultaneously.
  - **Tablet (768px - 1279px)**: Tooling rails collapse into icon-anchored sliding dock strips; primary dashboard prioritizes financial metric plots and agent feedback logs in 2-column stacked arrangements.
  - **Mobile (< 768px)**: Strict single-column stack with persistent bottom-anchored run controls; data tables switch to horizontally scrolling fixed-column telemetry sheets.

## Elevation & Depth

This system intentionally rejects blurry ambient drop shadows, relying instead on **Z-Indexed Tonal Stratification and Planar Outlines**:

- **Substrate Tiers**:
  - `Level 0 (Canvas Base)`: Pure deep void `#050D17`.
  - `Level 1 (Panels & Sub-Grids)`: `#091522` enclosed with 1px solid `#23465E`.
  - `Level 2 (Active Cards, Modals & Floating Tooltips)`: `#0B1928` enclosed with 1px solid `#4DA8E8` or high-intensity `#79D7FF`.
- **Crisp Structural Outlining**: Surfaces demarcate depth via their perimeter lines. Overlapping inspector drawers and dropdown heads use a razor-sharp 1px border (`#23465E`) backed by a 0px blur, 4px y-offset solid black tint (`rgba(0, 0, 0, 0.6)`) strictly to occlude underlying data.
- **Status Illumination**: Active agent states and live processing nodes feature precise, restrained edge-glow highlights (`inset 0 0 0 1px #79D7FF`), avoiding diffuse blurs that compromise visual acuity.

## Shapes

The design system enforces a zero-radius geometry (`0`, Sharp). Every viewport frame, data container, telemetry chip, action button, and modal window features razor-sharp 90-degree corners. 

This austere aesthetic preserves the look and feel of hardened military and flight-control instrumentation, maximizes usable interior pixel area for tabular data, and ensures seamless juxtaposition when multiple panels are snapped directly edge-to-edge. Sub-elements such as corner ticks, crosshairs, and orthogonal divider rules are leveraged to reinforce systematic construction.

## Components

### Buttons & Trigger Controls
- **Primary Action (Execute / Deploy)**: Solid fill `#79D7FF` with text `#050D17` in `label-lg` uppercase. Hover shifts to `#4DA8E8`. Zero border radius, 1px perimeter outline match.
- **Secondary Action (Inspect / Trace)**: Transparent base, 1px solid `#23465E`, text `#E8F3FA`. Hover triggers border `#4DA8E8` with background tint `rgba(77, 168, 232, 0.08)`.
- **Destructive / Abort**: Transparent base with 1px `#FF5C5C`, text `#FF5C5C`.

### Chips & Telemetry Status Badges
- Compact rectangular tags (height: 20px) set with 1px solid borders.
- Monospace metadata (`label-sm`).
- **Success / Passed**: Border `#36C7A3`, text `#36C7A3`, background `rgba(54, 199, 163, 0.08)`.
- **Warning / Divergent**: Border `#E3B66B`, text `#E3B66B`, background `rgba(227, 182, 107, 0.08)`.
- **Neutral / Idle**: Border `#23465E`, text `#91A9BC`, background `#050D17`.

### Lists & Data Matrices
- Row heights compressed to 28px-32px.
- Alternating horizontal rules using 1px `#23465E` dividers; no vertical zebra striping.
- Data columns strictly right-aligned with `data-mono-md`, header labels set in uppercase `label-sm` with bottom border indicators.

### Inputs & Terminal Fields
- Background `#050D17`, 1px solid outline in `#23465E`.
- Active focus state: 1px outline changes to `#79D7FF` with a zero-radius bounding indicator.
- Typeface set to `JetBrains Mono` at 12px for parameter inputs, flags, and weight sliders.

### Cards & Mission Panels
- Outer border: 1px `#23465E` around `#091522` background.
- Header bars: 28px fixed height with subtle `#0B1928` fill, housing panel title in `label-md` alongside coordinate/telemetry tags.
- Panels can directly dock against neighboring modules without double-border artifacts via collapsed margins.

### Domain-Specific Components
- **Agent Topology Graph Node**: Angular module displaying agent role, state indicator dot, operational latency in milliseconds, and confidence score meter.
- **Monte Carlo Stress Gauge**: Monospace numerical readouts accompanied by segmented horizontal linear progress tracks, delineated by vertical 1px ticks.
- **Telemetry Scrubber**: Compact horizontal time-series scrubber calibrated in seconds and cycles, featuring cyan playheads and vertical rule markers.