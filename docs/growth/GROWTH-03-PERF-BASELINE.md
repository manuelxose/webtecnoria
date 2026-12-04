# GROWTH-03 — Mobile LCP/TBT performance baseline (source audit + measurement plan)

**Task:** `t2 [perf-baseline]` — Mobile LCP/TBT measurement baseline evidence audit (read-only).
**Audit date:** 2026-11-05
**Scope:** source audit of the repository at commit `894e7c6e057df3e7bacb8b15f39c1d3b47e98ae7` (branch `master`).
**Constraints honoured:** no build, no deploy, no modification of `apps/`. The only file created by this
task is this document.

---

## 0. How to read this document

| Tag | Meaning |
|---|---|
| **VERIFIED** | Read directly out of the repository at the stated `file:line`, or measured with a read-only byte count on a file that already existed in the working tree. |
| **UNMEASURED** | A statement about runtime behaviour that the source suggests but that **was not measured in this task**. No runtime number is asserted. |
| **PRIOR** | A number that already existed in the repository, quoted with its provenance. **Not** measured, re-measured or re-verified here. |

> **This milestone produced no LCP, TBT, FCP, CLS or Lighthouse number.**
> Every performance figure in this document is either a **byte count of a file that exists on disk**
> (§1) or a **prior measurement already recorded in the repository** (§6.2). Nothing here was
> measured in a browser.

**Growth intent of the milestone** (`docs/growth/GROWTH-03-HANDOFF.md:113-124`): measure first, then
optimise; "Criterio de cierre: misma medición, mismo dispositivo, delta documentado. Sin cifras de
Lighthouse no se afirma mejora." This document is the "before" half: the source facts that a
measurement must explain, and the plan that produces the numbers.

---

## 1. The CSS budget claim (`6.65 kB` vs `6.00 kB`) — reproduced, with a method correction

### 1.1 The budget declaration

**VERIFIED.** The budget that the claim refers to is Angular's **per-component stylesheet** budget,
declared only in the `production` configuration:

- `apps/web/angular.json:42` — `"production": { ... }` configuration block begins.
- `apps/web/angular.json:54-65` — the `budgets` array:
  ```json
  "budgets": [
    { "type": "initial",        "maximumWarning": "2mb", "maximumError": "5mb" },   // :55-59
    { "type": "anyComponentStyle","maximumWarning": "6kb", "maximumError": "10kb" }   // :60-64
  ]
  ```
- `apps/web/angular.json:62` — `"maximumWarning": "6kb"`. Angular reads the lowercase `kb` as
  **1000 bytes**, i.e. a 6000-byte warning threshold, which is why the build log phrases it as
  "Budget 6.00 kB" (`docs/growth/CONSENT-IMPLEMENTATION.md:299`).

Note the **two different budgets**: `anyComponentStyle` (`apps/web/angular.json:60-64`) applies to a
single component's stylesheet; the global stylesheet (`apps/web/src/styles.css`) falls under the
`initial` budget (`apps/web/angular.json:55-59`), which is not close to its limit.

### 1.2 Where the "6.65 kB" figure comes from

**VERIFIED.** It is a **build-log warning quoted from a previous milestone**, not a number that can be
read out of a source file:

- `docs/growth/CONSENT-IMPLEMENTATION.md:296-301` — verbatim build output:
  ```
  $ npm run build:web
  Application bundle generation complete. [24.095 seconds] - 2026-11-05T01:06:58.715Z
  ▲ [WARNING] src/app/site/pages/home-page.component.css exceeded maximum budget. Budget 6.00 kB was not met by 646 bytes with a total of 6.65 kB.
  Output location: C:\Users\Admin\Documents\workspace\webtecnoria\apps\web\dist
  → exit 0  (the CSS warning pre-exists this work package)
  ```
- `docs/growth/GROWTH-03-HANDOFF.md:120-122` — the handoff restates it: *"el CSS de `home-page` excede
  su presupuesto declarado (6,65 kB frente a 6,00 kB)"*.

**Important correction of method:** the budget is evaluated against the **optimised (minified)
component stylesheet**, not against the raw `.css` file on disk. The raw source size is therefore
*not* the budgeted quantity, and comparing it to 6000 bytes would be wrong.

### 1.3 What I actually measured (read-only, no build)

| Quantity | Value | Method / provenance | Tag |
|---|---|---|---|
| Budget threshold | 6000 bytes (6.00 kB) | `apps/web/angular.json:62` | VERIFIED |
| Raw source file size | **8501 bytes** (8.50 kB), 444 lines | `apps/web/src/app/site/pages/home-page.component.css`, read-only byte count | VERIFIED |
| **Optimised component stylesheet** | **6646 bytes** (6.646 kB) | pre-existing local build artefact `apps/web/dist/browser/chunk-4ILD5YFW.js` — the compiled component-style string literal | VERIFIED |
| Over budget | **646 bytes** | 6646 − 6000 | VERIFIED |
| Relation to the prior log line | 6000 + 646 = 6646 = the "6.65 kB" of `docs/growth/CONSENT-IMPLEMENTATION.md:299` | arithmetic | VERIFIED |

**The claim reproduces exactly — but only from the compiled artefact, not from the raw source.** The
raw `.css` is 8501 bytes; the budgeted artefact is 6646 bytes.

### 1.4 Provenance of the artefact used (why it is still current)

- `apps/web/dist/` is **git-ignored** (`.gitignore:58`), so `apps/web/dist/browser/chunk-4ILD5YFW.js`
  is a *local* build artefact, not a committed or deployed one. It must not be presented as "the
  deployed CSS".
- The artefact is **newer than the sources it embeds**: chunk mtime `2026-11-05 05:18:48` versus
  `apps/web/src/app/site/pages/home-page.component.css` mtime `2026-10-22 20:32:54` and
  `apps/web/src/styles.css` mtime `2026-11-05 00:57:06`.
