# TECNORIA — Model Routing Policy (OpenRouter-first)

**Policy ID:** TECNORIA-ROUTING-v1
**Established:** 2026-11-05
**Scope:** every TECNORIA milestone executed in this workspace (`C:\Users\Admin\Documents\workspace\webtecnoria`).
**Verification evidence:** [`MODEL-ROUTING-VERIFICATION.md`](MODEL-ROUTING-VERIFICATION.md)
**Supersedes:** the implicit "DeepSeek unless stated otherwise" default used in earlier milestones.

This document is a **project-scoped** policy. It tightens the global installation policy
(`~/.dsh/AGENTS.md`, sections 12–13) for this repository; it does not weaken it and does not
change any global Harness safety limit, provider allow-list or authorization boundary.

---

## 1. The correction

Earlier TECNORIA milestones ran almost entirely on `deepseek-official/deepseek-flash`,
including work that a cheaper OpenRouter route handles at equal quality. The OpenRouter
integrations existed and were functional but were never the default:

| Surface | Before 2026-11-05 | After |
|---|---|---|
| Session model | `deepseek-official` / `deepseek-flash` | unchanged (captain stays on Flash) |
| Native `subagent` children | `deepseek-official` / `deepseek-flash`, effort `low` | `openrouter-minimax` / `minimax/minimax-m3.1-flash` |
| AgentTeams ordinary members | `deepseek-official` / `deepseek-flash` | `openrouter-minimax` / `minimax/minimax-m3.1-flash` |
| AgentTeams member fallback | none | `deepseek-official` / `deepseek-flash` (recorded, visible) |
| Subagent picker order | Flash first | MiniMax first |

The captain/session route was **deliberately left unchanged**: the session model is also the
tool-orchestration route, and flipping it would change the behaviour of the whole installation
for every project, not just TECNORIA. Delegated work is where the routing imbalance was.

---

## 2. Default policy — OpenRouter first

**MiniMax M3.1 Flash (`openrouter-minimax/minimax/minimax-m3.1-flash`) is the default
candidate for every compatible engineering and research task.** It is the assigned route only
when it is verified operational (§5 of the verification report).

### 2.1 Routing matrix

| Role | Primary route | Notes |
|---|---|---|
| Lead orchestrator (captain) | `deepseek-official/deepseek-flash` | Session model, unchanged; coordination only |
| SEO researcher | `openrouter-minimax` MiniMax | — |
| Growth strategist | `openrouter-minimax` MiniMax | — |
| Content architect | `openrouter-minimax` MiniMax | Content *planning*; final commercial copy is human-reviewed |
| Frontend engineer (routine) | `openrouter-minimax` MiniMax | — |
| Backend engineer (routine) | `openrouter-minimax` MiniMax | — |
| Performance engineer | `openrouter-minimax` MiniMax | Measurement + bounded fixes |
| Documentation engineer | `openrouter-minimax` MiniMax | Alternative: GLM 5.3 Flash |
| Routine QA / test generation | `openrouter-minimax` MiniMax | — |
| Bounded extraction / localization checks | `openrouter/z-ai/glm-5.3-flash` | Cheaper for narrow tasks |
| Complex architect | `deepseek-official/deepseek-v4-pro` | Escalation only (§4) |
| Critical security review | `deepseek-v4-pro` + independent family review | Never the implementer |
| Final independent auditor | `deepseek-v4-pro`, or `subagent_claude_code` (Sonnet 5.5) | Different family from implementer |

This matrix is a **preference policy**, not a claim about what any task actually used. The
executed route is only ever read from harness metadata.

### 2.2 Hard constraints that outrank cost

1. **The reviewer is never the implementer.** Prefer a different model family.
2. **Security-, migration- and release-sensitive work is never downgraded.** Those keep
   `deepseek-v4-pro` (plus independent review).
3. **Claude Opus 5.5 and any higher Claude model remain prohibited** (product-owner
   instruction, 2026-11-05). External Claude ceiling is Sonnet 5.5.
4. **Codex Astra must never be used or enabled.** Every other Codex row stays enabled.
5. No task is reassigned a cheaper route *to meet a percentage target*. Quality is not a
   tradeable quantity.

---

## 3. How routing is actually selected

### 3.1 AgentTeams (team work)

AgentTeams 0.1.28 **does** support explicit per-member routing. The captain sets
`provider` + `model` (and optionally `reasoning_effort`, `fallback`, `tool_policy`) per
member in `agent_teams_create({plan:{members:[...]}})`. Resolution happens in
`@nanmicoder/dsh-agent-teams/lib/members.js:resolveMemberLlmSelection`, which resolves the
route through `ctx.llm.resolveCallConfig` before any child session is created.

Rules for TECNORIA teams:

- Omit `provider`/`model` on an ordinary member → it inherits the configured
  `memberLlmProvider`/`memberModel`, which is now MiniMax.
- Set them explicitly when the task needs a different route; the task description must carry
  the `MODEL_ASSIGNMENT` header (global policy §12.6).
- The route is fixed at member creation and cannot be changed by the member at runtime.
- A provider/transport failure can move a member to the configured fallback; that switch is
  persisted as `fallbackActive` and is visible in `agent_teams_status`.

