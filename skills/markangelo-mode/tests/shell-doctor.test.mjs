import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { accessSync, constants, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/shell-doctor.mjs', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'markangelo-shell-doctor-'));
after(() => rmSync(temp, { recursive: true, force: true }));
function run(pathValue) {
  const result = spawnSync(process.execPath, [script], { encoding: 'utf8', env: { ...process.env, PATH: pathValue }, timeout: 10000 });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('detects a shadowing head without executing it', () => {
  const marker = join(temp, 'executed');
  const fake = join(temp, 'head');
  writeFileSync(fake, `#!/bin/sh\n: > '${marker}'\n`, { mode: 0o755 });
  const output = run(temp);
  assert.equal(output.head.resolved, fake);
  assert.equal(output.head.matchesSystem, false);
  assert.equal(existsSync(marker), false);
  assert.match(output.head.advice, /verify|read/i);
});

test('reports a missing head rather than assuming a system binary', () => {
  const output = run('');
  assert.equal(output.head.resolved, null);
  assert.equal(output.head.matchesSystem, null);
});

test('recognizes the system head when it is first on PATH', () => {
  accessSync('/usr/bin/head', constants.X_OK);
  const output = run('/usr/bin');
  assert.equal(output.head.resolved, '/usr/bin/head');
  assert.equal(output.head.matchesSystem, true);
});

test('checks the zsh colon trap without exposing a working directory', { skip: !existsSync('/bin/zsh') }, () => {
  const output = run('/usr/bin:/bin');
  assert.equal(output.zsh.available, true);
  assert.equal(output.zsh.unbracedChangesRef, true);
  assert.equal(output.zsh.bracedPreservesRef, true);
  assert.ok(!JSON.stringify(output.zsh).includes(process.cwd()));
});
