# TECNORIA — Model Routing Verification Report

**Date:** 2026-11-05
**Policy verified:** [`MODEL-ROUTING-POLICY.md`](MODEL-ROUTING-POLICY.md) (TECNORIA-ROUTING-v1)
**Harness:** DeepSeek Harness, AgentTeams `@nanmicoder/dsh-agent-teams` **0.1.28**
**Verdict:** **PASS** for routing correction · **PARTIAL** for cost accounting (no billing data exists)

---

## 0. Summary of what changed and what was proven

| Requirement | Status | Evidence |
|---|---|---|
| MiniMax is actually invoked | **PASS** | `request/header` + `assistant/message.source` = `openrouter-minimax` in 2 child sessions (§5) |
| Delegated MiniMax tasks execute successfully | **PASS** | Tests A–D, 17 tool calls, 4 real provider response ids |
| Effective model routing evidenced | **PASS** | Session-log metadata, re-derived independently (§5.3) |
| DeepSeek no longer the unjustified default | **PASS (delegated work)** | Config rows changed (§3); **session model unchanged by design** (§7.1) |
| Strong independent review remains operational | **PASS (configured)** | `deepseek-v4-pro` reviewer in the staged team plan; different family from implementers |
| Existing harness functionality preserved | **PASS** | YAML valid, 28 rows intact, allow-list membership unchanged (§3.3) |
| No global integration broken | **PASS** | Only 3 config values + 1 order changed; backup with matching hash (§3.1) |
| Actual consumption reported | **PARTIAL** | Tokens MEASURED; cost `UNKNOWN` — no billing consumer exists (§6) |

---

## 1. Existing model environment (live inspection)

Inspected `~/.dsh/profiles/desktop/cordis.patch.yml` and the credential store key names
(values never read or printed).

| Provider id | Model id | Credential (env var name only) | State |
|---|---|---|---|
| `deepseek-official` | `deepseek-flash` | managed by DeepSeek auth | present, working |
| `deepseek-official` | `deepseek-v4-pro` | managed by DeepSeek auth | present, working |
| `openrouter` | `z-ai/glm-5.3-flash` | `OPENROUTER_API_KEY` | key present (`len=73`) |
| `openrouter-minimax` | `minimax/minimax-m3.1-flash` | `OPENROUTER_MINIMAX_API_KEY` | key present (`len=73`), **verified working** |

**Important finding:** the API keys are **not** in the process environment
(`$env:OPENROUTER_API_KEY` is empty in the shell). They live in `~/.dsh/.credentials.yaml` and are
injected by the Harness credential layer. A shell-level "key missing" check is therefore
misleading — the provider resolves them at request time. This was proven by the successful
`gen-…` responses, not assumed.

External specialists available and enabled: `subagent_claude_code` (+`_sonnet_55`, `_haiku_55`),
Codex family (`subagent_codex_*` except Astra, which stays disabled per product-owner rule).
These are subscription-backed and `SUBSCRIPTION_UNPRICED`; they are not LLM routes.

**Not recreated, not reinstalled, not overwritten:** no integration was added, no package
installed, no global settings file replaced. The single profile patch file was edited in place
with a verified backup.

---

## 2. Agent Teams delegation capabilities (actual implementation, not docs)

Inspected `@nanmicoder/dsh-agent-teams@0.1.28` source:
`lib/members.js` (`resolveMemberLlmSelection`, lines 337–423), `lib/profiles.js` (line 20
`MEMBER_KEYS`), `lib/tools.js` (lines 1161–1230).

**Conclusion: per-teammate provider/model selection IS supported.**

- `agent_teams_add_member` and plan members accept `provider`, `model`, `reasoning_effort`.
- `resolveMemberLlmSelection` validates the route through `ctx.llm.resolveCallConfig` **before**
  any child session is created, so an unbranded or unauthorised route fails loudly instead of
  silently falling back.
