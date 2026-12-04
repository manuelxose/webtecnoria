# GROWTH-03 — Independent falsification audit

**Task:** `t4 [independent-audit]` · **Reviewer:** independent-reviewer (DeepSeek V4 Pro — different
model family from the MiniMax/GLM implementers).
**Audited artefacts:**
- `docs/growth/GROWTH-03-GSC-CLUSTER.md`
- `docs/growth/GROWTH-03-PERF-BASELINE.md`
- `docs/growth/GROWTH-03-INTERNAL-LINKS.md`

**Ground truth re-read directly (not from the quoted numbers):**
- `docs/growth/_team/gsc-baseline.json`
- `docs/growth/GROWTH-03-HANDOFF.md`
- `apps/web/src/app/site/seo-route-manifest.ts`
- source files cited by the three documents.

**Method:** every numeric claim re-derived from source; every load-bearing `file:line` citation
opened; the two consent/analytics suites re-run; the consent gate re-inspected for weakening.

---

## 1. Real command output (run by this audit, verbatim)

### 1.1 Consent suite

Command: `node --test scripts/tests/consent.test.mjs`

```
✔ storage key is the documented one (0.758ms)
✔ absent record means undecided (0.1827ms)
✔ corrupt records fall back to undecided instead of throwing (1.2197ms)
✔ stale or future-dated records mean undecided (0.1474ms)
✔ accept stores analytics only and survives a reload (0.7302ms)
✔ marketing is never granted implicitly (0.1371ms)
✔ explicit marketing choice maps to the advertising signals (0.0922ms)
✔ G-11: a stored record cannot grant advertising, even if it says marketing:true (0.1725ms)
✔ rejectAll denies every signal and keeps the decision (0.1238ms)
✔ withdraw clears the record and denies every signal (0.1627ms)
✔ only Google analytics/advertising cookies are purge candidates (0.2919ms)
✔ index.html ships a denied consent default and a deferred, never-invoked loader (1.2006ms)
✔ the boot path is gone: ConsentService is the single consent entry point (1.2191ms)
✔ parser equivalence for the record classes that used to diverge (0.3889ms)
✔ withdrawal sets gtag's opt-out switch and re-enabling clears it (0.4407ms)
✔ F-1: a record without analytics requires the cookie purge (0.1157ms)
✔ F-1: accept then reject leaves no _ga/_ga_<id>/_gid/_gcl_* cookies (0.9529ms)
✔ F-1: the service purges from commit(), not only from withdraw() (0.3739ms)
✔ F-8: cookie domains are derived for host names, and skipped for IPs (0.2075ms)
✔ F-8: a multi-label public suffix is never used as a cookie domain (0.2679ms)
✔ F-8: deletion strings cover the host-only and the dotted-domain variants (0.1821ms)
✔ F-8: the purge removes a cookie written with domain=.tecnoriasl.com (0.1586ms)
ℹ tests 22
ℹ suites 0
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 129.9301
```

Result: **22/22 pass, 0 fail** (exit code 0). *(Two `InvalidOperation: …` lines printed on stderr
are PowerShell ConstrainedLanguage sandbox noise from the read-only shell, not node test output;
the node runner itself reported `pass 22` / `fail 0`.)*

### 1.2 Analytics dispatch suite

Command: `node --test scripts/tests/analytics-dispatch.test.mjs`

```
✔ event names and allowed parameter keys are locked (1.4554ms)
✔ free text is never accepted as a parameter value (0.2015ms)
✔ scenario 1 — validation failure sends nothing (0.1343ms)
✔ scenario 2 — HTTP error sends no event (0.6999ms)
✔ scenario 3 — success with consent dispatches exactly one event through gtag (0.2815ms)
✔ scenario 4 — success without consent dispatches no event (0.0955ms)
✔ scenario 5 — rapid double submit sends one request and one event (0.122ms)
✔ scenario 6 — gtag runtime not loaded means no event (0.1204ms)
✔ fallback: with no gtag function the event uses the documented object form (0.1148ms)
✔ fallback: with neither gtag nor dataLayer nothing claims to be sent (0.1383ms)
✔ F-10: source_page is enumerated against the public route allow-list (0.1526ms)
✔ payload carries no personal data from the submitted form (0.1886ms)
✔ service categories are a closed, non-free-text set (0.0637ms)
✔ idempotency keys are unique per generation (0.3189ms)
✔ contact form wires the consent gate, honeypot and idempotency contract (2.803ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 117.0421
```

