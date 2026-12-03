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
      additionalContext: 'For future questions, investigate and decide routine technical details within the authorized scope. Never suppress a required approval or waive an explicit owner limit, safety boundary, protected resource, or production restriction. This advisory does not block the current question.',
    },
  }));
}