- The **compiled tail matches the current source tail rule-for-rule**: the compiled literal ends
  `… .home-hero{min-height:auto} .home-hero .hero-grid{min-height:auto}
  .hero-stats-panel__metrics{grid-template-columns:1fr} .home-product-card{padding:28px}
  .home-hero__panel{padding:24px}}`, which is exactly
  `apps/web/src/app/site/pages/home-page.component.css:424-444`.
- The working tree is **clean** for every audited path (`git status --porcelain` over `apps/web/src`,
  `apps/web/angular.json`, `scripts`, `qa`, `docs/growth` returns only unrelated untracked
  `docs/growth/*` documents) at commit `894e7c6e057df3e7bacb8b15f39c1d3b47e98ae7`.

**Conclusion:** the 6.65 kB / 646-bytes finding is reproducible from the local production build of
the current source. It was **not** re-established by a fresh `ng build` in this task (out of scope),
and it is **not** a statement about the CSS currently served in production.

### 1.5 Context (not budgeted by `anyComponentStyle`)

**VERIFIED.** The global stylesheet is a separate quantity: `apps/web/src/styles.css` is 80055 bytes
of source and the built `apps/web/dist/browser/styles-OHMOCOD6.css` is 72687 bytes. It is governed by
the `initial` budget (`apps/web/angular.json:55-59`), i.e. it does not currently trip a limit. It is
noted here only so the budget conversation is not confused between the two files.

---

## 2. Hero decorative elements — orbs and particle canvas

### 2.1 Where they are

**VERIFIED.**

| Element | Location | Count |
|---|---|---|
| `hero-mesh-orb` instances in the hero template | `apps/web/src/app/site/pages/home-page.component.ts:55-57` | **3** |
| Particle canvas in the hero template | `apps/web/src/app/site/pages/home-page.component.ts:59` | **1** |
| Component import / registration | `apps/web/src/app/site/pages/home-page.component.ts:5` and `:50` (`imports: [..., ParticleCanvasComponent]`) | — |
| Component stylesheet | `apps/web/src/app/site/pages/home-page.component.ts:51` (`styleUrls: ["./home-page.component.css"]`) | — |

The three orb instances are:

```
:55        <div class="hero-mesh-orb hero-mesh-orb--1 hero-mesh-orb--home-1"></div>
:56        <div class="hero-mesh-orb hero-mesh-orb--2 hero-mesh-orb--home-2"></div>
:57        <div class="hero-mesh-orb hero-mesh-orb--3 hero-mesh-orb--home-3"></div>
:59        <app-particle-canvas></app-particle-canvas>
```

Each instance carries a shared base class plus a per-instance motion class **and** a per-instance
home placement class, so each orb is both animated and individually positioned/sized.

### 2.2 Orb CSS

**VERIFIED.**

- Base rule `apps/web/src/styles.css:2822-2827` — `position: absolute; border-radius: 50%;
  pointer-events: none;` and **`will-change: transform`** at `:2826` (a permanently promoted
  compositor layer, three of them, for the whole page lifetime).
- Motion `apps/web/src/styles.css:2828-2836` — `mesh-drift-1` 16 s, `mesh-drift-2` 20 s,
  `mesh-drift-3` 24 s, all `ease-in-out infinite`; keyframes at `apps/web/src/styles.css:2837-2849+`.
- Home geometry/gradients `apps/web/src/styles.css:2216-2238` — orb 1: 800×800 px radial gradient
  (`:2216-2222`); orb 2: 520×520 px (`:2224-2230`); orb 3: 360×360 px (`:2232-2238`).
- Dark-theme gradient overrides `apps/web/src/styles.css:3831-3841`.

### 2.3 Is the canvas animation gated on `prefers-reduced-motion`? — **YES**

**VERIFIED.** `apps/web/src/app/site/components/particle-canvas.component.ts`:

- `:61-62` — `this.prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;`
- `:67-70` — under reduced motion the component draws **one frame and returns**; the `requestAnimationFrame`
  loop is never started.
- `:103-105` — under reduced motion the particle count is additionally capped to `Math.min(this.count, 32)`.

### 2.4 Is the canvas animation gated on consent? — **NO**

**VERIFIED.** The component's only runtime gate is the platform check:

- `apps/web/src/app/site/components/particle-canvas.component.ts:60` — `if (!isPlatformBrowser(this.platformId)) return;`
- The component's import block (`:1-11`) contains **no consent dependency** — no `ConsentService`, no
  consent-state import, no consent signal.

The animation therefore starts on every browser load of the home page, regardless of the visitor's
consent decision. (It is a first-party decoration, not a third-party data transfer, so this is not a
consent-compliance defect; it is a main-thread-cost fact, and it is the reason the canvas is listed
as a TBT candidate in §3.3.)

### 2.5 Cost characteristics of the canvas (relevant to TBT)

**VERIFIED** from source:

- Frame loop `apps/web/src/app/site/components/particle-canvas.component.ts:116-125` — `requestAnimationFrame`
  recursion, with a **33 ms floor between frames (≈30 fps cap)** at `:119` and a `document.hidden` pause
  at the same line.
- Connection drawing is **O(n²) in the particle count**: the nested loop at `:147-164` evaluates every
  pair. With the default `count = 48` (`:44`) that is 48 × 47 / 2 = **1128 pair tests per drawn frame**.
- `ResizeObserver` on the hero parent re-spawns all particles on every resize
  (`apps/web/src/app/site/components/particle-canvas.component.ts:74-78`).

### 2.6 Reduced motion for the orbs