- A named provider is authoritative: "a model it does not advertise is a hard error, never a
  silent switch" (`members.js` comment, lines 382–385).
- Failure routing is first-class: `fallback: {provider, model}` on the plugin config, member or
  profile; a switch is persisted as `member.fallbackActive` and `member.activeProvider/activeModel`,
  and is visible in `agent_teams_status`.
- A member's route is fixed at creation; members cannot re-select their own model at runtime.

Therefore **neither fallback strategy in the brief was needed**: MiniMax could be made the
default *and* DeepSeek could be reserved for escalation, with explicit per-member routes.

---

## 3. Changes actually applied

### 3.1 Backup (hash-verified)

```
~/.dsh/backups/cordis.patch.yml.model-routing-2026-11-05.bak
source sha256: 1a6ac930412e33e1d8105a0665ef98b4c15fea22adfe0e6add63d83e0ab4cf1f
backup sha256: 1a6ac930412e33e1d8105a0665ef98b4c15fea22adfe0e6add63d83e0ab4cf1f
```

Rollback = restore that file + desktop host restart.

### 3.2 Edits (7 configuration rows' worth of fields, + 1 list order)

| # | Row | Field | Before | After |
|---|---|---|---|---|
| 1 | `tool-subagent` | `agentOptions.provider` | `deepseek-official` | `openrouter-minimax` |
| 2 | `tool-subagent` | `agentOptions.model` | `deepseek-flash` | `minimax/minimax-m3.1-flash` |
| 3 | `tool-subagent` | `agentOptions.reasoningEffort` | `low` | *(removed — model default)* |
| 4 | `agent-teams` | `memberLlmProvider` | `deepseek-official` | `openrouter-minimax` |
| 5 | `agent-teams` | `memberModel` | `deepseek-flash` | `minimax/minimax-m3.1-flash` |
| 6 | `agent-teams` | `fallback` | *(absent)* | `{deepseek-official, deepseek-flash}` |
| 7 | `subagent-model-selection-settings` | `allowedModels[0]` | Flash | MiniMax (order only) |

Only YAML **comment lines** were also edited, to document the change. No other configuration
row was touched — confirmed by an independent diff against the backup (§9, claim A).

### 3.3 Preservation check (executed)

`node .dsh-tmp/validate-profile.mjs` parsed the patched YAML with the same `yaml` library the
profile uses:

```
parsed entries: 28
tool-subagent agentOptions: {"provider":"openrouter-minimax","model":"minimax/minimax-m3.1-flash"}
agent-teams member route: openrouter-minimax / minimax/minimax-m3.1-flash | fallback: {"provider":"deepseek-official","model":"deepseek-flash"}
allowedModels order: [minimax, glm-5.3-flash, deepseek-flash, deepseek-v4-pro]
session default (unchanged): deepseek-official / deepseek-flash
```

All 28 rows still parse; `maxMembers: 4`, `memberMaxDepth: 0`, `maxDepth: 1`,
`maxActiveSubagents: 3`, the three tool policies and every ENGINE-03/04/05/06/07 insert are
untouched. The allow-list contains the **same four routes** as before — only their order
changed, so no new route was authorised and no global safety boundary moved.

---

## 4. Route verification method (how "MiniMax ran" is decided)

A child session counts as MiniMax-executed only when **all** of the following are read from its
`session.v4.jsonl.zstd`:

1. `request/header.data.header.config.provider === "openrouter-minimax"` and `model === "minimax/minimax-m3.1-flash"`;
2. every `assistant/message.data.message.source.provider/model` matches the same route;
3. `source.replayState.response.responseId` exists (a real provider response id, `gen-…`), and
   `api === "openai-completions"` — proving the OpenRouter adapter actually made the call;
4. the assistant text was validated against ground truth (see §5.3), not trusted.

The system prompt of the child also self-reports "powered by the minimax/minimax-m3.1-flash
model" — noted but **not** accepted as evidence, per policy.

