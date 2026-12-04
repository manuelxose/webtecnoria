# Independent Audit — TECNORIA Model Routing Verification

**Auditor:** independent adversarial audit (DeepSeek V4 Pro, different family from implementer)
**Date:** 2026-11-05
**Report under audit:** [`MODEL-ROUTING-VERIFICATION.md`](MODEL-ROUTING-VERIFICATION.md)
**Companion policy:** [`MODEL-ROUTING-POLICY.md`](MODEL-ROUTING-POLICY.md)
**Method:** every claim re-derived from primary sources (config files, session logs, git, test runs). No report statement was trusted; helper scripts were read and judged before execution, and the session logs were independently decompressed with a reader written by the auditor, not the report's `zstd.mjs`.

---

## 1. Verdict table

| Claim | Verdict | True value / note |
|---|---|---|
| **A** Configuration (3 values + 1 order applied; only those rows changed) | **CONFIRMED** | Diff vs backup shows exactly: `tool-subagent` provider/model/effort, `agent-teams` memberLlmProvider/memberModel/`fallback`, `allowedModels` order. No other config **row** changed. (Comment lines were also added; see F-3.) |
| **B** Evidence reproducibility (token/call tables) | **WRONG (partial)** | MiniMax row reproduces **exactly** (13 calls / 92,097 / 13,396 / 534,528). DeepSeek row does **not**: report 69 / 95,865 / 17,619 / 5,206,656 vs measured 88 / 102,802 / 33,506 / 7,448,832 (and still growing). See F-1. |
| **C** Route proof integrity (MiniMax actually executed) | **CONFIRMED** | Independent decompression: both children `request/header` + `assistant/message.source` = `openrouter-minimax` / `minimax/minimax-m3.1-flash`, `api=openai-completions`, 13 real `gen-…` responseIds. Provider field present, not absent. |
| **D** Self-inconsistency / fabrication | **CONFIRMED** | No invented traffic/ranking/Lighthouse/LCP/TBT/cost figure. GSC facts verified real. "100% MiniMax" honestly bounded (2 of 2, "thin sample"). Captain-on-DeepSeek admitted, not dressed as success. |
| **E** Preservation (tests + git) | **CONFIRMED** | `consent` 22/22 pass, `analytics-dispatch` 15/15 pass. `git status --porcelain` shows only untracked files; **no tracked file modified**. |

---

## 2. Discrepancies

### F-1 — §6 DeepSeek token totals do not reproduce (severity: **HIGH**)

**Location:** `docs/growth/MODEL-ROUTING-VERIFICATION.md:194` (DeepSeek row) and `:296` (reproduction command).

The report's AGENT MODEL EXECUTION MATRIX asserts, as measured facts:

> DeepSeek (captain only) — 1 session — 69 calls — 95,865 input — 17,619 output — 5,206,656 cache

Running the report's own cited command `node .dsh-tmp/today-usage.mjs 1793865000000` yields:

> `deepseek-official|deepseek-flash {"calls":88,"input":102802,"output":33506,"cache":7448832,"sessions":1}`

`node .dsh-tmp/session-usage.mjs <captain log>` yields:

> `deepseek-official|deepseek-flash {"calls":87,"input":102163,"output":33444,"cache":7321344}`

A third, independent reader (auditor-written) counts **102** `assistant/message` records in the captain session at audit time.

**Discrepancy:** calls 69→88 (+28%), output 17,619→33,506 (**+90%**), cache 5,206,656→7,448,832 (+43%). The MiniMax rows reproduce exactly (the two child sessions are finished and immutable); only the DeepSeek/captain row drifts, because the captain session is still live and accumulating. **This is staleness, not fabrication** — but the report presents the figures as fixed "MEASURED" values with no timestamp caveat, and its §9 "reproduce with" command contradicts its own §6 table. A reader following §9 cannot reproduce §6.

**Required fix:** timestamp the §6 snapshot (e.g. "as of 2026-11-05T…") and state that the captain's DeepSeek row is a live, growing figure that will not match a later re-run; or regenerate the matrix from a fixed session boundary.

### F-2 — §6 matrix omits a fourth session in the window (severity: **MEDIUM**)

**Location:** `docs/growth/MODEL-ROUTING-VERIFICATION.md:185-197` (matrix and totals).

`today-usage.mjs 1793865000000` reports **four** sessions since the window start, not three:

> `e22c4cc2 … deepseek-official|deepseek-v4-pro {"calls":4,"input":68229,"output":7707,"cache":185984,"sessions":1}`

The report's matrix/totals list only MiniMax (2) + DeepSeek-flash (1). The `deepseek-v4-pro` session (`e22c4cc2`, created 09:46, i.e. the independent audit) is absent. Explainable (the report was written before this audit session existed), but the totals are therefore not a complete "session window" summary, and the policy §6 requires "totals per provider" for the milestone. Low materiality because it does not change the routing conclusion.

