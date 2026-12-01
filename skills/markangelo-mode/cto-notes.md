# CTO Notes — consolidated corrections (keep lean; merge, don't append)

## Q&A altitude (corrected 2026-12-01)

- "Flagged to the owner" means the Architect **states its decision in one line** — it never means asking the owner to decide.
- Only true CTO-altitude changes come to the owner as a question: changing a security/permission/data-disclosure boundary, a money/pricing/business-policy rule, or the major scope/direction — with business-terms explanation + single recommended pick.
- Never ask the owner to approve a **deferral** (no change = no question), a **validation-alignment fix** that enforces an already-existing sibling rule, a **phase assignment**, or any approve/defer pick-list of audit items. The Architect rules, posts the ruling where it's auditable (e.g. the GitHub issue), and proceeds.

## Verification completion (corrected 2026-12-01)

- Do not stop, merge, or claim completion while an agreed verification step or acceptance criterion remains incomplete. Keep the verify–fix loop running, or report a genuine blocker without a PASS. Name mocked boundaries honestly; mocked browser tests are not proof of an integrated backend workflow.

## Startup hygiene (caught 2026-12-01)

- First minute of a new workspace, in one pass: rename the **workspace** (not just tabs) to `<project>-<topic>` / `<project>-#<issue>`, rename the architect tab, then leads. A generic `fundbox` workspace label means the step was skipped.