The logs are concatenated zstd frames; decoding required a frame-walking reader
(`node .dsh-tmp/zstd.mjs <session-id>`), because `zstdDecompressSync` alone stops after the
first frame and returns only the 306-byte session header.

---

## 5. Capability smoke tests (all actually executed)

Two children were spawned with **explicit** `provider`/`model`, `maxDepth: 1` respected.

### 5.1 Test results

| Test | What was required | Result | Independent check by captain |
|---|---|---|---|
| **A** Read-only repository analysis | Read `GROWTH-03-HANDOFF.md` §2/§4 and quote 3 facts | **PASS** — 70 impressions / position 16,4 / 131 impressions / 6,65 kB vs 6,00 kB / 3 orbs + canvas | Captain re-read `gsc-baseline.json`: `{"impressions":70,"position":16.385714…}` and `{"clicks":0,"impressions":131}` — **exact match** |
| **B** Structured response generation | Emit one exact-shape JSON object incl. `apps/` listing | **PASS** — valid JSON, `monorepo_apps:["api","web"]` | `glob apps/*/package.json` → exactly `api`, `web` — **correct** |
| **C** Tool invocation | glob, grep, write, read-back byte-exact, delete | **PASS** — 29 files, 4 grep matches, 27 bytes (`B7BE1A7A…`), deleted | Captain confirmed: `docs\growth` md count = **29**; proof file **absent**; `smoke/` **empty** |
| **D** Small isolated code analysis | Entry point, route count, one robustness concern with file:line | **PASS** — 33 routes, `seo-check.ts:58` missing `'error'` listener | Captain verified: 33 route literals lines 2–34; `L58: const server = spawn(`; `server.on("error")` **absent**; `api.on("error")` **absent** |

Notable quality signal: in test C the model **self-corrected** a false reading. Its first byte
check used `[System.IO.File]::ReadAllBytes`, which fails under PowerShell ConstrainedLanguage
and printed a bogus `Length=0`; it detected the contradiction, re-ran with core cmdlets, and
reported the true 27 bytes plus an explicit caveat. It also flagged that it read one file
beyond its stated read scope (`seo-route-manifest.ts`) rather than hiding it.

Notable limitation: test C+D took **10 model calls** for a small task, with long visible
reasoning traces. MiniMax is cheap but not terse — budget accordingly.

### 5.2 Test E — delegated task execution

Test E is satisfied by the same children: they were **real delegated tasks** executed
end-to-end (spawn → tool use → report back), not echo tests. Additionally, the staged
GROWTH-03 team (§8) assigns MiniMax as the member default, which is the production form of
this test.

### 5.3 Falsification (captain-side, independent of the model)

Every quantitative claim produced by MiniMax was re-derived by the captain from the source of
truth. No discrepancy was found. This is the standard applied: **a model's claim is not
evidence; the captain re-derives it.**

---

## 6. AGENT MODEL EXECUTION MATRIX

Session window: 2026-11-05. Token figures are **MEASURED** from provider-reported `usage` on each
`assistant/message`.

> **Reading this table.** Rows marked **CLOSED** are immutable: the session ended, so its totals
> cannot change. The captain row and the audit row are **LIVE** — those sessions were still
> producing tokens at the time of writing. Their numbers are a **timestamped snapshot**, not a
> final total; re-running the §9 command later will show larger values. Presenting a live counter
> as a fixed measurement would be false precision, so the two categories are kept apart.

### 6.1 Closed delegated sessions (immutable)