**VERIFIED.** `apps/web/src/styles.css:2323-2336` — a global `@media (prefers-reduced-motion: reduce)`
block sets `animation-duration: 0.01ms !important` and `animation-iteration-count: 1 !important` on
`*`, `*::before`, `*::after`. The three `mesh-drift-*` animations are therefore effectively neutralised
under reduced motion, although the `will-change: transform` layer promotion
(`apps/web/src/styles.css:2826`) remains.

---

## 3. Likely LCP element for the home page on mobile

### 3.1 What is *not* a candidate

**VERIFIED.**

- **No `<img>` in the hero.** The hero template spans `apps/web/src/app/site/pages/home-page.component.ts:53-120`
  and contains no image element. The first `<img>` of the page is at
  `apps/web/src/app/site/pages/home-page.component.ts:146-152`, inside the section that starts at `:131`,
  and it carries `loading="lazy"` (`:151`).
- **No CSS background image in the hero.** `apps/web/src/styles.css:2163-2169` sets a solid
  `background: #06060e` on `.hero-section--antigravity`; `apps/web/src/styles.css:3637-3643` layers
  only `radial-gradient` / `linear-gradient`; the orbs themselves are `radial-gradient` fills
  (`apps/web/src/styles.css:2216-2238`). There is no `url(...)` anywhere in the hero's background stack.
- **The `<canvas>` is not an LCP candidate.** The LCP candidate set is images and text blocks; a
  `<canvas>` element's bitmap is not an image candidate. Source-wise the canvas is a decorative
  overlay: `apps/web/src/app/site/components/particle-canvas.component.ts:24` (`<canvas #canvas>`) with
  `:27-32` giving it `position: absolute; inset: 0; pointer-events: none; z-index: 0`.

### 3.2 What the candidate therefore is

**VERIFIED (element identity) / UNMEASURED (timestamp).**

The LCP candidate on a 390×844 mobile viewport is the **hero `<h1>` text block**:

- `apps/web/src/app/site/pages/home-page.component.ts:65-68`
  ```html
  <h1>
    Operación precisa.<br>
    <span class="kinetic-word home-hero__accent">Software</span> que escala contigo.
  </h1>
  ```
  inside `.hero-copy.hero-copy--flagship.home-hero__copy` (`apps/web/src/app/site/pages/home-page.component.ts:62`).
- It is the **largest text block in the first viewport**: `apps/web/src/styles.css:2158-2161`
  (`.hero-copy--flagship h1 { font-size: clamp(2.2rem, 6.5vw, 4.6rem) }`; the desktop override at
  `apps/web/src/styles.css:2240-2244` applies only from 1024 px). At 390 px viewport width,
  6.5 vw = 25.35 px, so the clamp floor **2.2 rem = 35.2 px** applies. The base `h1` rule is
  `apps/web/src/styles.css:204-208`. The other hero text is smaller: the lead paragraph is
  `1.08 rem` (`apps/web/src/styles.css:222-226`), and the eyebrow/lead/status items are smaller
  still (`apps/web/src/styles.css:163`, `:2181-2186`).
- It is **above the fold on mobile**: the hero is `min-height: min(920px, calc(100vh - 24px))`
  (`apps/web/src/app/site/pages/home-page.component.css:5-11`), overridden to `min-height: auto`
  under `max-width: 767px` (`apps/web/src/app/site/pages/home-page.component.css:424-431`), so on a
  844 px-tall viewport the h1 is inside the first screen.

### 3.3 Two source mechanisms that plausibly drive the LCP timestamp (hypotheses for the measurement)

**UNMEASURED.** These are source-derived explanations to be confirmed or refuted by the run in §5 —
not measured facts.

1. **Web-font coupling.** `h1` inherits `font-family: var(--font-heading)`
   (`apps/web/src/styles.css:187-194`) = `"Space Grotesk"` (`apps/web/src/styles.css:17-19`), declared
   with `font-display: swap` (`apps/web/src/styles.css:9-15`, `src: url("/assets/fonts/space-grotesk-latin.woff2")`).
   The font is preloaded (`apps/web/src/index.html:41-47`), so it is fetched early — but it is still a
   separate network response on a bandwidth-limited mobile run, and a font swap re-paints the h1.
   This is the most likely reason the h1's LCP timestamp would sit behind the HTML/CSS/JS trio.
   `Manrope` (`apps/web/src/styles.css:1-7`, preloaded at `apps/web/src/index.html:34-40`) is the body font.
2. **Main-thread contention, which is TBT-side rather than LCP-side.** Angular hydration plus the
   canvas rAF loop (§2.5) and the three permanently promoted orb layers
   (`apps/web/src/styles.css:2826`) compete with the h1's font load. The page is server-rendered
   (`apps/web/server.ts:276` `new CommonEngine()`; `apps/web/src/app/app.config.server.ts:7`
   `provideServerRendering()`), so the h1 text is present in the **first HTML response** and LCP is
   not gated on the Angular bundle booting.

> **Honest statement:** the *identity* of the LCP candidate is derived from source (§3.1–3.2). Its
> *timestamp* is **unknown**; §5 exists to produce it. The measurement must record the reported LCP
> element selector, because a `<img>` further down the page can win the LCP on a viewport or
> scroll situation that this source reading does not model.

---

## 4. Third-party scripts and consent gating

### 4.1 Exhaustive inventory

**VERIFIED.** A grep for `createElement("script")` / `createElement("iframe")` /
`src = "https://…"` across `apps/web/src` returns exactly five hits — `apps/web/src/index.html:92`,
`apps/web/src/app/site/components/chat-widget-embed.component.ts:174`,
`apps/web/src/app/site/services/seo.service.ts:293`,
`apps/web/src/app/auth/auth-login/auth-login.component.ts:239` and `:240`. **No iframe is created by
script**, and there is no other third-party script loader in the application.