Result: **15/15 pass, 0 fail** (exit code 0).

---

## 2. Claim-by-claim verdict table

Legend: **CONFIRMED** (re-derived from source, matches) · **WRONG** (re-derived, differs; true value
given) · **UNVERIFIABLE** (claim depends on data/state not reproducible read-only).

### 2.1 GROWTH-03-GSC-CLUSTER.md

| # | Claim | Verdict |
|---|---|---|
| C1 | byQuery `cuánto cuesta desarrollar software a medida` = clicks 0 / impressions 70 / position 16.385714285714286 | **CONFIRMED** (gsc-baseline.json) |
| C2 | byPage `/blog/cuanto-cuesta-desarrollar-software-medida` = 0 / 131 / 22.251908396946565 | **CONFIRMED** |
| C3 | Handoff §2.3 publishes the same query position rounded as «16,4» (70 / 16,4 / 131) | **CONFIRMED** (GROWTH-03-HANDOFF.md:68, :74-75) |
| C4 | Long-tail positions quoted in §2: 36.84615384615385, 36.333333333333336, 23.5, 29, 31, 42 | **CONFIRMED** (each present in byQuery) |
| C5 | 19 byPage rows = 13 apex + 4 `clientes.` + 2 `cms.` | **CONFIRMED** |
| C6 | Apex group = 231 impressions / 2 clicks (sum of 13 rows) | **CONFIRMED** (33+18+131+8+2+1+14+1+4+11+2+4+2 = 231; clicks 2) |
| C7 | `clientes.` = 9 impressions / 1 click (4 rows); `cms.` = 11 / 0 (2 rows) | **CONFIRMED** |
| C8 | Legacy noise = 20 impressions (9+11), 1 click; all 19 byPage rows sum 251 / 3 | **CONFIRMED** |
| C9 | totals.d28 = 216 impressions / 3 clicks; d7=51, d90=702, d480=34810 | **CONFIRMED** |
| C10 | byQuery = 32 rows, 169 impressions, 2 clicks | **CONFIRMED** (independently summed) |
| C11 | 15 non-brand, impressions>0, clicks=0 queries; table values/positions all match | **CONFIRMED** (all 15 values match JSON) |
| C12 | Exactly 3 queries in the 11–20 band | **CONFIRMED** |
| C13 | 17 excluded = 7 brand + 10 noise; 15+7+10 = 32 (exhaustive) | **CONFIRMED** |
| C14 | `tecnoria` is the only byQuery row with clicks (2) | **CONFIRMED** |
| C15 | §5 canonical destinations exist in byPage or sitemap; no URL invented | **CONFIRMED** (both URLs in byPage and `apps/web/src/sitemap.xml`) |
| C16 | Row-sums are explicitly not presented as property totals (231/20/251/169 are arithmetic sums for ordering) | **CONFIRMED** (method warning present and correct) |
| C17 | §4.2a quotes handoff brand list incl. `tecnologia` | **WRONG** (handoff and data say `tecnografia`; the excluded table itself correctly lists `tecnografia`) |

### 2.2 GROWTH-03-PERF-BASELINE.md

