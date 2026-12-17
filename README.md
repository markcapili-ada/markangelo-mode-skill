# markangelo-mode

**An AI development team built around earned trust, not blind autonomy.**

`markangelo-mode` is a personal, adaptable development workflow for Claude Code. An Architect coordinates specialized leads through requirements, planning, implementation, and verification. The owner sets direction and reviews evidence; the team handles the technical work within clear boundaries.

## Why this exists

AI agents can write code quickly, but speed alone does not make a change trustworthy. An agent can report success when it has only compiled the project, never exercised the user flow, missed the approved design, or reproduced a poor pattern from an old codebase. More agents can also mean more tabs to supervise, repeated questions, wasted resources, and more opportunities to damage shared infrastructure.

This workflow was created to make agents useful as a small IT department—not just as a collection of code generators. The goal is to let the owner act as CTO and app owner, rather than being the switchboard for every technical decision or the default manual tester. The Architect owns coordination, the leads bring focused expertise, and the finished work comes back with proof that can be reviewed.

Autonomy is earned through verification and bounded by explicit permissions. These are instructions and supporting tools, not a guarantee that an agent will always comply or that a passing check proves the entire system is correct.

## Principles

1. **The owner sets Product direction; the Architect owns Engineering execution.** Once the goal and constraints are clear, the Architect decides technical structure, tests, verification mechanics, routine `DESIGN.md` craft, lead/model routing, and local recovery. Escalate Product and Owner calls—business/money/RBAC rules, scope or external contract changes, explicitly requested UI mockup approvals, security/PII boundaries, production or shared-resource approvals, unavailable default models, and genuine blockers—not Engineering questions the team can answer itself.
2. **Trust must be earned from the user's point of view.** A green build or unit test is not proof that a person can complete a flow. Verify the running application at the exact build under review. If the required environment, access, or evidence is missing, report `BLOCKED`, not `PASS`.
3. **Proof is the handoff.** Report the deliverable and frozen revision, verification steps and observations, test and independent review results, applicable UX sign-off, caveats, and agent friction. The owner reviews evidence, not a vague “done.”
4. **Give each role a focused context.** The Architect brings in only the specialists the work needs. Leads have their own responsibilities and can delegate to visible flock workers; they can also clarify details directly with one another. Scope or approved-design changes go back through the Architect.
5. **Build the smallest solution that meets the real need.** Reuse proven components and tools, avoid unnecessary abstractions and custom harnesses, and keep work within the approved scope. Simplicity must not remove required behavior, accessibility, compatibility, safety, or meaningful verification.
6. **Leave touched code better than you found it.** Prefer cohesive files, explicit contracts, clear ownership, and code an unfamiliar agent can navigate. Existing conventions are useful context, not an excuse to copy legacy complexity or AI slop. Fix root causes, check the blast radius, and keep comments exceptional and useful.
7. **Test what matters, and prove the tests matter.** Target changed behavior and its direct consumers rather than running a full local suite by default. Favor observable outcomes over implementation details, and use red/green or mutation evidence where appropriate. Turn recurring, understood mistakes into deterministic checks when that is the simplest reliable solution.
8. **Design is part of correctness.** Favor minimalist, space-efficient interfaces without sacrificing information, accessibility, or important warnings. When an approved mockup governs the work, the UI/UX Lead compares it with the actual running UI across relevant views, states, and screen sizes. Missing reference or running-app evidence blocks sign-off.
9. **Autonomy never overrides safety.** Production actions require the owner's explicit approval; the DevOps Lead also requires the Architect's green light. Preserve shared infrastructure, other agents' work, and stateful data. Clean up only resources whose ownership and disposability are established, and respect active holds.
10. **Learn without accumulating noise.** Corrections are applied to the work and distilled into concise, reusable lessons for the relevant role. The Architect also records recurring agent friction so the workflow, project verification recipes, or safe deterministic tools can improve over time.
11. **Right-size the process.** Not every task needs every lead or a full ceremony. Batch related small fixes when sensible, use focused spikes for exploration, scale independent work when it earns its cost, and bound retries rather than looping indefinitely.

## The team