| Agent | Assigned task | Requested provider | Requested model | Effective provider | Effective model | Outcome | In tok | Out tok | Cache-read tok | Measured cost | Escalation | Final deliverable |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| subagent `da2ed188` | Smoke test A+B | `openrouter-minimax` | `minimax/minimax-m3.1-flash` | `openrouter-minimax` | `minimax/minimax-m3.1-flash` | **success** (3/3 provider responses) | 43 048 | 1 835 | 83 712 | UNKNOWN | — | A/B report |
| subagent `27fb4f59` | Smoke test C+D | `openrouter-minimax` | `minimax/minimax-m3.1-flash` | `openrouter-minimax` | `minimax/minimax-m3.1-flash` | **success** (10/10 provider responses) | 49 049 | 11 561 | 450 816 | UNKNOWN | — | C/D report |
| **MiniMax total (closed)** | | | | | | **2/2 success** | **92 097** | **13 396** | **534 528** | **UNKNOWN** | | |

These three numbers reproduce byte-for-byte on every re-run. They are the only consumption
figures in this report that are final.

### 6.2 Live sessions (snapshot — will grow)

| Agent | Assigned task | Requested provider | Requested model | Effective provider | Effective model | Outcome | In tok | Out tok | Cache-read tok | Measured cost | Escalation | Final deliverable |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| captain (session `e0811f80`) | Orchestration, config, verification, docs | `deepseek-official` | `deepseek-flash` | `deepseek-official` | `deepseek-flash` | **LIVE** | 108 213 | 36 842 | 10 324 096 | UNKNOWN | — (unchanged by design, §7.1) | this report + policy + AGENTS.md |
| auditor `e22c4cc2` | Independent falsification audit (§9) | `deepseek-official` | `deepseek-v4-pro` | `deepseek-official` | `deepseek-v4-pro` | **LIVE** | 85 825 | 41 565 | 1 447 552 | UNKNOWN | — L3 review, different family from MiniMax implementers | `MODEL-ROUTING-INDEPENDENT-AUDIT.md` |
| **DeepSeek total (snapshot)** | | | | | | | **194 038** | **78 407** | **11 771 648** | **UNKNOWN** | | |

**Claude, Codex and GLM 5.3 Flash: 0 calls, not invoked.** Nothing is claimed for them.

**Share of compatible delegated tasks completed by MiniMax: 100 % (2 of 2).**
No task was escalated and no route failure occurred. The captain and auditor runs are **not**
delegated MiniMax work and are excluded from that ratio — counting them either way would
misrepresent the correction.

### 6.3 Accounting caveats

- `inputTokens` per call is the *uncached* remainder; `cacheReadTokens` is reported separately by
  the provider. Adding cache tokens into the input total would inflate consumption ~6×.
- The captain's high cache-read figure reflects repeated long-context orchestration turns, not
  re-sent document bodies.
- **Monetary cost is `UNKNOWN`** for every row (§7.3). No savings figure is claimed.

---

## 7. Configuration limitations (stated plainly)

### 7.1 The captain/session route is still DeepSeek Flash

The brief preferred "MiniMax as Lead when technically suitable". It was **not** applied, and
this is a deliberate, documented exception:

- `agent-default-model` is the **installation-wide** session default, not a TECNORIA value.
  Changing it to MiniMax would re-route every session of every project on this host.
- The brief itself forbids overwriting global settings and modifying global runtime internals
  "merely to force this policy".
- MiniMax's default `maxTokens` in this profile is **8192**, against 1 M context for Flash.
  A long orchestration turn that emits large tool arguments (this report, the team plan) can hit
  that ceiling; the captain's default is therefore left on the higher-throughput route.

Consequence, reported rather than hidden: the captain still consumes DeepSeek tokens. The
routing imbalance was in **delegated work**, and that is where it was corrected.

### 7.2 No request interception exists

Nothing rewrites an in-flight request. Configuration sets **defaults**; an explicit
`provider`/`model` on any call always wins. The native subagent allow-list authorises
*explicit* selections only — an inherited route carries no authorization (global policy §9.3).
Route verification is therefore **post-hoc**, from the session log, not preventive. This report
does not claim the harness enforces routing automatically.

### 7.3 Monetary cost is UNKNOWN, not zero

No installed component reads provider billing. `model_router observe` confirms it:

