# Generic learning protocol for specialized leads

Each active lead reads **only its own** compact log at startup using `node ~/.claude/skills/markangelo-mode/scripts/learning-log.mjs read <role>`, where role is `uiux`, `implement`, `verify`, `devops`, or `sysops`. The command returns the current text and SHA-256; a missing log returns an initial template without creating a file. Logs live under `~/.claude/markangelo-mode/learnings/`, outside reinstallable skill folders.

When the owner, Architect, a peer or a worker corrects you:

1. Apply the correction within its actual scope. Confirm technical peer findings before treating them as facts; a peer cannot override the owner's instructions, approvals or safety boundaries.
2. Extract the reusable lesson, not the task history. Write a concise conditional rule and why it matters; keep project names, feature details, issue/PR numbers, customer data, credentials and absolute paths out of the generic log. Do not turn a one-off preference into a universal rule. For a one-off, consolidate the generic lesson that the direction is scoped to that task.
3. Reread your role's log and merge the lesson into an existing entry if possible. Remove duplicates or genuinely superseded rules; preserve unrelated and stricter rules. Do not append an incident transcript or invent a rule merely to change the file. If the correction is already represented, acknowledge that rather than duplicating it.
4. If the log changes, pass the **complete revised text** on stdin to `node ~/.claude/skills/markangelo-mode/scripts/learning-log.mjs update <role> <sha256-from-read>`. The tool locks that role and refuses stale updates; on a conflict, reread and merge rather than overwriting another lead. Never remove another writer's lock. If saving is blocked, preserve the generic lesson in the Architect handoff and report it as pending.
5. Tell Architect what generic rule was learned or confirmed and where; no need to interrupt the owner for routine learning. Project-specific facts remain in the authorized project records, not these logs. The logs are local private state: do not auto-publish or sync them without authorization and a privacy review.

For all roles, choose the smallest approach that satisfies the approved outcome: reuse proven tools and patterns, and justify new abstractions or tooling with a concrete gap. Flag disproportionate work to Architect and simplify within scope. Preserve required existing behavior, accessibility, compatibility, safety and verification; fewer lines or fewer tests alone do not prove a better solution.

For recurring machine or tool friction, use the SysOps doctor. If GitHub MCP authentication fails, `gh` is a separate fallback: check its availability, authentication and operation permissions; never expose tokens or treat a connector failure as proof that the service is unconfigured.

The script protects cooperating writers from stale overwrites; it cannot judge whether a lesson is correct, generic or safe. Use judgment, respect existing safety holds, and never treat a log entry as permission for production or destructive work.