### F-3 — "3 values + 1 order" undercounts the actual edit set; comment lines changed (severity: **LOW**)

**Location:** `docs/growth/MODEL-ROUTING-VERIFICATION.md:89` (§3.2 heading) and `:20` (§0).

The §3.2 heading says "3 values + 1 order", but its own table lists **seven** edits (provider, model, reasoningEffort-removed, memberLlmProvider, memberModel, fallback-added, allowedModels[0]-order). Six are value-level changes plus one order change. The `git diff --no-index` also shows **comment lines** added/changed in `subagent-model-selection-settings`, `tool-subagent`, and `agent-teams` (documentation accompanying the change). These are not config rows, so no BLOCKER, but "3 values + 1 order" is a loose grouping that a reader cannot reconcile with the table, and "only 3 config values changed" is imprecise wording. The actual diff is faithful — the label is not.

### F-4 — Overall "PASS" partly rests on an independent review that has not executed (severity: **LOW**)

**Location:** `docs/growth/MODEL-ROUTING-VERIFICATION.md:316` (§10) and `:18` (§0).

> Strong independent review positioned — **PASS (staged; executes on approval)**

The GROWTH-03 team (including the `deepseek-v4-pro` falsification reviewer, t4) is staged with `approval=required` and has not spawned. The report labels this "staged/configured" transparently, so it is not dressed as executed; but the overall verdict "PASS" is reached while a policy-mandatory independent review (policy §4, AGENTS.md §1) is still pending. This is a transparency nit, not a routing defect.

---

## 3. Verbatim command output

### A — configuration

`node .dsh-tmp\validate-profile.mjs`

```
parsed entries: 28
tool-subagent agentOptions: {"provider":"openrouter-minimax","model":"minimax/minimax-m3.1-flash"}
agent-teams member route: openrouter-minimax / minimax/minimax-m3.1-flash | fallback: {"provider":"deepseek-official","model":"deepseek-flash"}
allowedModels order: [{"provider":"openrouter-minimax","model":"minimax/minimax-m3.1-flash"},{"provider":"openrouter","model":"z-ai/glm-5.3-flash"},{"provider":"deepseek-official","model":"deepseek-flash"},{"provider":"deepseek-official","model":"deepseek-v4-pro"}]
session default (unchanged): deepseek-official / deepseek-flash
```

`git diff --no-index` (backup → current), abridged to the changed hunks:

```
@@ -63,14 +63,16 @@ subagent-model-selection-settings
-    # Cheapest first: the first entry is the default pick in the picker.
+    # OpenRouter-first (2026-11-05, TECNORIA routing correction): …
     allowedModels:
-      - provider: deepseek-official
-        model: deepseek-flash
-      - provider: openrouter
-        model: z-ai/glm-5.3-flash
       - provider: openrouter-minimax
         model: minimax/minimax-m3.1-flash
+      - provider: openrouter
+        model: z-ai/glm-5.3-flash
+      - provider: deepseek-official
+        model: deepseek-flash
       - provider: deepseek-official
         model: deepseek-v4-pro
@@ -90,14 +92,15 @@ tool-subagent
     agentOptions:
-      provider: deepseek-official
-      model: deepseek-flash
-      reasoningEffort: low
+      provider: openrouter-minimax
+      model: minimax/minimax-m3.1-flash
@@ -114,8 +117,15 @@ agent-teams
-    memberLlmProvider: deepseek-official
-    memberModel: deepseek-flash
+    memberLlmProvider: openrouter-minimax
+    memberModel: minimax/minimax-m3.1-flash
+    fallback:
+      provider: deepseek-official
+      model: deepseek-flash
     maxMembers: 4
     memberMaxDepth: 0
     toolPolicies:
```

SHA-256 of the two files:

```
current:  93EF0E01A3F11D5188AE0275C06DC1EF4826FF865E7031C7688142585513E256
backup:   1A6AC930412E33E1D8105A0665EF98B4C15FEA22ADFE0E6ADD63D83E0AB4CF1F
```

(The backup hash matches the report §3.1 exactly; the current file hash differs because it was edited.)

### B — evidence reproduction

`node .dsh-tmp\accounting.mjs da2ed188-d285-44ea-b4cb-8ae3a9418de0 27fb4f59-a0b6-4399-a1ed-c18235427b9b`

```
{"id":"da2ed188…","routes":["openrouter-minimax|minimax/minimax-m3.1-flash"],"modelCalls":3,"providerResponses":3,"inputTokens":43048,"outputTokens":1835,"cacheReadTokens":83712,"toolCalls":4,"tools":["read","read","glob","send_message"]}
{"id":"27fb4f59…","routes":["openrouter-minimax|minimax/minimax-m3.1-flash"],"modelCalls":10,"providerResponses":10,"inputTokens":49049,"outputTokens":11561,"cacheReadTokens":450816,"toolCalls":15,"tools":["glob","grep","write","read","read","pwsh","read","pwsh","pwsh","pwsh","read","glob","grep","read","send_message"]}
```