| # | Script | Origin | Loaded from | Consent-gated? |
|---|---|---|---|---|
| 1 | **Google Analytics 4** — `https://www.googletagmanager.com/gtag/js?id=G-LE6ETPWL23` | googletagmanager.com | `apps/web/src/index.html:86-99`, script element created at `:92-95` | **YES** — see §4.2 |
| 2 | **Talkaris chat widget** — `https://talkaris.com/widget/embed.js` (+ its iframe) | talkaris.com | `apps/web/src/app/site/components/chat-widget-embed.component.ts:160-200` (script element `:174-198`, URL `:177-181`) | **NO** — see §4.3 |
| 3 | **Google Identity Services** — `https://accounts.google.com/gsi/client` | accounts.google.com | `apps/web/src/app/auth/auth-login/auth-login.component.ts:238-248` | Not applicable to the public home page — admin/auth route only (`apps/web/src/app/app.routes.ts:412` and `:455-457`) |
| — | JSON-LD `application/ld+json` node | first-party, inline | `apps/web/src/app/site/services/seo.service.ts:287-307` (`createElement("script")` at `:293`, `type = "application/ld+json"` at `:295`) | **No network request** — inline data, not a script fetch |

First-party and therefore outside this table: the two self-hosted web fonts
(`apps/web/src/styles.css:1-15`, preloaded at `apps/web/src/index.html:34-47`), the compiled Angular
bundle, and the local image assets.

### 4.2 GA4 — confirmed NOT loaded before consent (GROWTH-02 behaviour that must be preserved)

**VERIFIED. This is the single most important confirmation in this audit.**

The loader is *defined* at boot but *never invoked* by the file that defines it:

- `apps/web/src/index.html:82-85` — in-code statement of the contract:
  *"Loader: the ONLY place a Google request can originate. It is defined here (so it exists before
  Angular boots) but is **never invoked by this file**. The config command lives inside it, which is
  why it can be written literally."*
- `apps/web/src/index.html:86-99` — `window.__tecnoriaLoadAnalytics` is the only function that
  creates the `<script src="https://www.googletagmanager.com/gtag/js?id=G-LE6ETPWL23">` element
  (`:92-95`).