### 3.2 Native subagents (single delegation)

`subagent` children now default to MiniMax. **Still pass `provider` + `model` explicitly on
every call**: the native allow-list authorises explicit selections only, and an inherited
route carries no authorization (global policy §9.3).

### 3.3 External specialists

`subagent_claude_code` / `subagent_claude_code_sonnet_55` / `_haiku_55` are selected by tool
name, not by a route field. They are subscription-backed and `SUBSCRIPTION_UNPRICED` — never
reported as free, never counted as OpenRouter consumption.

---

## 4. Escalation rules

Do **not** escalate because a task is large. First break it into bounded, verifiable units.

Escalate only when one of these holds:

1. A required capability is unsupported by the cheap route.
2. The task failed after a meaningful, recorded diagnostic attempt.
3. The model produced a repeated substantive error.
4. Independent tests exposed a difficult defect.
5. A security-sensitive decision needs deeper review.
6. Complex architectural reasoning is genuinely required.

| Escalation from | To | Class |
|---|---|---|
| MiniMax (routine) | `deepseek-v4-pro` | L3 |
| MiniMax (routine) | `deepseek-flash` | retry of an L1/L2 that MiniMax failed structurally |
| Any implementer | `subagent_claude_code` (Sonnet 5.5) | independent critical review only |

Every escalation records: original route, failure reason, evidence, escalated route, result,
and additional cost **only where billing evidence exists**.

**Never silently substitute a route.** If a preferred route is unavailable, name it, name the
substitute, and say why.

---

## 5. Token and context optimisation

- Read narrowly: targeted file reads, symbol search, short excerpts. Never send a whole
  repository or a full audit document when a section answers the question.
- Do not re-transmit previously established context; hand off compact briefs (paths,
  findings, requirements, acceptance criteria).
- Use GSC JSON artifacts and stored reports instead of re-fetching.
- Ponytail's minimal-complete-change guidance applies to code; it never justifies skipping a
  test, a typecheck or the independent review.
- TokenEconomizer is **not installed and not adapted**. Do not install untested adapters; do
  not claim savings from a tool that is not present.

---

## 6. Allocation targets and measurement

Target: **~70 % of compatible delegated tasks on OpenRouter routes.** This is an optimisation
goal, not a quota. Never create tasks to move the ratio.

Every milestone report must include the **AGENT MODEL EXECUTION MATRIX** with, per agent:
agent name, assigned task, requested provider/model, effective provider/model, success or
failure, input/output tokens where available, measured cost where available, escalation
reason, and final deliverable. Plus totals per provider and the share of compatible tasks
completed on MiniMax.

**Accounting honesty:** token counts are MEASURED only when the provider reported a usage
sample; otherwise `UNKNOWN`, never `0`. Monetary cost is `UNKNOWN` in this installation —
no consumer reads provider billing. Never derive an invoice from a session token counter.

---

## 7. Configuration ownership and change control

Routing for TECNORIA is applied through two mechanisms:

1. **Harness configuration** — `~/.dsh/profiles/desktop/cordis.patch.yml` (the surfaces in
   §1). A dated backup is kept at
   `~/.dsh/backups/cordis.patch.yml.model-routing-2026-11-05.bak`.
2. **Project instruction** — `AGENTS.md` at the repository root, which binds every
   TECNORIA session to this policy without re-reading this document.

Change control:

- Adding a model or reordering `allowedModels` requires a dated entry here and a desktop
  host reload.
- Do not modify global integration rows to force this policy (see §8).
- Do not weaken global safety limits, tool policies or sandbox modes.
- Never write a credential into configuration, logs, reports or commits. Reference keys by
  environment-variable name only (`OPENROUTER_API_KEY`, `OPENROUTER_MINIMAX_API_KEY`).

---

## 8. Known configuration limitations (do not paper over these)

1. **The session/captain route is not MiniMax.** It stays `deepseek-flash`. Making the session
   model MiniMax would change every project on this installation and is not a TECNORIA
   decision. The captain therefore still consumes DeepSeek tokens for coordination.
2. **There is no request-interception layer.** Nothing rewrites an in-flight request. The
   configuration sets *defaults*; an explicit `provider`/`model` on a call always wins, and an
   inherited route is not authorized by the native allow-list. Route verification is
   post-hoc, from the session log.
3. **A profile change does not affect running sessions.** The new member/subagent defaults
   apply to members and children created *after* the host reload. Existing sessions keep the
   route they were started with.
4. **The captain's own route is visible only post-hoc** in `request/header` and
   `assistant/message.source`; there is no runtime switch.
5. **`reasoning_effort` was removed from the subagent default on the route change**, because
   effort ids belong to one model; MiniMax materialises its own default. This is intentional;
   do not re-add `low` blindly.
6. **Monetary cost is unmeasurable** in this installation (§6).

---

## 9. Compliance statement

A task may only be described as "executed by MiniMax" when the child session log shows
`provider: openrouter-minimax` and `model: minimax/minimax-m3.1-flash` on both the
`request/header` and the `assistant/message.source` records, with a real provider response id.
Configuration text, a model's self-report, or a plausible-sounding summary is **not** evidence.
