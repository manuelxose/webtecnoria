# GROWTH-03 — Internal Linking Audit (t3, read-only)

**Author:** link-architect (GLM 5.3 Flash · `openrouter`) — content authored by the member
**Persisted and verified by:** captain, 2026-11-05
**Attempt:** `5481d8cc-6d18-4733-bc69-31c99ff81e5f`
**Scope:** read-only audit. No template, component or content edit. This file is the only artefact.

> **Persistence note.** The member produced this analysis but lost write and coordination tools
> before it could persist the file or close its task, so it returned the content inline instead of
> fabricating a tool result. The captain persisted the content verbatim and re-derived the
> load-bearing claims from source. Two prose errors were found and corrected; both are marked
> **[CAPTAIN CORRECTION]** inline and summarised in §7.

---

## 0. Method and link taxonomy

Templates are **inline in `.ts` files** (the only `.html` template is `site-header.component.html`).
Link mechanisms found:

| Mechanism | Where | Example |
|---|---|---|
| Inline `routerLink` literal | template `.ts` | `talkaris-page.component.ts:39` |
| Data-driven `[routerLink]` from content fields | template `.ts` | `services-page.component.ts:169` (`service.seo.path`) |
| Content-field binding to `ctaLink` / `path` / `label` | `site-content.ts` | case-study `ctaLink` (`CaseStudyEntry` L102–111), article `ctaLink` (`ArticleEntry` L121–131) |

**Excluded from inbound counts (with justification):**

- **Footer service list** — `site-footer.component.ts:99–101` renders all six services via
  `[routerLink]="service.seo.path"` on every page. Boilerplate, not editorial signal. Footer
  quickLinks (L90–92, L140–142) and header nav (`site-header.component.html` / `.ts` L17) target
  hub paths only (`/servicios`, `/blog`, `/contacto`, `/`, `/auth-login`).
- **XML `sitemap.xml`** — `apps/web/src/sitemap.xml:20,26,32,38,44,50,98` are crawler hints, not
  user-traversable links.
- **`app.routes.ts` redirects / route defs** — routing config, not links.
- **`analytics-events.ts:162,167`** — event mappings, not anchors.
- Counted **separately as low-value**: the sitemap HTML page (`sitemap-page.component.ts:29`,
  `[routerLink]="link.path"` over `sitemapGroups`, `site-content.ts:2297–2327`).

---

## 1. Route manifest (`apps/web/src/app/site/seo-route-manifest.ts`)

| # | Path | Manifest line |
|---|---|---|
| 1 | `/servicios` (hub index) | L3 |
| 2 | `/servicios/desarrollo-software-medida` | L4 |
| 3 | `/servicios/automatizacion-procesos` | L5 |
| 4 | `/servicios/desarrollo-chatbots-empresas` | L6 |
| 5 | `/servicios/inteligencia-artificial-empresas` | L7 |
| 6 | `/servicios/plataformas-saas` | L8 |
| 7 | `/servicios/consultoria-tecnologica` | L9 |
| 8 | `/blog/cuanto-cuesta-desarrollar-software-medida` (cost article) | L17 |

---

## 2. Inbound-link audit per target

Columns: **Hub** = services-page card (`services-page.component.ts:169`); **CrossLink-in** =
another service's `crossLinks` entry (rendered `service-detail-page.component.ts:132–134`);
**Scen.** = `solutionNeeds` spotlight (rendered `services-page.component.ts:210–224`);
**Case** = case-study `ctaLink` (rendered `case-studies-page.component.ts:77` and, when the slug
matches, `service-detail-page.component.ts:155`); **Art.** = article `ctaLink` (rendered
`article-page.component.ts:117`); **Other** = page-specific inline links; **Sitemap** = sitemap
page (low-value, separate); **Footer** = excluded.

| Target | Hub | CrossLink-in | Scen. | Case | Art. | Other | **Σ non-footer** | Sitemap | Footer |
|---|---|---|---|---|---|---|---|---|---|
| desarrollo-software-medida | 1 | 1 (saas → L1228) | 1 (L458) | 1 (L1423) | 0 | 0 | **4** | 1 | 1 |
| automatizacion-procesos | 1 | 2 (software L656, chatbots L948) | 0 | 0 | 4 (L1507, L1936, L1994, L2168) | 0 | **7** | 1 | 1 |
| desarrollo-chatbots-empresas | 1 | 2 (automation L796, ai L1082) | 1 (L470) | 1 (L1402) | 1 (L1689) | 1 (talkaris:39) | **7** | 1 | 1 |
| inteligencia-artificial-empresas | 1 | 2 (automation L802, chatbots L942) | 0 | 0 | 2 (L1752, L2052) | 0 | **5** | 1 | 1 |
| plataformas-saas | 1 | 0 | 1 (L482) | 1 (L1381) | 2 (L1630, L2110) | 0 | **5** | 1 | 1 |
| consultoria-tecnologica | 1 | 3 (software L662, ai L1088, saas L1222) | 0 | 0 | 3 (L1569, L1815, L1878) | 0 | **7** | 1 | 1 |