| # | Claim | Verdict |
|---|---|---|
| P1 | Budget = `anyComponentStyle` `maximumWarning: "6kb"` = 6000 bytes, production config only (`angular.json:42,54-65,60-64,62`) | **CONFIRMED** |
| P2 | "6.65 kB / 646 bytes" originates in quoted build log (`CONSENT-IMPLEMENTATION.md:296-301`, `:299`) | **CONFIRMED** (verbatim quote matches) |
| P3 | Raw source `home-page.component.css` = 8501 bytes / 444 lines | **CONFIRMED** (measured: 8501 bytes, 444 lines) |
| P4 | Optimised component stylesheet in `chunk-4ILD5YFW.js` = 6646 bytes; 6646−6000 = 646 | **CONFIRMED** (independently extracted the `var D=\`…\`` literal = 6646 bytes; tail matches source) |
| P5 | Compiled tail matches source tail rule-for-rule (`home-page.component.css:424-444`) | **CONFIRMED** |
| P6 | `styles.css` = 80055 bytes; built `styles-OHMOCOD6.css` = 72687 bytes | **CONFIRMED** (measured 80055 / 72687) |
| P7 | Hero renders exactly 3 `hero-mesh-orb` + 1 particle canvas (`home-page.component.ts:55-57,:59`) | **CONFIRMED** |
| P8 | Orb CSS base + `will-change: transform` (`styles.css:2822-2827`), mesh-drift 16/20/24s (`:2828-2836`), geometry (`:2216-2238`) | **CONFIRMED** |
| P9 | Canvas gated on `prefers-reduced-motion` (single frame, no rAF loop, count capped) | **CONFIRMED** (`particle-canvas.component.ts:61-62,67-70,103-105`) |
| P10 | Canvas NOT consent-gated; only gate is `isPlatformBrowser`; import block has no consent dep | **CONFIRMED** |
| P11 | Canvas ≈30 fps cap (33 ms floor) and 48×47/2 = 1128 pair tests/frame | **CONFIRMED** (`:44,:119,:147-164`) |
| P12 | Hero has no `<img>` and no `url(...)` background; first `<img>` at `:146` with `loading="lazy"` | **CONFIRMED** |
| P13 | LCP candidate identity = hero `<h1>` (source-derived); **timestamp UNMEASURED** | **CONFIRMED** (element identity verified; the doc correctly labels timestamp UNMEASURED) |
| P14 | GA4 loader defined at `index.html:86-99`, never invoked there; only invoked from `consent.service.ts:134` behind `isAnalyticsGranted` | **CONFIRMED** |
| P15 | Consent Mode v2 default = all denied (`index.html:74-80`); GA_ID duplicated at `consent.service.ts:37` | **CONFIRMED** |
| P16 | Talkaris widget loads unconditionally (not consent-gated), deferred to idle; disclosed-not-conditioned | **CONFIRMED** |
| P17 | No LCP/TBT/Lighthouse number produced by this milestone; §6.2 numbers are PRIOR with provenance | **CONFIRMED** (no fabricated measurement) |
| P18 | §6.2 prior Lighthouse numbers match `PERFORMANCE-BENCHMARKS.md:33-56` verbatim | **CONFIRMED** |
| P19 | `PERFORMANCE-BENCHMARKS.md:80` "GA4 loads unconditionally" is stale | **CONFIRMED** (flagged correctly) |

### 2.3 GROWTH-03-INTERNAL-LINKS.md

| # | Claim | Verdict |
|---|---|---|
| I1 | Route manifest line numbers (§1) match `seo-route-manifest.ts` | **CONFIRMED** (all 8 lines) |
| I2 | `serviceArticleLinks` includes cost article under software/saas/consulting only (L495/L516/L522) | **CONFIRMED** |
| I3 | `solutionNeeds` covers software (L458), chatbots (L470), saas (L482) only | **CONFIRMED** |
| I4 | Five `crossLinks` blocks at L653/793/939/1079/1219; none for consulting | **CONFIRMED** |
| I5 | `relatedCaseSlugs` declared for all six services (L667/807/953/1093/1233/1358) | **CONFIRMED** |
| I6 | `plataformas-saas` receives zero crossLink inbounds | **CONFIRMED** |
| I7 | "Explorar landing" literal at `service-detail-page.component.ts:133`, label at `:130` | **CONFIRMED** |
| I8 | Cost article block `site-content.ts:1428-1498`, slug L1430, `ctaLink: /contacto` L1437 | **CONFIRMED** |
| I9 | Cost article outbound = exactly one (`/contacto`); zero service outlinks | **CONFIRMED** |
| I10 | CrossLink-in arrow set (software-medida←saas; automation←software+chatbots; chatbots←automation+IA; IA←automation+chatbots; saas←none; consulting←software+IA+saas) | **CONFIRMED** (counts and sources correct) |
| I11 | IA crossLink-in line numbers "automation L942, chatbots L1088" | **WRONG** (correct: automation→IA is L802, chatbots→IA is L942; L1088 is IA→consulting) |
| I12 | Automation row "Case 1 (L1936)" | **WRONG** (L1936 is an *article* — slug `crm-erp-o-software-propio…`; automation is Case 0 / Art 4) |
| I13 | §7 combined CTA tally automation 4 / saas 3 / consulting 3 / chatbots 2 / IA 2 / software 1 | **CONFIRMED** (re-derived from all `ctaLink` lines) |
| I14 | Home featured insight renders at `home-page.component.ts:240` via `sc.ctaLink`, "acceptable" (descriptive) anchor | **WRONG** (line 240 is a showcase CTA; featured insights render at `:409/:415` with generic anchor "Leer artículo") |
| I15 | "Five of six" cost-article inbounds are generic | **WRONG** (all six are generic: "Leer artículo" ×3 at home:415, services:193, blog:304 + "Leer insight" ×3) |
| I16 | Sitemap cited as `apps/web/sitemap.xml` | **WRONG** (path does not exist; correct is `apps/web/src/sitemap.xml`; line numbers are correct) |

