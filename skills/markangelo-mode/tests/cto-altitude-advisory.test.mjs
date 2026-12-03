import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../scripts/cto-altitude-gate.mjs', import.meta.url));
function run(input) {
  return spawnSync(process.execPath, [hook], { input, encoding: 'utf8', timeout: 5000 });
}
function payload(question) {
  return JSON.stringify({ tool_name: 'AskUserQuestion', tool_input: { questions: [{ header: 'Decision', question }] } });
}
function assertAdvisory(result) {
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.hookSpecificOutput?.hookEventName, 'PreToolUse');
  assert.equal(typeof output.hookSpecificOutput?.additionalContext, 'string');
  assert.ok(output.hookSpecificOutput.additionalContext.length > 0);
  assert.equal(output.hookSpecificOutput.permissionDecision, undefined);
  assert.equal(output.decision, undefined);
  assert.notEqual(output.continue, false);
  assert.match(output.hookSpecificOutput.additionalContext, /approval|permission/i);
}

test('legitimate approval about another project’s Docker network is not blocked', () => {
  assertAdvisory(run(payload("May I remove another project's Docker network?")));
});

test('low-level and Playwright questions receive advisory without being blocked', () => {
  for (const question of ['Add the full stop to the fallback text?', 'May the tester run Playwright with an isolated profile?']) {
    assertAdvisory(run(payload(question)));
  }
});

test('mixed routine and safety questions remain answerable', () => {
  const result = run(JSON.stringify({ tool_input: { questions: [
    { question: 'Should I adjust spacing?' },
    { question: 'May I change a production permission?' },
  ] } }));
  assertAdvisory(result);
});

test('empty or malformed payloads fail open without creating an approval decision', () => {
  for (const input of ['', '{', 'null', '{}', '{"tool_input":{"questions":[]}}']) {
    const result = run(input);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
  }
});

test('advisory does not echo potentially sensitive question contents', () => {
  const secret = 'DO_NOT_COPY_PRIVATE_43baad';
  const result = run(payload(`Can I inspect ${secret}?`));
  assertAdvisory(result);
  assert.ok(!result.stdout.includes(secret));
  assert.ok(!result.stderr.includes(secret));
});