Sum (MiniMax): 13 calls / 92,097 input / 13,396 output / 534,528 cache — **matches report §6 exactly.**

`node .dsh-tmp\session-usage.mjs "…\session-e0811f80-…\session.v4.jsonl.zstd"`

```
session: session-e0811f80-73f7-4707-a891-68bcca505440
  deepseek-official|deepseek-flash {"calls":87,"input":102163,"output":33444,"cache":7321344}
```

`node .dsh-tmp\today-usage.mjs 1793865000000`

```
sessions since 2026-11-05T07:50:00.000Z : 4
   27fb4f59 … openrouter-minimax|minimax/minimax-m3.1-flash
   da2ed188 … openrouter-minimax|minimax/minimax-m3.1-flash
   e22c4cc2 … deepseek-official|deepseek-v4-pro
   session- … deepseek-official|deepseek-flash
--- totals by route ---
openrouter-minimax|minimax/minimax-m3.1-flash {"calls":13,"input":92097,"output":13396,"cache":534528,"sessions":2}
deepseek-official|deepseek-v4-pro {"calls":4,"input":68229,"output":7707,"cache":185984,"sessions":1}
deepseek-official|deepseek-flash {"calls":88,"input":102802,"output":33506,"cache":7448832,"sessions":1}
```

### C — independent route proof (auditor's own zstd reader)

`da2ed188` (3 model calls):

```
REQ provider= "openrouter-minimax" model= "minimax/minimax-m3.1-flash" effort= undefined
AST provider= "openrouter-minimax" model= "minimax/minimax-m3.1-flash" api= "openai-completions" responseId= "gen-1793871761-LaE9FVobUQkrNYVzaZfo"
AST provider= "openrouter-minimax" model= "minimax/minimax-m3.1-flash" api= "openai-completions" responseId= "gen-1793871764-WzoaOHG0eDupmCa6pyZt"
AST provider= "openrouter-minimax" model= "minimax/minimax-m3.1-flash" api= "openai-completions" responseId= "gen-1793871768-XR6lpCmnEHv0LZAW8Cyg"
headers= 1 assistants= 3
```

`27fb4f59` (10 model calls, 10 response ids):

```
REQ provider= "openrouter-minimax" model= "minimax/minimax-m3.1-flash"
headers= 1 assistants= 10 responseIds= 10 first= "gen-1793871761-it46OQDRiTSQ04CWFzsY" last= "gen-1793871831-M8Ndtbl2omdrI79R4XJz"
```

Captain + audit session (route confirmation):

```
CAPTAIN e0811f80 => headers= 1 assistants= 102 route= "deepseek-official|deepseek-flash" genIds= 0
e22c4cc2        => headers= 1 assistants= 7   route= "deepseek-official|deepseek-v4-pro" genIds= 0
```

### D — ground truth spot check

`gsc-baseline.json` contains (exact): `{"keys":["cuánto cuesta desarrollar software a medida"],…,"impressions":70,…, "position":16.385714285714286}` and `{"keys":["https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida"],…,"impressions":131,…}`. The report's test-A facts (70 impressions / position 16.4, 131 impressions) are real, not invented.

`seo-route-manifest.ts` `PUBLIC_PATHS` spans lines 1–35 and holds exactly **33** public route literals. `scripts/seo-check.ts:58` is `const server = spawn(`; `Select-String 'server.on('` and `'api.on('` return **no matches** — the missing-error-handler finding is real.

### E — preservation

`node --test scripts/tests/consent.test.mjs` (tail):

```
ℹ tests 22
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

`node --test scripts/tests/analytics-dispatch.test.mjs` (tail):

```
ℹ tests 15
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

`git status --porcelain`:

```
?? .dsh-tmp/
?? .serena/
?? docs/growth/MODEL-ROUTING-POLICY.md
?? docs/growth/MODEL-ROUTING-VERIFICATION.md
?? docs/growth/_team/monitor-2026-11-05T04-45-53-930Z.json
```

No `M`/`A`/`D` entries — **no tracked file modified.** `git check-ignore -v AGENTS.md` → `.gitignore:101:AGENTS.md` (AGENTS.md is ignored/untracked since commit `64dc35c`; its routing section is a working-tree edit invisible to git tracking).

---

## 4. Notes on method

- No credential value was read or printed (provider keys referenced by env-var name only).
- The `.dsh-tmp` helpers (`accounting.mjs`, `session-usage.mjs`, `today-usage.mjs`, `zstd.mjs`) were read in full and judged honest: they are a standard concatenated-zstd frame walker (magic `28 b5 2f fd`) and straightforward JSONL aggregation. The route proof was nonetheless re-derived with an auditor-written reader.
- The DeepSeek row drift (F-1) is the only material defect. It does not undermine the core claim — OpenRouter MiniMax genuinely executed the two delegated tasks with exactly the reported token totals.

VERDICT: PASS WITH FINDINGS