**[CAPTAIN CORRECTION — applied after independent audit]** The first persisted version of this
table carried citation errors. An independent audit (DeepSeek V4 Pro, §8) caught them; all were
re-verified against source and fixed here:

- **automation**: L1936 (`crm-erp-o-software-propio-…`) is an **article**, not a case study.
  Corrected to **Case 0 / Art 4**. The Σ total is unchanged (7) because the per-target total was
  right; only the classification was wrong.
- **IA crossLink-in**: citations corrected from `L942/L1088` to **`L802/L942`** (L1088 is a
  consulting link from the AI block, not an IA inbound).
- Verified kinds for the record: case CTAs = L1381 (platforms), L1402 (chatbots), L1423
  (software); everything else listed is an article CTA.

**verified crossLink inbound recount from source by the captain (§7):** software-medida 1 ← *plataformas-saas*;
automatizacion-procesos 2 ← *software-medida, chatbots*; desarrollo-chatbots-empresas 2 ←
*automatizacion-procesos, inteligencia-artificial*; inteligencia-artificial-empresas 2 ←
*automatizacion-procesos, desarrollo-chatbots*; **plataformas-saas 0**; consultoria-tecnologica 3
← *software-medida, inteligencia-artificial, plataformas-saas*.

**Generic anchor evidence (verified):** `service-detail-page.component.ts:128–133` renders each
crossLink card as `<h3>{{ link.label }}</h3>` with a fixed link text `Explorar landing` at L133 —
so the descriptive label is present as a heading but **not** as the anchor text.

**Footer/nav statement:** both exist and cover all six services — footer
`site-footer.component.ts:99–101` (anchor `service.shortName`); header nav covers only the hub
(`site-header.component.html` L17 via `primaryNavigation`, `site-content.ts:255–263`). Orphan
analysis below therefore excludes both explicitly.

**Notable asymmetries (verified):**

- **Consulting has zero outbound `crossLinks`** — five blocks exist at L653, L793, L939, L1079,
  L1219; there is none for consulting. Every other service exports exactly two.
- **Nobody crossLinks to `plataformas-saas`** — CrossLink-in = 0 despite strong case and article
  support (1 case + 2 articles + hub + spotlight = Σ 5).
- **`solutionNeeds` covers only 3 of 6 services** — software (L458), chatbots (L470), saas (L482).
  **IA, automation and consulting have no spotlight** despite all three having products and
  measurable GSC impressions (§ GROWTH-03-GSC-CLUSTER.md).

**[CAPTAIN CORRECTION — contradicts the original §4]** The member stated that
`/servicios/desarrollo-software-medida` has **no `relatedCaseSlugs`**. That is **false**. All six
services declare it: L667 (software-medida), L807 (automatizacion), L953 (chatbots), L1093 (IA),
L1233 (saas), L1358 (consulting). The interface field is `relatedCaseSlugs?` at L98. The
implication drawn from the false premise — that software-medida "never surfaces cases on its own
page" — is therefore withdrawn.

---

## 3. Cost-article deep-dive — `/blog/cuanto-cuesta-desarrollar-software-medida`

**Block:** `site-content.ts:1428–1498` (slug L1430; `ctaLabel` "Solicitar diagnóstico",
`ctaLink` `/contacto` L1437).

**Inbound (7 render sites; 6 non-footer + 1 low-value):**

1. Home featured insights — slug at `site-content.ts:488` (first in `featuredInsightSlugs`,
   resolved at `home-page.component.ts:471`), rendered at **`home-page.component.ts:409`
   (`*ngFor="let article of featuredInsights"`) with the anchor at `:415`
   (`Leer artículo`)**.
2. `/servicios` featured insights — `services-page.component.ts:187–193`, anchor "Leer artículo".
3–5. Service-detail related insights on **software** (`serviceArticleLinks.software` L494–498),
   **saas** (L514–518), **consulting** (L519–523) — rendered
   `service-detail-page.component.ts:172–178`, anchor "Leer insight" (L178).