```text
Owner / CTO
    │
    ▼
Architect  ── requirements, decisions, coordination, proof of work
    ├── UI/UX Lead      ── design direction and visual sign-off
    ├── Lead Engineer   ── implementation, code quality, peer review
    ├── Tester          ── running-app verification and evidence
    ├── DevOps Lead     ── CI/CD, staging, production preparation
    └── SysOps Lead     ── local environment diagnosis and recovery
```

The Architect activates the leads appropriate to the task. Specialized leads can use flock workers in visible Herdr tabs; the current workflow does not substitute Claude Code subagents for them. Each lead loads its own role instructions and learning log rather than every role's context.

| Skill | Responsibility |
| --- | --- |
| [`markangelo-mode`](skills/markangelo-mode/SKILL.md) | Architect: route work, maintain the autonomous loop, enforce boundaries, and present the final evidence. |
| [`markangelo-mode:uiux`](skills/markangelo-mode:uiux/SKILL.md) | UI/UX Lead: use Impeccable and the project design guide, plan the experience, and sign off on visual fidelity. |
| [`markangelo-mode:implement`](skills/markangelo-mode:implement/SKILL.md) | Lead Engineer: deliver scoped, maintainable code with targeted tests and independent review. |
| [`markangelo-mode:verify`](skills/markangelo-mode:verify/SKILL.md) | Tester: exercise the real app or service and return `PASS`, `FAIL`, or `BLOCKED` with evidence. |
| [`markangelo-mode:devops`](skills/markangelo-mode:devops/SKILL.md) | DevOps Lead: handle CI, staging, and release preparation within the applicable access and production restrictions. |
| [`markangelo-mode:sysops`](skills/markangelo-mode:sysops/SKILL.md) | SysOps Lead: investigate local environment blockers and make the smallest safe, verified recovery. |

## How a change moves

1. **Requirements:** establish the outcome, constraints, and definition of done. Bring in the relevant leads for early input.
2. **Plan:** the Architect consolidates the approach and verification targets into the owning GitHub issue.
3. **Implement:** the Lead Engineer coordinates scoped changes, targeted checks, and independent review. Normal delivery is PR-only; the owner approves the merge.
4. **Verify:** the Tester checks the running app at the reported revision. For UI changes, the UI/UX Lead reviews the actual build against the approved mockup or, when none applies, the agreed wireframe/spec. For user-facing features and multi-step workflows (skipped for DevOps, internal plumbing, or isolated bug fixes), the Tester also runs story-based **User Journey Tests** and the UI/UX Lead assesses click/step efficiency so the team can surface fewer-click improvements.
5. **Fix and re-verify:** route failures to the responsible lead, preserve the evidence, and repeat within the configured retry and safety limits. If the work cannot be safely verified, report the blocker rather than declaring success.

A spike, DevOps task, or small fix can use a lighter path; production boundaries and honest reporting still apply.

### Proof of work

The final handoff is a compact, reviewable packet:

- **Deliverable:** PR link, frozen commit SHA, summary, and any merge order.
- **User-POV evidence:** environment/build, steps, expected versus observed behavior, and relevant screenshots or logs.
- **User journey & efficiency (when in scope):** tested user stories, achieved clicks/steps, and self-assessment for flow improvements.
- **Quality:** targeted test results, independent code review, and UI/UX sign-off when applicable.
- **Caveats:** what was not verified, blockers, and relevant agent friction.

Screenshots stay local for review. GitHub issues and PRs receive text results rather than uploaded screenshots.

## Project-owned verification

The shared workflow does not assume every app uses the same stack, test accounts, or browser driver. Each project maintains its own verification recipe:

```text
docs/verify/
├── README.md               # boot, health, test auth/fixtures, driver, safety
└── features/
    └── <feature>.md        # user stories, journey benchmarks, routes, selectors, expected behavior
```

A feature map connects the user's vocabulary to navigation, prerequisites, stable selectors, expected states, and useful code entry points. It guides the Tester; it does not replace checking the running application. Web projects may use browser/DOM tooling, mobile projects a suitable device or simulator driver, and backend projects real service requests and state checks.