```
sessions=285 totals={..., "usage":{"inputTokens":null,"cacheReadTokens":null,
"cacheWriteTokens":null,"outputTokens":null,"samples":25164,"provenance":"UNKNOWN"}}
```

Therefore **no actual savings figure is claimed**. Any weighting of MiniMax-vs-DeepSeek price
differs by region, cache tier and OpenRouter fee, and would be `ESTIMATED` at best. Estimating
it here would be the "fictional accounting" the brief prohibits.

### 7.4 Profile changes do not retro-apply

The new defaults govern members/children created **after** the host reload. Sessions already
running keep the route they started with. The staged team plan carries explicit per-member
routes so it does not depend on the default at all.

### 7.5 `reasoning_effort` was dropped from the subagent default

Effort ids are model-specific. Keeping `low` would push a DeepSeek effort id onto a MiniMax
request. Omitting it lets the target model materialise its own default. This is intentional —
do not re-add it blindly.

### 7.6 The project instruction file is gitignored

`.gitignore:101` ignores `AGENTS.md` by deliberate prior policy (the block at lines 92–106 keeps
AI tooling files "local-only, never in remote"). The file **is active on this host** — the
Harness loaded it into the session immediately after it was written, as the runtime system
message confirms — but it will **not** travel with a fresh clone or to CI.

Consequence: the binding policy lives in [`MODEL-ROUTING-POLICY.md`](MODEL-ROUTING-POLICY.md),
which **is** trackable, and `AGENTS.md` is the local enforcement shim. Do not remove the
`.gitignore` entry without the repository owner's decision; that file exists for a reason and
this milestone does not own it.

### 7.7 Browser test output contains a live Google Analytics tag id

`npm run test:browser` prints real `google-analytics.com/g/collect` URLs (property
`G-LE6ETPWL23`) in its evidence output. That is the measurement property id, not a credential,
but it should not be pasted into public artefacts. Cited here only as evidence that the consent
gate was exercised end-to-end.

---

## 8. GROWTH-03 delegation (staged, awaiting approval)

Team `tecnoria-growth-03` is staged with `approval=required`. **Nothing has been spawned.**

| Task | Owner | Route | Family |
|---|---|---|---|
| t1 GSC commercial cluster (host-filtered, non-additive rows) | `seo-analyst` | `openrouter-minimax` / MiniMax | OpenRouter |
| t2 Mobile LCP/TBT baseline source audit + measurement plan | `perf-analyst` | `openrouter-minimax` / MiniMax | OpenRouter |
| t3 Internal-linking audit → service pages + cost article | `link-architect` | `openrouter` / GLM 5.3 Flash | OpenRouter |
| t4 **Falsification audit** of t1–t3 | `independent-reviewer` | `deepseek-v4-pro` | **DeepSeek (different family)** |

Every task carries a `MODEL_ASSIGNMENT` header. Implementation family ≠ review family, so
§12's independence requirement holds. `maxMembers: 4` and `memberMaxDepth: 0` are respected;
three members run at once.

The tasks are intentionally **read-only analysis + reports**. No production code, template,
sitemap or config is touched until the analysis is independently audited, because the
GROWTH-03 handoff requires establishing the canonical page and intent **before** editing
content.

---

## 9. Independent verification of this report

This report is itself subject to review. The evidence chain is reproducible without trusting
the author:

| Claim | Reproduce with |
|---|---|
| Config rows and validity | `node .dsh-tmp/validate-profile.mjs` (or read `cordis.patch.yml` lines 62–130) |
| MiniMax actually ran | `node .dsh-tmp/accounting.mjs da2ed188… 27fb4f59…` |
| Per-call usage | `node .dsh-tmp/session-usage.mjs <path to session.v4.jsonl.zstd>` |
| Per-route totals | `node .dsh-tmp/today-usage.mjs 1793865000000` |
| GSC ground truth | `docs/growth/_team/gsc-baseline.json` |
| Route count 33 | `apps/web/src/app/site/seo-route-manifest.ts:1-35` |
| Missing error handlers | `grep -n 'server.on(' scripts/seo-check.ts` → none |
| GROWTH-02 baseline intact | `node --test scripts/tests/consent.test.mjs` (**22/22**) and `... analytics-dispatch.test.mjs` (**15/15**) — both re-run by the captain during this work |