- `apps/web/src/index.html:74-80` — Consent Mode v2 default with **every signal denied**
  (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` all `'denied'`,
  `wait_for_update: 500`).
- `apps/web/src/index.html:67` — `GA_ID = 'G-LE6ETPWL23'`, duplicated in the TypeScript layer at
  `apps/web/src/app/site/services/consent.service.ts:37` (`GA_MEASUREMENT_ID`); the two are asserted
  equal by the consent test (`apps/web/src/app/site/services/consent.service.ts:31-36`).

The only call sites of the loader are behind the consent gate:

- `apps/web/src/app/site/services/consent.service.ts:121-135` — `ensureAnalyticsLoaded()`:
  - `:122-124` — returns if suppressed or not in the browser;
  - `:125-127` — **returns if `!this.isAnalyticsGranted()`**;
  - `:130-132` — returns if the runtime is already loaded;
  - `:134` — `win.__tecnoriaLoadAnalytics?.()` — the single invocation.
- `apps/web/src/app/site/services/consent.service.ts:170-172` — `applySignals()` calls
  `ensureAnalyticsLoaded()` **only when `record?.analytics === true`**.
- `apps/web/src/app/site/services/consent.service.ts:62-76` — the boot path resolves a stored record
  after hydration and calls `applySignals(stored)`, so a returning visitor with a stored grant loads
  the tag, and a visitor without one does not.
- `apps/web/src/app/site/services/consent.service.ts:176-189` — `setGoogleAnalyticsDisabled()` sets
  `window['ga-disable-G-LE6ETPWL23']` (the gtag opt-out switch) whenever analytics is not granted
  — defence in depth at `:165-168`.
- `apps/web/src/app/site/services/analytics.service.ts:31-57` — event dispatch is double-gated:
  `:35-37` (consent) and `:41-44` (runtime actually loaded) before anything is sent.
- `apps/web/src/app/site/services/consent-state.ts:9` — the record lives under the versioned local
  storage key `tecnoria.consent.v1`; `:113` — `isAnalyticsGranted()`.

**Two independent, pre-existing tripwires already assert this behaviour** and must keep passing after
any performance work:

- `scripts/growth-monitor.mjs:10-18` — the deployed-HTML tripwire: *"no static
  `<script src="...googletagmanager.com...">` and an inline consent default with
  `analytics_storage:'denied'`"*, with the explicit caveat at `:15-18` that a served-HTML check
  cannot prove the absence of a runtime-injected script, and that
  `scripts/browser-consent.mjs` is the authoritative proof.
- `scripts/browser-consent.mjs:22-23` — `GOOGLE_HOST_PATTERN` and the network capture at `:360-364`,
  which records every request to `googletagmanager.com|google-analytics.com|doubleclick.net|
  googlesyndication.com|googleadservices.com` during a real browser session.

> **Risk statement for the performance work:** GA4 is *not* the pre-consent third-party blocker
> anymore — the GROWTH-02 change already removed it from the critical path
> (`docs/growth/GROWTH-03-HANDOFF.md:115-117`). **Any optimisation that re-introduces an eager GA4
> load would break a preserved GROWTH-02 behaviour**, and the two tripwires above are the regression
> guards.

### 4.3 The Talkaris chat widget — the remaining unconditional third party

**VERIFIED — it is NOT consent-gated.**

- `apps/web/src/app/site/components/chat-widget-embed.component.ts:89-121` — `ngOnInit()`:
  - `:90` — the only conditions are `isPlatformBrowser(...)` and
    `this.runtimeEnvironment.chatWidgetEnabled`;
  - `:99-115` — deferred to `requestIdleCallback(..., { timeout: 3000 })`;
  - `:117-120` — fallback `setTimeout(..., 2500)` when `requestIdleCallback` is unavailable.
- `apps/web/src/app/site/components/chat-widget-embed.component.ts:160-200` — `mountWidget()` creates
  the `<script>` at `:174-186` with `src` = `<chatWidgetBaseUrl>/embed.js` (`:177-181`), plus
  `siteKey` / `apiBase` / `assetVersion` data attributes (`:182-186`), and appends it to the document
  at `:198`.
- `apps/web/src/environments/environment.prod.ts:4-8` — the production configuration:
  `chatWidgetEnabled: true` (`:4`), `chatWidgetBaseUrl: "https://talkaris.com/widget/"` (`:5`),
  `chatWidgetApiBaseUrl: "https://talkaris.com/api"` (`:6`), `chatWidgetSiteKey` (`:7`),
  `chatWidgetAssetVersion: "20260320-widget-runtime-v8"` (`:8`).
- `apps/web/src/app/site/components/site-layout.component.ts:29` — `<app-chat-widget-embed>` is
  rendered by the **public site layout**, i.e. on every public page including the home page.
- There is **no consent check anywhere in the component**: the only conditions are
  `isPlatformBrowser(...)` and `environment.chatWidgetEnabled`
  (`apps/web/src/app/site/components/chat-widget-embed.component.ts:90`). Its import block (`:1-4`)
  contains no consent dependency.
- The behaviour is **disclosed but not conditioned**, and the repository says so explicitly:
  - `apps/web/src/app/site/components/consent-banner.component.ts:60` — *"El chat (Talkaris) contacta
    con talkaris.com al cargar la página."*
  - `apps/web/src/app/site/pages/cookies-page.component.ts:165-167` — *"El script del widget
    (`talkaris.com/widget/embed.js`) y su iframe se solicitan al dominio `talkaris.com` **al cargar
    la página**"*.
  - `docs/growth/GROWTH-03-HANDOFF.md:100` — blocker **H-3**: *"Decidir el widget de chat (Talkaris):
    condicionarlo a consentimiento o a un clic, o mantener la divulgación actual. Hoy contacta
    `talkaris.com` **antes** de cualquier decisión. Está divulgado, no condicionado."*

**Effect on the critical path (UNMEASURED, but structurally determined):** because the mount is
deferred to `requestIdleCallback` / `setTimeout(2500)`, the widget does not block FCP. It does,
however, run inside the window that TBT is computed over (FCP → TTI proxy), so it is a **candidate
contributor to TBT** and a **third-party origin on the connection** during the measurement window.
Confirming its actual weight is a job for §5.

> **This is the remaining unconditional third party.** Any change to its timing is a
> **legal/commercial decision** (blocker H-3), not a performance-only change: conditioning it on
> consent or on a click alters what the cookie policy discloses.

### 4.4 What this means for the LCP/TBT critical path

**VERIFIED (structure) / UNMEASURED (weight).**

| Item | Pre-consent critical path? | Evidence |
|---|---|---|
| GA4 / gtag.js | **No** — absent until consent is granted | §4.2 |
| Talkaris widget | **Yes**, but deferred to idle (3 s / 2.5 s fallback) | §4.3 |
| Google Identity Services | No — not on the public home page | §4.1 row 3 |
| Web fonts (Space Grotesk / Manrope) | Yes — preloaded, `font-display: swap` | `apps/web/src/index.html:34-47`, `apps/web/src/styles.css:1-15` |
| Angular bundle + hydration | Yes — SSR HTML is complete, but hydration and event binding run client-side | `apps/web/server.ts:276`, `apps/web/src/app/app.config.server.ts:7` |
| Particle canvas rAF loop + orb animations | Yes — continuous main-thread and compositing work after hydration | §2.2, §2.5 |

---

## 5. Measurement plan for LCP/TBT at 390×844 (plan only — no measurements)

### 5.1 What the project already provides

**VERIFIED.** There is **no LCP/TBT measurement harness in the repository**. The reusable pieces are:

| Piece | Where | What it gives |
|---|---|---|
| **CDP browser harness** | `scripts/browser-consent.mjs` — Chrome launch flags `:319-338` (`--headless=new`, `--remote-debugging-port`, `--user-data-dir`, `--disable-background-networking`, `--disable-extensions`), CDP attach `:347-358`, domain enable `:373-375`, navigation `:391-403`, network capture `:360-364`, `evaluate` helper `:377-389` | A working, dependency-free Chrome + DevTools Protocol driver. **It already emulates a 390×844 mobile viewport**: `Emulation.setDeviceMetricsOverride { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }` at `scripts/browser-consent.mjs:916-921`. |
| **Deployed-site monitor** | `scripts/growth-monitor.mjs` — CLI `--base/--release/--out` `:28-30`, default base `https://tecnoriasl.com` `:44`, output dir `docs/growth/_team` `:45`, TTFB budget 2000 ms `:47` and the TTFB check `:301-309` | Identifies the served release, records TTFB and the consent invariants on the deployed site |
| **Build / serve** | `package.json:18` `npm run build:web`; `package.json:20` `npm run serve:ssr:web` → `apps/web/package.json:15` `node dist/server/server.mjs` | Reproducible local SSR candidate |
| **Consent regression tripwires** | `scripts/growth-monitor.mjs:10-18`; `scripts/browser-consent.mjs:22-23, :360-364` | Assert that no Google request fires before consent — **must be run in the same session as any perf change** |
| **QA manifest** | `qa/qa-manifest.json:4-53` — stages `build-web`, `seo-http`, `consent-unit`, `analytics-unit`, `build-api`, `api-unit`, and the optional `browser-cdp` stage `:48-53` | **There is no performance stage**, and Lighthouse is **not** a repository dependency (`package.json:11-35` has no `lighthouse` entry) |

**Conclusion: a measurement harness must be created.** The repository contains no script that records
LCP, TBT, long tasks or a trace. The CDP driver in `scripts/browser-consent.mjs` is the correct
skeleton to copy, not a measurement tool.

### 5.2 Harness to be created (proposed, in a later milestone — NOT created by this task)

Proposed file: **`scripts/perf-baseline.mjs`** (new; outside this task's write scope). It must be a
sibling of `scripts/browser-consent.mjs` in style: Node built-ins only, `node:test`-free, no
Playwright, no Lighthouse dependency.

Required CDP calls:

1. Launch Chrome with the same flags as `scripts/browser-consent.mjs:319-338`.
2. `Target.createTarget` + `Target.attachToTarget` (`:351-356`), then `Page.enable`,
   `Network.enable`, `Runtime.enable` (`:373-375`).
3. **Viewport / device emulation**, modelled on `scripts/browser-consent.mjs:916-921` but with a
   recorded decision on the device pixel ratio:
   - `Emulation.setDeviceMetricsOverride { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }`
     (the existing harness uses `deviceScaleFactor: 1` at `:919`; the value must be **fixed and
     written into the run metadata**, otherwise before/after runs are not comparable).
   - `Emulation.setUserAgentOverride` with a mobile UA.
   - `Emulation.setCPUThrottlingRate { rate: 4 }` — CPU throttling.
   - `Network.emulateNetworkConditions` — slow 4G, to be comparable with Lighthouse's mobile profile.
   - **Decide and document one profile** ("390×844, dpr 3, 4× CPU, slow 4G") and reuse it verbatim
     for every later run. `docs/growth/PERFORMANCE-BENCHMARKS.md:20-21` already warns that an
     unthrottled baseline "is optimistic … useful as a regression reference, not as a Core Web Vitals
     verdict".
4. **Metric collection** — inject before navigation with `Page.addScriptToEvaluateOnNewDocument`:
   - a `PerformanceObserver` on `largest-contentful-paint` (records the candidate **element
     selector**, its `renderTime`/`loadTime` and `size`), and on `longtask` (duration + attribution);
   - `paint` entries for FCP;
   - `layout-shift` for CLS;
   - a `Performance.getMetrics` snapshot for `TaskDuration`, `ScriptDuration`, `LayoutDuration`.
   - **TBT definition to be fixed in advance:** the sum of long-task durations (> 50 ms) in the
     interval FCP → TTI-proxy (5 s quiet window), which is the Lighthouse/Chrome definition.
     Write the implementation into the harness; do not recompute it differently per run.
5. **Request capture** — reuse `scripts/browser-consent.mjs:360-364` to record every request, its
   initiator and its origin, so the run can also assert:
   - no request to a Google host before consent (the GROWTH-02 invariant, §4.2);
   - whether `talkaris.com` was contacted during the measurement window (§4.3).
6. **Output** — one JSON per run at `docs/growth/_team/perf-<ISO-timestamp>.json` (consistent with the
   monitor's output directory, `scripts/growth-monitor.mjs:45`), containing the full metadata block
   (URL, release id, viewport, dpr, CPU throttle, network profile, consent state, Chrome version),
   the raw LCP/longtask/CLS/FCP arrays, the computed LCP and TBT, the request waterfall, and the
   `Performance.getMetrics` snapshot. Optionally also a `Tracing` domain trace for the main-thread
   breakdown.

### 5.3 The plan, step by step

| # | Step | Command | Notes |
|---|---|---|---|
| 1 | Identify the deployed release and capture its TTFB | `node scripts/growth-monitor.mjs --base https://tecnoriasl.com --release <release-id> --out docs/growth/_team/monitor-<ts>.json` | `scripts/growth-monitor.mjs:28-30`, `:44`, `:301-309`. The release id is what makes a perf delta attributable. |
| 2 | Confirm the deployed consent invariant on the same day | `npm run test:monitor` (→ `node scripts/growth-monitor.mjs`) and `npm run test:browser` | `package.json:31` and `package.json:29`. `test:browser` performs the real-Chrome network capture (`scripts/browser-consent.mjs:360-364`). **Both must pass before any perf number is recorded**, and again after any change. |
| 3 | Record the baseline | `node scripts/perf-baseline.mjs --url https://tecnoriasl.com/ --viewport 390x844 --dpr 3 --cpu 4 --net slow4g --release <release-id> --out docs/growth/_team/perf-<ts>.json` *(harness to be created; the exact flags are to be fixed when it is written)* | Runs against the **deployed** build, as the milestone requires. |
| 4 | Repeat | same command, **≥ 3 runs**, report the **median** | `docs/growth/PERFORMANCE-BENCHMARKS.md:97-98`: *"Run at least three times and report the median; a single Lighthouse run is not a stable benchmark."* |
| 5 | Optional A/B against the local build | `npm run build:web` then `npm run serve:ssr:web`, then the same harness against `http://127.0.0.1:<port>/` | `package.json:18`, `:20`. Isolates client-side cost from edge/origin cost. Same emulation profile, otherwise the comparison is void. |
| 6 | Optional secondary cross-check | `npx --yes lighthouse@12 https://tecnoriasl.com/ --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe" --chrome-flags="--headless=new --no-sandbox --disable-gpu" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=lighthouse.json --quiet` | Already documented in `docs/growth/PERFORMANCE-BENCHMARKS.md:90-96`. **Not** a repo dependency, so it is a cross-check, not the source of truth; host noise is documented at `:52-56`. |
| 7 | Publish the baseline | new section in this file, replacing §6.1 with measured values | Rule: a number may only enter this document if a run JSON exists in `docs/growth/_team/` with a matching release id. |

### 5.4 Acceptance criteria for the measurement milestone

1. ≥ 3 runs, median reported, one fixed emulation profile recorded in every run JSON.
2. The run JSON records the **LCP element selector** (to confirm or refute §3.2) and the **long-task
   attribution** (to confirm or refute the §2.5 canvas hypothesis).
3. Every run records the third-party request list, proving GA4 absent pre-consent (§4.2).
4. Before/after comparison uses the same profile, the same release-identification procedure and the
   same median-of-3 rule; the delta is documented with the release ids on both sides.
5. **No Core Web Vitals claim.** Field data remains unavailable (`docs/growth/PERFORMANCE-BENCHMARKS.md:4-6`:
   *"Field data status: **UNAVAILABLE**. No CrUX export and PageSpeed Insights returned HTTP 429"*), so
   a lab result is a regression reference only.

### 5.5 Hypotheses the measurement must test (from §1–§4)

| # | Hypothesis (source-derived) | How the run tests it |
|---|---|---|
| H1 | The LCP element is the hero `<h1>` (text), not an image (`apps/web/src/app/site/pages/home-page.component.ts:65-68`) | LCP `PerformanceObserver` entry → element selector |
| H2 | The h1's LCP timestamp is gated by the Space Grotesk woff2 fetch (`apps/web/src/styles.css:9-15`) | Compare LCP timestamp against the font response end time in the request log |
| H3 | The particle canvas rAF loop (≈30 fps, 1128 pair tests/frame) contributes to TBT (`apps/web/src/app/site/components/particle-canvas.component.ts:116-125, :147-164`) | Long-task attribution during the FCP→TTI window; then re-run with the canvas disabled by a temporary local build (A/B, not a source change) |
| H4 | The three orb animations + `will-change: transform` cost compositing memory, not much main thread (`apps/web/src/styles.css:2822-2836`) | `Performance.getMetrics` compositor/main-thread split; low priority |
| H5 | The Talkaris widget adds third-party work inside the TBT window (`apps/web/src/app/site/components/chat-widget-embed.component.ts:89-121`) | Request waterfall + long-task attribution; compare with the widget blocked by host mapping (a measurement-only intervention, not a product change) |
| H6 | The `home-page` component stylesheet being 646 bytes over budget matters little for LCP/TBT (byte counts are not user-perceived cost) | Correlate the CSS budget delta with the measured LCP/TBT delta; the budget is a hygiene gate, not a user-visible metric |

---

## 6. Summary — VERIFIED vs UNMEASURED

### 6.1 Facts established by this audit (VERIFIED, with `file:line`)

| # | Fact | Evidence |
|---|---|---|
| V1 | The CSS budget is Angular's `anyComponentStyle` **warning** threshold of 6000 bytes ("6kb"), declared only for the production configuration | `apps/web/angular.json:42`, `:54-65`, `:60-64` |
| V2 | The "6.65 kB / 646 bytes" claim originates in a quoted build log from a previous milestone | `docs/growth/CONSENT-IMPLEMENTATION.md:296-301`; repeated at `docs/growth/GROWTH-03-HANDOFF.md:120-122` |
| V3 | The raw source stylesheet is **8501 bytes / 444 lines**; the budget applies to the **optimised** output, so the raw size is not the budgeted quantity | `apps/web/src/app/site/pages/home-page.component.css:1-444` (byte count) |
| V4 | The optimised component stylesheet in the existing local production build is **6646 bytes = 6.646 kB = 646 bytes over** — the claim reproduces exactly | `apps/web/dist/browser/chunk-4ILD5YFW.js` (compiled style literal, byte count); provenance in §1.4 |
| V5 | The build artefact is local and git-ignored, and is newer than the sources it embeds; its compiled tail matches the current source tail rule-for-rule | `.gitignore:58`; mtimes; `apps/web/src/app/site/pages/home-page.component.css:424-444` |
| V6 | The hero renders **exactly 3** `hero-mesh-orb` elements and **1** particle canvas | `apps/web/src/app/site/pages/home-page.component.ts:55-57`, `:59` |
| V7 | The orbs are pure CSS radial gradients with infinite transform animations and permanent `will-change: transform` | `apps/web/src/styles.css:2822-2836`, `:2837-2849`, `:2216-2238`, `:3831-3841` |
| V8 | The canvas animation **is** gated on `prefers-reduced-motion` (single frame, no rAF loop; particle count capped) | `apps/web/src/app/site/components/particle-canvas.component.ts:61-62`, `:67-70`, `:103-105` |
| V9 | The canvas animation **is not** gated on consent — the only gate is `isPlatformBrowser` | `apps/web/src/app/site/components/particle-canvas.component.ts:60`; import block `:1-11` has no consent dependency |
| V10 | The canvas draws ≈30 fps and evaluates 1128 particle pairs per frame at the default count of 48 | `apps/web/src/app/site/components/particle-canvas.component.ts:44`, `:116-125`, `:147-164` |
| V11 | The hero contains **no `<img>`** and **no `url(...)` background image**; the first `<img>` is at `:146` with `loading="lazy"` | `apps/web/src/app/site/pages/home-page.component.ts:53-120`, `:146-152`; `apps/web/src/styles.css:2163-2169`, `:3637-3643` |
| V12 | Therefore the LCP candidate is the hero `<h1>` text (35.2 px at 390 px viewport) | `apps/web/src/app/site/pages/home-page.component.ts:65-68`; `apps/web/src/styles.css:2158-2161`, `:204-208`, `:187-194` |
| V13 | The h1 uses a preloaded, `font-display: swap` web font | `apps/web/src/styles.css:1-19`; `apps/web/src/index.html:34-47` |
| V14 | The page is server-rendered, so the h1 is present in the first HTML response | `apps/web/server.ts:276`; `apps/web/src/app/app.config.server.ts:7` |
| V15 | **GA4 does not load before consent** — the loader is defined at `index.html:86-99` and invoked only from `consent.service.ts:134` behind the grant check at `:125-127` / `:170-172` | `apps/web/src/index.html:65-101` (`:74-80` default denied, `:82-85` contract); `apps/web/src/app/site/services/consent.service.ts:37`, `:62-76`, `:121-135`, `:153-173`, `:176-189`; `apps/web/src/app/site/services/analytics.service.ts:31-57` |
| V16 | The Talkaris widget (`https://talkaris.com/widget/embed.js`) loads **unconditionally** on every public page, deferred to idle; it is disclosed, not conditioned | `apps/web/src/app/site/components/chat-widget-embed.component.ts:89-121`, `:160-200`; `apps/web/src/environments/environment.prod.ts:4-8`; `apps/web/src/app/site/components/site-layout.component.ts:29`; `apps/web/src/app/site/pages/cookies-page.component.ts:165-167`; `docs/growth/GROWTH-03-HANDOFF.md:100` |
| V17 | The only other third-party script is Google Identity Services, on the admin/auth route only | `apps/web/src/app/auth/auth-login/auth-login.component.ts:238-248`; `apps/web/src/app/app.routes.ts:412`, `:455-457` |
| V18 | **No LCP/TBT measurement harness exists** in the repo; the reusable CDP skeleton already emulates 390×844 | `scripts/browser-consent.mjs:319-338`, `:347-358`, `:373-375`, `:391-403`, `:916-921`; `qa/qa-manifest.json:4-53`; `package.json:11-35` |

### 6.2 PRIOR measurements already recorded in the repository (not measured in this task)

Quoted with provenance only. They are **Lighthouse lab runs under simulated throttling**, not field
Core Web Vitals, and they were taken on a previous release — they are **not** this milestone's
baseline and they were **not** re-run or re-verified here.

- `docs/growth/PERFORMANCE-BENCHMARKS.md:33-56` — "After-state — final Lighthouse (mobile, default
  throttling)", run after the deployment of release `20261105_012220` (`3c7cdb9`). Two runs with
  performance score 69 and 76, FCP 2.8 s / 2.7 s, LCP 3.5 s / 3.3 s, TBT 660 ms / 460 ms, CLS
  0.013 / 0.022, Speed Index 3.3 s / 3.2 s, server response 480 ms / 370 ms.
- `docs/growth/PERFORMANCE-BENCHMARKS.md:8-21` — an earlier unthrottled local baseline (mobile =
  Pixel 7 emulation), explicitly labelled optimistic: *"useful as a regression reference, not as a
  Core Web Vitals verdict"*.
- `docs/growth/PERFORMANCE-BENCHMARKS.md:4-6` — **field data status: UNAVAILABLE** (no CrUX export;
  PageSpeed Insights returned HTTP 429).
- `docs/growth/PERFORMANCE-BENCHMARKS.md:58-62` — the client-side reductions already applied
  (particle canvas count 80 → 48, ~30 fps cap, hidden-tab pause; chat widget deferred to
  `requestIdleCallback`; immutable asset caching).
- `docs/growth/PERFORMANCE-BENCHMARKS.md:80` — the note *"GA4 currently loads unconditionally"* is
  **stale**: §4.2 of this document verifies that GA4 is now consent-gated
  (`apps/web/src/index.html:82-99`, `apps/web/src/app/site/services/consent.service.ts:121-135`).

### 6.3 UNMEASURED — explicitly not established by this task

1. **LCP** (value, and the exact element the browser reports). §3 predicts the hero `<h1>`; the
   prediction is not a measurement.
2. **TBT** (value and attribution). §2.5 and §5.5 list the candidates; none has been timed.
3. **FCP, CLS, TTFB, Speed Index, INP** — none measured here.
4. **Whether the 646-byte CSS overage costs any user-visible time.** A byte count is not a metric.
5. **The weight of the Talkaris widget and of the canvas** in the TBT window.
6. **The production CSS size.** The 6646-byte figure is a **local** build artefact (§1.4); the
   deployed stylesheet was not fetched or measured.
7. **Any Core Web Vitals verdict.** Field data remains unavailable
   (`docs/growth/PERFORMANCE-BENCHMARKS.md:4-6`).

---

## 7. Open questions for the captain

1. **Budget vs metric.** The `home-page` component stylesheet is 646 bytes over a *warning*
   threshold (`apps/web/angular.json:62`), not an error (`:63`). Should GROWTH-03 spend effort on it,
   or treat it as hygiene? The evidence in this document suggests it is a **hygiene item, not a
   performance lever** (H6 in §5.5) — but only the measurement can settle the priority.
2. **H-3 (Talkaris).** The widget is the remaining unconditional third party (§4.3). Conditioning it
   on consent or on a click is a **legal/commercial decision** (blocker H-3,
   `docs/growth/GROWTH-03-HANDOFF.md:100`), not a performance decision. The performance work should
   not silently change it; it should only **measure** it.
3. **Harness creation.** §5.2 requires a new `scripts/perf-baseline.mjs` plus a
   `qa/qa-manifest.json` performance stage (`qa/qa-manifest.json:4-53`). Both are outside this
   read-only task's scope and need an owner.
4. **Local vs deployed.** The baseline must be taken against the deployed build
   (`docs/growth/GROWTH-03-HANDOFF.md:119`). A local A/B is only meaningful as a complement.
5. **Device pixel ratio.** The existing harness uses `deviceScaleFactor: 1`
   (`scripts/browser-consent.mjs:919`); Lighthouse-style mobile runs normally use 3. This must be
   **decided and frozen before the first run**, otherwise before/after runs will not be comparable.

---

*Prepared by `perf-analyst` (GROWTH-03 task `t2`). Read-only audit: the only file created is this
document; no build, no deploy, no change under `apps/`.*
