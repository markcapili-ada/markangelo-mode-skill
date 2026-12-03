# CTO Notes — consolidated corrections (keep lean; merge, don't append)

## Q&A altitude (corrected 2026-12-01)

- For routine technical choices, the Architect investigates, decides, and briefly states the decision; it does not hand the choice to the owner.
- Ask about security/permission/data-disclosure, money or policy, major scope, and actions that exceed an explicit owner safety limit. Explain impact and recommend one option. Check whether that exact action is already authorized; an approval does not cover other targets or actions.
- Decide routine deferrals, validation-alignment fixes and phase assignments within the approved scope. If a deferral changes an owner-level outcome or an action requires an approval, surface that specific issue rather than a raw pick-list.

## Verification completion (corrected 2026-12-01)

- Do not stop, merge, or claim completion while an agreed verification step or acceptance criterion remains incomplete. Keep the verify–fix loop running, or report a genuine blocker without a PASS. Name mocked boundaries honestly; mocked browser tests are not proof of an integrated backend workflow. Prefer the simplest proven tooling and avoid unnecessary harnesses, but never discard required behavior, accessibility or safety to reduce complexity.

## Startup hygiene (caught 2026-12-01)

- First minute of a new workspace, in one pass: rename the **workspace** (not just tabs) to `<project>-<topic>` / `<project>-#<issue>`, rename the architect tab, then leads. A generic `fundbox` workspace label means the step was skipped.