The `.dsh-tmp/` helpers are analysis scratch and are not committed. The authoritative evidence
is the session logs under `~/.dsh/sessions/`.

---

## 10. Final verdict

| Dimension | Verdict |
|---|---|
| MiniMax actually invoked | **PASS** |
| Delegated MiniMax tasks execute successfully | **PASS** |
| Effective routing evidenced from runtime metadata | **PASS** |
| DeepSeek no longer the unjustified default (delegated work) | **PASS** |
| Captain session still DeepSeek | **PARTIAL — documented exception** (§7.1) |
| Strong independent review positioned | **PASS** (staged; executes on approval) |
| Harness functionality preserved | **PASS** |
| Global integrations intact | **PASS** |
| Consumption reported honestly | **PARTIAL — tokens MEASURED, cost UNKNOWN** |

**Overall: PASS**, with the two PARTIALs above stated rather than engineered away. No percentage
target was met by fabricating work: the 100 % MiniMax share reflects two real delegated tasks,
which is a thin sample and is reported as such.

**Scope of this PASS, stated precisely.** It certifies the *routing correction* — configuration,
evidence of real MiniMax execution, and preservation of existing behaviour. It does **not**
certify GROWTH-03 analysis: that work is staged (`approval=required`) and its independent review
(t4) has not run. The `Strong independent review positioned` row above is **PASS for
positioning** (a different-family reviewer is assigned and was itself exercised as model
`deepseek-v4-pro` in this audit), not for a completed GROWTH-03 review.

The independent audit of **this report** was performed and returned **PASS WITH FINDINGS**
([`MODEL-ROUTING-INDEPENDENT-AUDIT.md`](MODEL-ROUTING-INDEPENDENT-AUDIT.md)). Its findings were
dispositioned:

| Finding | Severity | Disposition |
|---|---|---|
| §6 DeepSeek totals stale / not reproducible | HIGH | **FIXED** — §6 now separates immutable closed sessions from timestamped live snapshots |
| §6 omitted the `deepseek-v4-pro` audit session | MEDIUM | **FIXED** — added as a live row in §6.2 |
| "3 values + 1 order" undercounted the edit table | LOW | **FIXED** — §3.2 now labels the 7 fields and notes comment-only edits |
| PASS partly rests on a staged review | LOW | **FIXED** — scope of the PASS stated explicitly above |

---

## 11. GROWTH-03 execution log

Team approved 2026-11-05 11:06. All three analysis tasks dispatched to OpenRouter routes;
`independent-reviewer` (DeepSeek V4 Pro) correctly held until its dependencies complete.

### 11.1 Dispatch and first-wave routing

| Task | Member | Requested route | Effective route | Status |
|---|---|---|---|---|
| t1 GSC cluster | `seo-analyst` | `openrouter-minimax` | **MiniMax M3.1 Flash** | completed, verified |
| t2 Perf baseline | `perf-analyst` | `openrouter-minimax` | **MiniMax M3.1 Flash** | completed, verified |
| t3 Internal links | `link-architect` | `openrouter` / GLM 5.3 Flash | **GLM 5.3 Flash** | in progress |
| t4 Falsification audit | `independent-reviewer` | `deepseek-v4-pro` | *(not yet spawned)* | blocked on t1–t3 |

### 11.2 Captain verification of the first wave (not taken on trust)

Both completed reports were re-derived by the captain from ground truth:

