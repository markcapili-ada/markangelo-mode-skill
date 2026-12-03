#!/usr/bin/env node
import { accessSync, constants, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function executable(file) {
  try {
    accessSync(file, constants.X_OK);
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

const dirs = (process.env.PATH ?? '').split(':');
const head = dirs.map((dir) => join(dir || process.cwd(), 'head')).find(executable) ?? null;
const systemHead = '/usr/bin/head';
const matchesSystem = head === null ? null : head === systemHead;
const result = {
  head: {
    resolved: head,
    matchesSystem,
    advice: matchesSystem === true ? 'System head is first on PATH.' : 'Prefer the file-reading tool; verify any PATH-selected head before using it.',
  },
  zsh: { available: false, unbracedChangesRef: null, bracedPreservesRef: null },
  limitations: 'PATH lookup does not inspect aliases or shell functions; no head command was executed.',
};

if (executable('/bin/zsh')) {
  result.zsh.available = true;
  const check = spawnSync('/bin/zsh', ['-f', '-c', 'R=markangelo-probe; printf "%s\\n" "$R:apps/file" "${R}:apps/file"'], { encoding: 'utf8', timeout: 3000 });
  if (!check.error && check.status === 0) {
    const lines = check.stdout.trimEnd().split('\n');
    if (lines.length >= 2) {
      const [unbraced, braced] = lines.slice(-2);
      result.zsh.unbracedChangesRef = unbraced !== 'markangelo-probe:apps/file';
      result.zsh.bracedPreservesRef = braced === 'markangelo-probe:apps/file';
    }
  }
}

console.log(JSON.stringify(result, null, 2));
