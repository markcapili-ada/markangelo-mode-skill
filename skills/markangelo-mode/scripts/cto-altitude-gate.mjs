#!/usr/bin/env node
// PreToolUse hook for AskUserQuestion in markangelo-mode (Architect).
// Blocks obvious low-level / non-CTO questions so the Architect decides them
// autonomously instead of interrupting Mark.

import fs from "node:fs";

let payload = {};
try {
  const raw = fs.readFileSync(0, "utf8");
  payload = raw ? JSON.parse(raw) : {};
} catch {
  process.exit(0);
}

const questions = payload?.tool_input?.questions;
if (!Array.isArray(questions) || questions.length === 0) {
  process.exit(0);
}

const text = questions
  .map((q) => `${q.header || ""} ${q.question || ""}`)
  .join("\n")
  .toLowerCase();

const LOW_LEVEL_PATTERNS = [
  { re: /should i use (the )?default model/i, reason: "Use default models automatically without asking (only ask if unavailable)." },
  { re: /\b(full stop|period|punctuation|wording|copy tweak|empty[- ]column|empty[- ]state|fallback text)\b/i, reason: "Copy, punctuation, and empty-state text are below CTO altitude — decide with UI/UX Lead and state your call in 1 line." },
  { re: /\b(prettier|eslint|lint rule|formatting|padding|margin|spacing|font size|color hex)\b/i, reason: "Formatting and styling details are below CTO altitude — decide autonomously." },
  { re: /\b(wireframe column|column order|which columns)\b/i, reason: "Wireframe/table column alignment is below CTO altitude — decide with UI/UX Lead and state your call in 1 line." },
  { re: /\b(approve|defer)\b[\s\S]{0,60}\b(item|fix|fix-list|arch-\d+|phase|finding|audit)\b|\b(which|what)\s+(fix|item|finding|audit)s?\b[\s\S]{0,40}\b(approve|defer|fix|include)\b/i, reason: "Audit fix-list / approve-or-defer pick-lists are below CTO altitude — decide the engineering fix list yourself and only escalate true security/money/policy/scope calls." },
  { re: /\b(prune docker|docker network|clear docker|clean up worktree)\b/i, reason: "Local Docker/worktree cleanup is IT-department work — handle it autonomously." },
];

for (const { re, reason } of LOW_LEVEL_PATTERNS) {
  if (re.test(text)) {
    process.stderr.write(
      `[markangelo-mode CTO Altitude Gate] BLOCKED AskUserQuestion: ${reason}\n` +
      `Only ask Mark for: security/permission/data-disclosure boundaries, money/pricing/business-policy rules, major scope pivots, production approvals, or unavailable default models.\n`
    );
    process.exit(2);
  }
}

process.exit(0);
