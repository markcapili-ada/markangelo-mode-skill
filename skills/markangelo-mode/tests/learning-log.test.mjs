import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/learning-log.mjs', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'markangelo-learning-log-'));
after(() => rmSync(temp, { recursive: true, force: true }));
let n = 0;
function home() { const dir = join(temp, `home-${++n}`); mkdirSync(dir); return dir; }
function run(homeDir, args, input = '') {
  return spawnSync(process.execPath, [script, ...args], { input, encoding: 'utf8', timeout: 5000, env: { ...process.env, HOME: homeDir } });
}
function readLog(homeDir, role) {
  const result = run(homeDir, ['read', role]);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('a missing role log can be read without creating files', () => {
  const h = home(); const result = readLog(h, 'verify');
  assert.match(result.content, /generic learning/i);
  assert.match(result.sha256, /^[0-9a-f]{64}$/);
  assert.equal(existsSync(join(h, '.claude', 'markangelo-mode')), false);
});

test('updates the intended role while preserving other role logs', () => {
  const h = home(); const current = readLog(h, 'uiux');
  const content = '# Generic learning\n\nPrefer concise layouts; preserve accessibility.\n';
  const result = run(h, ['update', 'uiux', current.sha256], content);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readLog(h, 'uiux').content, content);
  assert.match(readLog(h, 'verify').content, /generic learning/i);
  assert.ok(!result.stdout.includes('Prefer concise layouts'));
});

test('a stale concurrent update is rejected without losing the first correction', () => {
  const h = home(); const original = readLog(h, 'implement');
  assert.equal(run(h, ['update', 'implement', original.sha256], '# First learning\n').status, 0);
  const stale = run(h, ['update', 'implement', original.sha256], '# Second learning\n');
  assert.notEqual(stale.status, 0);
  assert.match(stale.stderr, /changed|stale/i);
  assert.equal(readLog(h, 'implement').content, '# First learning\n');
});

test('concurrent writers cannot silently overwrite each other', async () => {
  const h = home(); const initial = readLog(h, 'verify');
  const write = (content) => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, 'update', 'verify', initial.sha256], { env: { ...process.env, HOME: h }, stdio: ['pipe', 'pipe', 'pipe'] });
    child.on('error', reject); child.on('close', resolve); child.stdin.end(content);
  });
  const results = await Promise.all([write('# First correction\n'), write('# Second correction\n')]);
  assert.equal(results.filter((code) => code === 0).length, 1);
  assert.ok(['# First correction\n', '# Second correction\n'].includes(readLog(h, 'verify').content));
});

test('an existing role lock blocks updates without altering the log', () => {
  const h = home(); const original = readLog(h, 'sysops');
  const dir = join(h, '.claude', 'markangelo-mode', 'learnings'); mkdirSync(dir, { recursive: true });
  const lock = join(dir, 'sysops.lock'); writeFileSync(lock, 'another writer');
  const result = run(h, ['update', 'sysops', original.sha256], '# A learning\n');
  assert.notEqual(result.status, 0); assert.match(result.stderr, /lock|busy/i);
  assert.equal(readFileSync(lock, 'utf8'), 'another writer');
  assert.equal(readLog(h, 'sysops').content, original.content);
});

test('invalid roles, missing digests, empty and oversized content are refused', () => {
  const h = home(); const original = readLog(h, 'devops');
  for (const [args, input] of [
    [['read', '../../escape'], ''],
    [['update', 'devops', ''], '# Item\n'],
    [['update', 'devops', original.sha256], ''],
    [['update', 'devops', original.sha256], 'x'.repeat(20000)],
  ]) {
    assert.notEqual(run(h, args, input).status, 0);
  }
  assert.equal(readLog(h, 'devops').content, original.content);
});

test('a symlinked log is refused even if its target matches the expected digest', () => {
  const h = home();
  const dir = join(h, '.claude', 'markangelo-mode', 'learnings'); mkdirSync(dir, { recursive: true });
  const other = join(h, 'keep.txt'); writeFileSync(other, 'keep me');
  symlinkSync(other, join(dir, 'uiux.md'));
  const matchingDigest = createHash('sha256').update('keep me').digest('hex');
  const result = run(h, ['update', 'uiux', matchingDigest], '# Replace\n');
  assert.notEqual(result.status, 0);
  assert.equal(readFileSync(other, 'utf8'), 'keep me');
});