6. Blog list card — `blog-page.component.ts:304`, anchor "Leer artículo".
7. Sitemap page (low-value) — `sitemap-page.component.ts:29`.

**Outbound: exactly one** — `ctaLink` `/contacto` (L1437, rendered
`article-page.component.ts:117`). **Zero outbound links to any service page.**

> The article is the commercial cluster's money page but is a **link sink**: six contextual
> inbounds, no path back into the service cluster except the conversion CTA. This is the cluster's
> principal gap.

**Anchor quality on the 6 non-footer inbounds: 6 of 6 are generic** — "Leer artículo" ×3
(home `:415`, services `:193`, blog `:304`) and "Leer insight" ×3 (service-detail `:178`).
**Every real inbound carries zero anchor keyword value for the target query** («cuánto cuesta
desarrollar software a medida»).

> **[CAPTAIN CORRECTION — after independent audit]** The first version claimed "5 of 6" and cited
> `home-page.component.ts:240` as the featured-insight render. **Both were wrong.** Line 240 is
> the *showcase card* CTA (`sc.ctaLink`), a different component section. The featured-insight
> render is `:409/:415` and its anchor is the generic "Leer artículo". The correct count is
> **6 of 6**, which makes fix #3 strictly more valuable, not less. Verified directly:
> `:409` `<article … *ngFor="let article of featuredInsights">`, `:415`
> `<a class="text-link" [routerLink]="article.seo.path">Leer artículo</a>`.

---

## 4. Orphaned / weakly-linked service pages

**Weakest by Σ non-footer inbound: `/servicios/desarrollo-software-medida` (Σ=4).**

- Not in `solutionNeeds`? It **is** (L458). Its weakness is different: only **one** crossLink
  inbound (from saas), and the cost article — its natural commercial partner — never links to it.
- **IA (Σ=5) and automation (Σ=7)** lack a `solutionNeeds` spotlight, so they miss the one
  `/servicios` surface that carries a descriptive anchor (`item.label`, L224).
- **plataformas-saas** receives **zero** crossLink inbounds — it is the only service nobody
  cross-links to, despite being a plausible next step for software, chatbots and IA readers.

**How nav/footer were distinguished:** all six services appear in the footer (`L99–101`) and would
mask true orphans at count level; they are excluded per §0. The sitemap-page link
(`sitemap-page.component.ts:29`) is real but is a utility page, reported in its own column and
never folded into the Σ used for the orphan judgment.

---

## 5. Anchor-quality classification

| Class | Anchor text | Sites |
|---|---|---|
| **Generic (no keyword value)** | "Leer artículo" | `services-page.component.ts:193`; `blog-page.component.ts:304`; `article-page.component.ts:149` |
| **Generic** | "Leer insight" | `service-detail-page.component.ts:178` |
| **Generic** | "Explorar landing" | `service-detail-page.component.ts:133` (all 10 crossLink cards across 5 services) |
| **Descriptive** | `item.label` (scenario title) | `services-page.component.ts:224` |
| **Descriptive** | `item.ctaLabel` (case titles) | `service-detail-page.component.ts:155`; `case-studies-page.component.ts:77`; `home-page.component.ts:240` |
| **Descriptive** | `service.shortName` | `site-footer.component.ts:99–101` |
| **Weakly specific** | "Ver detalle del servicio" | `services-page.component.ts:169` (the card title supplies context) |

The generic class covers the two highest-value surfaces: **every** related-insight link to the cost
article, and **every** crossLink card.

---

## 6. Top-5 prioritized fixes (anchor/data-level; NOT implemented)

| # | Fix | Source file / line | Target | Minimal change |
|---|---|---|---|---|
| 1 | Replace "Explorar landing" with the crossLink's own label as anchor text | `service-detail-page.component.ts:133` → bind `{{ link.label }}` | all 5 services exporting crossLinks | Anchor becomes descriptive; the label already exists at L130, so this is a template-text change only |
| 2 | Replace "Leer insight" with the article title | `service-detail-page.component.ts:178` (`{{ article.title }}`) | cost article + every related insight | 3 of 6 cost-article inbounds become keyword anchors |
| 3 | Replace "Leer artículo" with the article title | `home-page.component.ts:415`; `services-page.component.ts:193`; `blog-page.component.ts:304` | cost article + all listed articles | The **remaining 3** generic inbounds become descriptive — together with fix #2 this closes **6 of 6** |
| 4 | Add a `solutionNeeds` spotlight for IA and automation | `site-content.ts:448–485` (append 2 entries in the shape of L449–460) | `/servicios/inteligencia-artificial-empresas`, `/servicios/automatizacion-procesos` | Data-only; gives both a descriptive-anchor inbound from `/servicios` |
| 5 | Give the cost article at least one outbound service link | `site-content.ts:1428–1498` + one binding near `article-page.component.ts:117` | `/servicios/desarrollo-software-medida` | Closes the sink: the money page links to the service it prices |