If a project has not documented a flow, the Tester should establish a minimal recipe when possible or report the exact missing precondition as `BLOCKED`. Optional tools such as Bombadil are used only when the project configures them and the change warrants them.

## Models and resource management

The Architect assigns each lead's model within the approved policy. Current defaults remain `pro-adaai` for the Architect and lead decisions, `advanced-adaai` for specialized leads during routine orchestration, and `plus-adaai` for flock workers. The Architect confirms its own session is on `pro-adaai` before dispatch; a machine's global model setting may differ. Defaults are used without asking for routine confirmation.

In an owner-approved, bounded evaluation, the Architect may assign `advanced-adaai` to a Tester or SysOps lead for a repeatable low-risk synthetic or read-only trial and its trial-only report. This does not change the normal lead defaults or replace product sign-off. Escalate ambiguous or real-world safety decisions to `pro-adaai` and preserve all approval and shared-resource boundaries.

For an existing lead, the Architect uses the model picker's session-only selection where available, verifies the selection, and handles an exact model-switch confirmation without changing the global default. If a switch fails or a required model is unavailable, stop and escalate rather than silently substituting another. A displayed model selection is not independent proof of the provider's underlying route.

For a context snapshot, ask the Architect “what is their context level?” or run:

```bash
node ~/.claude/skills/markangelo-mode/scripts/context-monitor.mjs

# Watch all Herdr workspaces, refreshing every 3 seconds.
node ~/.claude/skills/markangelo-mode/scripts/context-monitor.mjs --watch --all
```

## Install and start

The intended setup includes Claude Code with the configured AdaAI models, Herdr, `pc-tool flock`, Node.js, and the role-specific tools needed for the assigned work, such as Impeccable and the project's browser or mobile driver. This repository installs the workflow skills; it does not install or configure those dependencies.

From a checkout of this repository:

```bash
./install.sh
```

The installer copies six skill directories into `~/.claude/skills/` and makes the bundled scripts executable. **It replaces those installed skill directories. Back up any local customizations first.**

Start the workflow in the project and give the Architect the goal in the same prompt:

```text
/markangelo-mode Implement the approved issue, then verify the user flow against the running app.
```

The generic per-role learning logs live separately under `~/.claude/markangelo-mode/learnings/`. They remain local, survive a skill reinstall, and are not automatically synchronized between machines. The shared learning protocol is included in this repository.

## Safety notes

- The bundled Docker cleanup helper is preview-first and scoped to explicitly identified, labeled, run-owned containers and networks. It does not globally prune the daemon or delete volumes, databases, images, or build caches. Its checks do not replace ownership checks, active-hold rules, or required approvals.
- The Architect's question hook is **advisory only**. It does not block a question, grant permission, or replace safety boundaries.
- Production actions, access to live customer data, and destructive or shared-resource operations require the applicable explicit approvals. An approval for one action is not blanket permission for another.

## Sources and inspirations

These sources informed specific parts of the workflow; the team structure and operating rules here are our own adaptation, not claims about the authors' organizations or workflows.

- [Lauren Tan's AI coding agents and the trust curve — Superbash](https://www.superbash.ai/articles/lauren-tan-ai-coding-agents-trust-curve/) — earning trust through running-app verification, feature maps, skill evaluation, and agent-friendly architecture.
- [Cursor's pstack skills](https://github.com/cursor/plugins/tree/main/pstack/skills) — ideas for focused agent workflows, root-cause fixes, and verification practices; see also its [no-comments skill](https://github.com/cursor/plugins/blob/main/pstack/skills/no-comments/SKILL.md) for the inspiration behind our comment discipline.
- [Impeccable](https://github.com/pbakaus/impeccable) — design direction, critique, and frontend craft used by the UI/UX Lead.
- [Antithesis Bombadil](https://github.com/antithesishq/bombadil) — an optional property-based testing tool for applicable, configured UI flows; it is not a bundled skill or a substitute for user-POV verification.
- [Docker: Prune unused Docker objects](https://docs.docker.com/engine/manage-resources/pruning/) — primary documentation for understanding what broad cleanup commands can remove and why shared resources require care.