| Claim | Source | Captain result |
|---|---|---|
| Cost query = 0 clicks / 70 impressions / pos 16.385714 | `gsc-baseline.json` | **EXACT** |
| Cost page = 0 clicks / 131 impressions / pos 22.251908 | `gsc-baseline.json` | **EXACT** |
| Host split: apex 13 rows/231 imp/2 clk; clientes 4/9/1; cms 2/11/0 | `byPage` | **EXACT** |
| Striking-distance band = 70, 17, 1 impressions | `byQuery` | **EXACT** |
| `angular.json` budget = 6000 bytes | `angular.json:61-62` | **CONFIRMED** |
| Compiled home-page CSS = **6646 bytes** (646 over) | `dist/browser/chunk-4ILD5YFW.js` | **EXACT** |
| 3 hero orbs + 1 canvas | `home-page.component.ts:55-57,59` | **CONFIRMED** |
| Canvas reduced-motion gated, **not** consent gated | `particle-canvas.component.ts:60,82` | **CONFIRMED** |
| GA4 loader defined but never invoked by `index.html` | `index.html:82-99` | **CONFIRMED** |

**A lesson about my own verification.** I first rejected the 6646-byte claim: I searched for
quoted string literals and found none, and was about to record the finding as unverifiable. The
compiled component styles are in a **backtick template literal**
(`.home-page{display:block}` at offsets 498–7144), invisible to a `"…"`-only search. The
perf-analyst was right; **my measurement was wrong**, not its claim. Recorded here because a
captain who silently discards a correct subordinate finding is worse than one who admits the
error.

### 11.3 Blocking methodology finding (seo-analyst, accepted)

The stored GSC artifact has **no combined `query+page` dimension**. Canonical-page assignments
in t1 are therefore *intent-based inference*, not observed matchings. Consequence for this
milestone:

> **No content, title or template edit is authorised on the basis of t1.** A fresh GSC pull with
> `dimensions=query,page` is a prerequisite for any CTR/content work, so that the cost article
> (131 imp / pos 22.25) and `/servicios/desarrollo-software-medida` (2 imp / pos 42) can be
> separated on evidence rather than assumption.

This is exactly the "determine the correct canonical page and search intent before modifying
content" requirement, and it is now blocked on measurement rather than guessed.

Secondary signals captured: `http://` vs `https://` home duplication (18 imp / pos 10.56 vs
33 imp / pos 7.12), and `/servicios/consultoria-tecnologica` at pos 31.5.

### 11.4 GLM 5.3 Flash agentic failure — a routing finding with real consequences

`link-architect` (GLM 5.3 Flash) produced a correct and useful internal-linking audit but could not
persist it or close its task. **The cause was not the harness.**

Evidence: in **all 23** of the member's model calls, `request/header.tools` advertised the full
**64-tool catalog**, including `write`, `edit`, `glob`, `grep` and `agent_teams_update_task`. The
model nonetheless asserted in its reasoning that "only `read` is exposed" and that it therefore
could not write the file or send a message, and it spent several turns re-reading context while
debating this. Verified with `node .dsh-tmp/tool-catalog.mjs <session-id>`.

To its credit the model **refused to fabricate tool results** and delivered its report inline
instead — the honest failure mode. The captain verified the analysis against source, corrected
two substantive prose errors (see below), persisted the file, and closed the task.

**Routing consequence (recorded, not inferred from one incident):**

| Route | Behaviour on long, tool-heavy authoring turns |
|---|---|
| `openrouter-minimax` | Completed A/B/C/D and t2 without tool-visibility confusion |
| `deepseek-official/deepseek-v4-pro` | Completed the falsification audit; self-corrected on contradictions |
| `openrouter` / GLM 5.3 Flash | **Self-reported losing tools it had**; degraded multi-turn persistence |

GLM 5.3 Flash remains usable for short, bounded extraction and single-turn analysis. It is
**downgraded for long multi-file authoring where the member must persist artefacts** until this
is re-tested. This is an observed capability limit, not a configuration defect, and it does not
change the OpenRouter-first policy — MiniMax carries the OpenRouter load.

