# markangelo-mode-skill

Personal 4-stage AI development workflow (`Requirements -> Plan -> Implement -> User-POV Verify`) designed around managed-context personas in Herdr tabs.

## Architecture

```text
Mark (App Owner / CTO)
  │  (only talks to Architect)
  ▼
Architect  [markangelo-mode]
  ├──► UI/UX Lead     [markangelo-mode:uiux]       ──► can spawn flock members
  ├──► Lead Engineer  [markangelo-mode:implement]  ──► can spawn flock members
  ├──► Tester         [markangelo-mode:verify]     ──► can spawn flock members
  ├──► DevOps Lead    [markangelo-mode:devops]     ──► can spawn flock members
  └──► SysOps Lead    [markangelo-mode:sysops]     ──► on-demand local env doctor, can spawn flock members
```

## Included Skills

- `skills/markangelo-mode` — **Architect**: autonomous local/staging loop, model confirmation (`pro-adaai` leads / `plus-adaai` flock members), hard production guardrail, close-out cleanup, Agent Friction Log, CTO Learning Loop, and context monitor.
- `skills/markangelo-mode:uiux` — **UI/UX Lead**: `impeccable` + per-repo `DESIGN.md` style guide, text wireframes + numbered picks during planning, and visual/UX sign-off against an approved mockup when applicable.
- `skills/markangelo-mode:implement` — **Lead Engineer**: tweakable flock-based implementation workflow, Agent-Friendly Code Quality rules, targeted tests, PR-only delivery, worktree & test-DB cleanup.
- `skills/markangelo-mode:verify` — **Tester**: enforced running-app User-POV Verification using per-repo `docs/verify/` guides and feature maps, auditable `PASS` / `FAIL` / `BLOCKED` verdicts + evidence bundles.
- `skills/markangelo-mode:devops` — **DevOps Lead**: Woodpecker (`wpci`), Docker/Colima hygiene, staging deploys, and production release prep with strict read-only / staging / dual-approval production boundaries for sensitive remote servers (`ssh 211` Docker, `ssh 97` Kubernetes).
- `skills/markangelo-mode:sysops` — **SysOps Lead (Environment Doctor)**: on-demand local dev-environment investigator/fixer (Docker/Colima disk, Playwright/Chromium/CDP, dev servers, ports, stale locks). Local only; never touches remote `211`/`97` or product code.

## Install

```bash
./install.sh
```

Copies all 6 skills into `~/.claude/skills/` and makes the bundled scripts executable. **The installer replaces those skill directories:** back up any local skill customizations first.

## Learning and safety

- Generic per-role learning logs are private local state under `~/.claude/markangelo-mode/learnings/`. They are outside the replaced skill directories and are not automatically synced between machines. The shared learning protocol is bundled with the skill.
- The Docker cleanup helper defaults to preview and requires explicit, run-owned resource IDs and labels. It does not globally prune the daemon or delete volumes. See the SysOps skill for its scope and restrictions.
- The Architect's question hook is advisory only; it neither blocks a question nor grants permission.

## Context Monitor

```bash
# One-shot snapshot (or ask Architect: "what is their context level?")
node ~/.claude/skills/markangelo-mode/scripts/context-monitor.mjs

# Live 3s console dashboard across all Herdr workspaces
node ~/.claude/skills/markangelo-mode/scripts/context-monitor.mjs --watch --all
```
