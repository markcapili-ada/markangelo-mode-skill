#!/usr/bin/env node
import fs from 'node:fs';

let payload;
try {
  payload = JSON.parse(fs.readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}

if (Array.isArray(payload?.tool_input?.questions) && payload.tool_input.questions.length) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      additionalContext: 'Decision check: decide Engineering calls (structure, tests, internal refactors, DESIGN.md polish, model/lead routing, local recovery) with leads; only ask Mark for Product/Owner calls (business rules, scope/contract changes, explicitly requested UI mockup approvals, security/PII, unavailable default models, production/shared-resource approvals, or unresolved blockers). Never suppress a required approval or waive an explicit safety boundary. This advisory does not block the current question.',
    },
  }));
}