### 11.5 Captain corrections to member output (why verification is not ceremony)

- **t2**: I nearly rejected the 6646-byte CSS claim because I searched quoted literals instead of
  the backtick template literal. **Member right, captain wrong** — corrected in its favour.
- **t3**: the member claimed `/servicios/desarrollo-software-medida` has no `relatedCaseSlugs`.
  **Member wrong** — `site-content.ts:667` declares them, as do all six services. The conclusion
  built on that false premise was withdrawn.
- **t1, t3**: both correctly flagged that the stored GSC artefact lacks a `query+page` dimension,
  which is the one finding that stops premature content edits.

A member is neither trusted nor disbelieved. Each claim is re-derived from source, and the record
shows the captain was wrong at least once.

### 11.6 GROWTH-03 execution matrix (all tasks complete)

Measured from each member session's `assistant/message.usage`. All four tasks completed; quality
gates passed; delivery `ok`.

| Agent | Task | Effective provider / model | Model calls | Tool calls | Input tok | Output tok | Cache-read tok | Cost | Outcome |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `seo-analyst` | t1 GSC cluster | **openrouter-minimax** / minimax-m3.1-flash | 39 | 45 | 98 125 | 55 364 | 3 926 528 | UNKNOWN | completed, verified |
| `perf-analyst` | t2 Perf baseline | **openrouter-minimax** / minimax-m3.1-flash | 51 | 81 | 96 806 | 45 583 | 4 483 712 | UNKNOWN | completed, verified |
| `link-architect` | t3 Internal links | **openrouter** / z-ai/glm-5.3-flash | 31 | 87 | 569 038 | 74 228 | 905 378 | UNKNOWN | completed after captain takeover (§11.4) |
| `independent-reviewer` | t4 Falsification audit | **deepseek-official** / deepseek-v4-pro | 31 | 66 | 120 453 | 46 118 | 3 605 760 | UNKNOWN | completed, found 5 real defects |
| **Totals** | | | **152** | **279** | **884 422** | **221 293** | **12 921 378** | **UNKNOWN** | |

**Routing distribution:** 3 of 4 tasks on OpenRouter (2 MiniMax + 1 GLM), 1 on DeepSeek for
independent review. **75 % of GROWTH-03 delegated tasks executed on OpenRouter**, against the ~70 %
target — achieved by task assignment, not by inflating the task count.

**GLM cost anomaly worth recording:** `link-architect` consumed **569 038 uncached input tokens** —
nearly 6× MiniMax per task — because its tool-visibility loop (§11.4) repeatedly re-read large
context. Being the "cheapest" route did not make it the cheapest *outcome*. Route choice must
consider token efficiency, not just list price.

**Response-id caveat (stated, not glossed):** the MiniMax and GLM sessions each carry a real
OpenRouter `gen-…` response id per call (39/39, 51/51, 31/31). The DeepSeek session carries **no**
`gen-…` id because it does not use the OpenRouter adapter — its route is evidenced by
`assistant/message.source.provider/model` only. That is weaker proof than an OpenRouter response
id, and is reported as such rather than presented as equivalent.

### 11.7 What GROWTH-03 did NOT produce

- **No measured LCP, TBT, Lighthouse or CrUX figure.** perf-analyst correctly produced a source
  audit plus a measurement plan. No benchmark harness exists in the repo yet.
- **No crawl or link-equity measurement.** Counts are static (template + content data).
- **No query↔page pairing.** The artefact lacks that dimension (§11.3).
- **No content, title, anchor, template, sitemap or configuration change.** Every deliverable is
  a report. `git status` shows only untracked documentation.

Therefore GROWTH-03 delivers **analysis and a prioritised, evidence-backed backlog**, not
improvements. Claiming a ranking or performance gain here would be fabrication.
