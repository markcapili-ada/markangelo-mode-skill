#!/usr/bin/env node
import { createHash, randomUUID } from 'node:crypto';
import { closeSync, constants, fstatSync, fsyncSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const roles = new Set(['uiux', 'implement', 'verify', 'devops', 'sysops']);
const [command, role, expected, ...extra] = process.argv.slice(2);
const home = process.env.HOME;

function fail(message) { throw new Error(message); }
function hash(content) { return createHash('sha256').update(content).digest('hex'); }
function initial() { return `# Generic learnings — ${role}\n\nExisting standing rules remain in the role skill. No additional entries recorded yet.\n`; }

try {
  if (!home || !isAbsolute(home) || !roles.has(role) || extra.length || !['read', 'update'].includes(command)) {
    fail('Usage: learning-log.mjs read ROLE | update ROLE EXPECTED_SHA256 < revised-markdown');
  }
  if ((command === 'read' && expected !== undefined) || (command === 'update' && !/^[0-9a-f]{64}$/.test(expected ?? ''))) {
    fail('A valid expected SHA-256 is required only for update');
  }
  const dir = join(home, '.claude', 'markangelo-mode', 'learnings');
  const file = join(dir, `${role}.md`);
  const lockFile = join(dir, `${role}.lock`);

  function current() {
    let fd;
    try {
      fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
      if (!fstatSync(fd).isFile()) fail('Learning log must be a regular file');
      return readFileSync(fd, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return initial();
      throw error;
    } finally {
      if (fd !== undefined) closeSync(fd);
    }
  }

  if (command === 'read') {
    const content = current();
    console.log(JSON.stringify({ role, path: file, sha256: hash(content), content }));
  } else {
    const content = readFileSync(0, 'utf8');
    if (!content.trim() || Buffer.byteLength(content, 'utf8') > 16384 || content.includes('\0')) fail('Learning log must be nonempty text under 16 KiB');
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    let lock;
    try { lock = openSync(lockFile, 'wx', 0o600); } catch (error) {
      if (error.code === 'EEXIST') fail('Learning log lock is busy; keep the correction in the handoff and retry after coordination');
      throw error;
    }
    const lockIdentity = fstatSync(lock);
    let tempFile;
    let tempIdentity;
    try {
      if (hash(current()) !== expected) fail('Learning log changed; reread and merge the correction before retrying');
      const candidate = join(dir, `.${role}.${randomUUID()}.tmp`);
      const fd = openSync(candidate, 'wx', 0o600);
      tempFile = candidate;
      try { tempIdentity = fstatSync(fd); writeFileSync(fd, content); fsyncSync(fd); } finally { closeSync(fd); }
      renameSync(tempFile, file);
      tempFile = undefined;
      console.log(JSON.stringify({ role, path: file, sha256: hash(content), updated: true }));
    } finally {
      if (tempFile && tempIdentity) {
        const foundTemp = lstatSync(tempFile);
        if (foundTemp.dev !== tempIdentity.dev || foundTemp.ino !== tempIdentity.ino) fail('Temporary learning file changed; refusing to remove it');
        unlinkSync(tempFile);
      }
      const found = lstatSync(lockFile);
      if (found.dev !== lockIdentity.dev || found.ino !== lockIdentity.ino) fail('Learning log lock changed; refusing to remove it');
      closeSync(lock);
      unlinkSync(lockFile);
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