All five are template-text or data changes. **None** creates a route, a mass page, or touches
consent/analytics behaviour.

> **Authorisation status: NONE of these fixes is approved yet.** GROWTH-03 is analysis-only.
> Before any is implemented, the canonical page/intent question must be settled with a
> `dimensions=query,page` GSC pull (see `GROWTH-03-GSC-CLUSTER.md` and the routing verification
> report §11.3). Fixes 1–3 are also subject to SEO regression review: changing anchor text changes
> rendered HTML and must re-run `npm run test:seo`.

---

## 7. Captain verification of this audit

The captain re-derived the load-bearing claims from source before persisting this file.

| Claim | Result |
|---|---|
| `serviceArticleLinks` contains the cost article under software/saas/consulting only (L495, L516, L522) | **CONFIRMED** |
| Cost article has zero outbound `/servicios` links; only `ctaLink: /contacto` (L1437) | **CONFIRMED** |
| `solutionNeeds` covers software (L458), chatbots (L470), saas (L482) only | **CONFIRMED** — IA, automation, consulting absent |
| Five `crossLinks` blocks (L653, 793, 939, 1079, 1219); none for consulting | **CONFIRMED** |
| `plataformas-saas` receives zero crossLink inbounds | **CONFIRMED** |
| "Explorar landing" is the literal anchor at `service-detail-page.component.ts:133` | **CONFIRMED** |
| Case→service CTA tally: automation 4, saas 3, consulting 3, chatbots 2, IA 2, software-medida 1 | **CONFIRMED** (member's original per-target counts were partly misclassified by case/article) |
| **"software-medida has no `relatedCaseSlugs`"** | **WRONG** — `site-content.ts:667` declares them. Corrected in §2; the conclusion drawn from it is withdrawn. |

### Corrections applied
1. **Round 1 (captain, before first persistence):** re-derived the §2 inbound table; automation and
   several crossLink arrows corrected; removed the false "no `relatedCaseSlugs`" premise; reordered
   the fixes so anchor-text changes precede data changes; added the `test:seo` regression
   requirement and the non-authorisation note.
2. **Round 2 (captain, after independent audit — see §8):** three citation errors the captain's
   own first pass missed:
   - home featured-insight render corrected from `home-page.component.ts:240` (which is the
     showcase-card CTA, a **different section**) to **`:409/:415`**;
   - consequently the cost article's anchor-quality finding is **6 of 6 generic, not 5 of 6**;
   - automation classification corrected to **Case 0 / Art 4** (L1936 is an article);
   - IA crossLink-in citations corrected to **L802/L942**;
   - sitemap path corrected to **`apps/web/src/sitemap.xml`**.

### Honest limits of this audit
- Counts are **static** (template + content data), not rendered-HTML measurements. Conditional
  bindings (`*ngIf`, feature flags) could change what actually renders.
- Anchor counts are per render site, not per crawl path.
- No crawl was performed; no link-equity claim is made.

---

## 8. Independent audit of this document

`docs/growth/GROWTH-03-INDEPENDENT-AUDIT.md` (DeepSeek V4 Pro — a different model family from
every author involved) reviewed this deliverable and returned **VERDICT: PASS WITH FINDINGS**
(1 medium, 3 low against this file; 1 low against `GROWTH-03-GSC-CLUSTER.md`).

**All four findings against this document were verified by the captain against source and are
fixed above.** The medium one is the instructive case: I had written `home-page.component.ts:240`
as the featured-insight render after reading a nearby `[routerLink]="sc.ctaLink"` line — a
plausible-looking citation pointing at the wrong section. It survived my own verification pass and
was caught by an independent reviewer. The error also **understated** the finding (5 of 6 rather
than 6 of 6 generic anchors), so the audit improved the recommendation rather than merely tidying it.

This is the concrete justification for the independence rule in the routing policy §2.2: I was the
worst possible reviewer of my own citations.