---

## 3. Findings

| # | Severity | Location | Problem | Required fix |
|---|---|---|---|---|
| F1 | **medium** | `GROWTH-03-INTERNAL-LINKS.md:122,139-141` (and §5:167, §6 fix #3) | Home featured-insight inbound is mis-cited as `home-page.component.ts:240` (`sc.ctaLink`, a showcase CTA) and classified as a descriptive/"acceptable" anchor. The cost article's home inbound actually renders at `home-page.component.ts:409/:415` with the generic anchor "Leer artículo". | Re-cite the render site (`:409/:415`) and reclassify the anchor as generic. Consequence: "5 of 6 generic" is wrong (it is 6 of 6), and §6 fix #3 ("remaining 2 generic inbounds") must also cover `home-page.component.ts:415`. |
| F2 | **low** | `GROWTH-03-INTERNAL-LINKS.md:70` (§2 automation row) | Automation row lists "Case 1 (L1936)"; `site-content.ts:1936` is inside the `articles` array (slug `crm-erp-o-software-propio…`), so it is an article CTA, not a case-study CTA. | Correct to Case 0 / Art 4 (L1507, L1936, L1994, L2168). The §7 combined tally (automation 4) is unaffected. |
| F3 | **low** | `GROWTH-03-INTERNAL-LINKS.md:72` (§2 IA row) | IA crossLink-in annotated "automation L942, chatbots L1088". `L942` is chatbots→IA; `L1088` is IA→consulting. | Correct to "automation L802, chatbots L942". Count (2) and source services are correct. |
| F4 | **low** | `GROWTH-03-INTERNAL-LINKS.md:33` (§0) | Sitemap cited as `apps/web/sitemap.xml` (path absent). | Cite `apps/web/src/sitemap.xml`. The line numbers 20/26/32/38/44/50/98 are correct. |
| F5 | **low** | `GROWTH-03-GSC-CLUSTER.md:154` (§4.2a) | Handoff §2.3 brand list quoted with `tecnologia`; the handoff (and the JSON) say `tecnografia`. | Correct the prose quote to `tecnografia`. The excluded table itself is already correct. |

**No blocker findings.** In particular:
- No audited document claims a measured LCP/TBT/Lighthouse number of its own (PERF-BASELINE quotes
  PRIOR Lighthouse figures with explicit provenance and explicitly disclaims measurement).
- No audited document invents a URL or a search volume.
- Row-sums vs property totals are correctly distinguished in GSC-CLUSTER (§2.4/§6.2).

---

## 4. Consent gate integrity (method step 6)

Re-inspected directly. **The consent gate has NOT been weakened:**

- `apps/web/src/index.html:74-80` ships Consent Mode v2 with `ad_storage`, `ad_user_data`,
  `ad_personalization`, `analytics_storage` all `'denied'` and `wait_for_update: 500`.
- The GA4 loader (`window.__tecnoriaLoadAnalytics`, `index.html:86-99`) is defined but **never invoked
  by index.html**; the only invocation is `consent.service.ts:134`, guarded by
  `suppressed`/`isPlatformBrowser` (`:122-124`) and `!isAnalyticsGranted()` (`:125-127`).
- `analytics.service.ts:35-44` double-gates event dispatch on consent + loaded runtime.
- Both regression suites pass (22/22 and 15/15), confirming GROWTH-02 behaviour is preserved.

---

## 5. Final verdict

VERDICT: PASS WITH FINDINGS

*The three documents are accurate on every load-bearing numeric claim (GSC figures re-derived from
`gsc-baseline.json`; CSS budget byte counts re-measured to the byte; consent gate verified intact and
regression suites green). Four low-severity citation/classification errors and one medium-severity
anchor-classification error exist in GROWTH-03-INTERNAL-LINKS.md (plus one low prose typo in
GROWTH-03-GSC-CLUSTER.md). None invalidates a core conclusion or blocks downstream work; the medium
finding strengthens, rather than undermines, the internal-links document's own "generic anchors"
thesis.*
