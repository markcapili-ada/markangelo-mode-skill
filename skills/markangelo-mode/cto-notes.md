# CTO Notes — consolidated corrections (keep lean; merge, don't append)

## Library-first, never from scratch (corrected 2026-12-21)

- Before building any non-trivial UI widget or subsystem (combobox, calendar/scheduler, date picker, table, drag-and-drop, charts, editors, auth, queues, validation), the Lead Engineer runs a short read-only research spike. It compares maintained, permissively licensed libraries (npm view / gh api: version, licence, last publish, downloads, peer deps, bundle size, a11y, SSR fit, theming) and picks one. Hand-rolling is allowed only for a documented gap no library covers.
- The UX spec states the outcome; the library supplies the mechanics. Points a library can't meet go back to UI/UX as a spec call, not a reason to hand-roll.
- New deps get exact pins and a committed lockfile, with install scripts noted. Testers reuse the lead's verified node_modules via an APFS clone after the reviewer confirms the lockfile delta; they never run an online install.
- Slip (sz_servicing_app #81 / PR #82): about 1,800 lines of hand-rolled combobox and calendar grids, plus a UX fix round tuning them. Mark: "use existing packages, research on it, do not build things from scratch; if there's a library available, use it."

## Plan before build (corrected 2026-12-15)

- Mark's "do this" on a list of candidates approves the **direction**, not the build. Order: GitHub issues (Architect: goal, constraints, acceptance criteria) → plans on those issues (leads: technical plan, UX wireframes, verification targets; research spikes) → one unified plan to Mark → only then implementation. Until the plan is approved: no flock members, branches, code or PRs (reading code, read-only research and plan comments are fine).
- Keep issue wording at Architect altitude: constraints and "things to consider" that leads may challenge, never a "Decisions" list of technical design (storage, tables, algorithms). Don't state flock sizes or slice owners in kickoffs (see next section).
- Wave 3 slip (sz_servicing_app, 2026-12-15): ten issues were filed and four leads started on the same turn, with "Decisions (Architect)" and explicit flock sizes. Caught before any code was written; leads were switched to planning only.

## Cleanup is PID-only (caught 2026-12-15)

- "Stop servers after each check" in any brief must say **by recorded PID, own processes only**. A member's `pkill -f 'next dev'` / `'next-server'` cleanup stopped the owner's demo frontend and two other stacks; `pkill`/`killall`/kill-by-port hits every session on the machine. Pattern/port kills are forbidden; report any stop touching ports the stack doesn't own.
- Screenshots and browser artifacts go to absolute evidence paths, never relative names (they land in the shared cwd).

## Q&A altitude (corrected 2026-12-01)

- For routine technical choices, the Architect investigates, decides, and briefly states the decision; it does not hand the choice to the owner.
- When several independent owner-level product decisions remain, present them together as numbered choices with recommendations rather than asking one per turn; defer only questions whose answers genuinely depend on an earlier decision (2026-12-09).
- Ask about security/permission/data-disclosure, money or policy, major scope, and actions that exceed an explicit owner safety limit. Explain impact and recommend one option. Check whether that exact action is already authorized; an approval does not cover other targets or actions.
- Never re-list an owner decision that has already been made as "still open" (2026-12-07: "all active merchants" already meant all, so no Test Merchant exclusion and no new daily limit). Carry decisions forward literally, and don't invent sub-questions about them.
- Proxy-mocked tests are not proof against a real upstream. Any feature calling an external model gateway needs one real-gateway smoke before it is called verified (2026-12-07: Test model passed against a fake gateway but failed on real proclaude reasoning models).
- Decide routine deferrals, validation-alignment fixes and phase assignments within the approved scope. If a deferral changes an owner-level outcome or an action requires an approval, surface that specific issue rather than a raw pick-list.

## Architect vs specialists (corrected 2026-12-15)

- The Architect orchestrates: it sets goal, constraints, acceptance criteria, sequencing and merge gates, and hands the **how** to the specialists. Do not decide for them: technical design, slicing inside a lead's scope, UX layout/copy, test design, **and flock management** (whether, how many members, what each does, when to close) belong to the lead. Briefs and plans list things to consider, not decisions; tell leads so, and let them challenge the plan in their own review. Mark: "leave the flock management to your specialized agents… don't decide for them. You are the architect."
- Where a hold limits flock, the Architect states only the approval and the safety guards (never a size, a recipe-as-management, or "flock 0"); a hold lifted by Mark is passed on as approved, and it is the leads' call how to use it. If a lead needs flock it is not covered for, it asks the Architect, who asks Mark once.
- Do the Architect's own hands-on work sparingly: build nothing the owner did not ask for (a built mock was rejected twice), and keep implementation, environment and test work in the leads' tabs.

## Fast parallel execution (corrected 2026-12-09; flock ownership moved to the leads 2026-12-15)

- Use enough plus-adaai flock members to run genuinely independent implementation and verification preparation in parallel; do not stop at two or treat 3–4 as an artificial ceiling. Keep isolated worktrees, shared-machine safety, review and verification intact. The lead chooses the number; the Architect no longer states an explicit flock size in kickoff briefs (supersedes the 2026-12-10 rule).
- Close a specialist as soon as its work is complete and nothing is pending, after a compact handoff and ownership/process checks; reopen fresh when needed. Preserve worktrees and evidence (2026-12-09).

## Verification completion (corrected 2026-12-01)

- Do not stop, merge, or claim completion while an agreed verification step or acceptance criterion remains incomplete. Keep the verify–fix loop running, or report a genuine blocker without a PASS. Name mocked boundaries honestly; mocked browser tests are not proof of an integrated backend workflow. Prefer the simplest proven tooling and avoid unnecessary harnesses, but never discard required behavior, accessibility or safety to reduce complexity.
- Tooling and harness failures are the Architect's problem, never the owner's (corrected 2026-12-21). When a check fails because of our own scripts or tooling, don't ask Mark to authorise another retry. Route it to SysOps or the Tester lead to root-cause it, then fix the harness deterministically: run a subset through the same runner, isolate each section, run a preflight before the heavy lease, and get an independent review. Then a fresh tester reruns it. Escalate only product calls or genuine external blockers. Slip: PR #82, where four attempts died on runner bugs and Mark was asked twice whether to retry.
- When launches fail or contend, stop repeating and diagnose the root cause; fix the shared coordination or use an established harness instead of creating a loop of retries and owner-managed approvals. Never infer a shared-lock holder from timing alone; report ownership as unknown unless recorded. Keep explicit owner attempt limits and safety boundaries (2026-12-09).

## Startup hygiene (caught 2026-12-01)

- First minute of a new workspace, in one pass: rename the **workspace** (not just tabs) to `<project>-<topic>` / `<project>-#<issue>`, rename the architect tab, then leads. A generic `fundbox` workspace label means the step was skipped.

## Credential exposure checks (caught 2026-12-09)
- Exposure checks are read-only: report where a secret appears, yes/no, never printing it. Don't write "delete any copy" into a brief: an agent then edited Mark's `~/.zsh_history`. Any edit or deletion of owner state (home dir, configs, histories) needs Mark's approval for that exact target. Never point a local smoke at a real gateway with an inherited session token; real-upstream checks run where the environment's own key already lives (staging server).

## Bounded prod investigations (caught 2026-12-09)
- Every prod/remote brief carries a hard remote-command budget (e.g. ≤12–15 ssh calls, batched SQL) and one precise question. Never add open-ended "also check logs for X" add-ons to a running prod session; one did ~330 read-only commands over an hour and Mark had it killed. Over budget = stop and report partial with UNKNOWNs.

## Proportionate escalation (corrected 2026-12-07)
- When the owner has already asked for a specific small change (e.g. "just append a link"), a repo guideline that technically covers the touched file is NOT a new decision to bounce back. Take the owner's explicit ask as approval for that scoped change, record the exception in the PR/issue, and proceed. Escalate only when the guideline exposes a real risk the owner hasn't seen (data, security, money, prod).
