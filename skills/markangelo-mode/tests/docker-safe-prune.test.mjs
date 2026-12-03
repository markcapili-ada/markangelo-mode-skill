import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('../scripts/docker-safe-prune.sh', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'markangelo-owned-cleanup-test-'));
const bin = join(temp, 'bin');
mkdirSync(bin);
writeFileSync(join(bin, 'docker'), `#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(process.env.FAKE_DOCKER_LOG, JSON.stringify(args) + '\\n');
const state = JSON.parse(fs.readFileSync(process.env.FAKE_DOCKER_STATE, 'utf8'));
const command = args[0] === '--host' ? args.slice(2) : args;
if (process.env.FAKE_DOCKER_FAILURE === command.join(' ')) {
  process.stderr.write('daemon unavailable\\n'); process.exit(1);
}
if (command[0] === 'inspect' && command[1] === '--type') {
  const [type, id] = [command[2], command[3]];
  const item = state[type]?.[id];
  if (!item) { process.stderr.write('Error: No such ' + type + ': ' + id + '\\n'); process.exit(1); }
  process.stdout.write(JSON.stringify([item]));
  if (process.env.FAKE_REASSIGN_ON_INSPECT === id && type === 'container') {
    item.Config.Labels['com.markangelo.run-id'] = 'different-run';
    fs.writeFileSync(process.env.FAKE_DOCKER_STATE, JSON.stringify(state));
  }
  process.exit(0);
}
if (command[0] === 'rm' || (command[0] === 'network' && command[1] === 'rm')) {
  const type = command[0] === 'rm' ? 'container' : 'network';
  const id = command.at(-1);
  if (!process.env.FAKE_IGNORE_REMOVAL) delete state[type][id];
  fs.writeFileSync(process.env.FAKE_DOCKER_STATE, JSON.stringify(state));
  process.stdout.write(id + '\\n'); process.exit(0);
}
process.stderr.write('Unsupported fake command\\n'); process.exit(1);
`, { mode: 0o755 });

const containerId = 'a'.repeat(64);
const networkId = 'b'.repeat(64);
const otherId = 'c'.repeat(64);
const labels = {
  'com.markangelo.managed': 'true',
  'com.markangelo.run-id': 'run-42',
  'com.markangelo.disposable': 'true',
};
const stopped = (id, extra = {}) => ({
  Id: id, Config: { Labels: { ...labels, ...extra } },
  State: { Running: false, Status: 'exited' },
});
const network = (id, containers = {}) => ({ Id: id, Labels: labels, Containers: containers });

let number = 0;
function invoke(args, { state = {}, env = {} } = {}) {
  const prefix = join(temp, `case-${++number}`);
  const stateFile = `${prefix}.json`;
  const log = `${prefix}.log`;
  const home = join(temp, 'home');
  writeFileSync(stateFile, JSON.stringify({ container: {}, network: {}, ...state }));
  const childEnv = { ...process.env, HOME: home, PATH: `${bin}:${process.env.PATH}`,
    DOCKER_HOST: `unix://${home}/.colima/default/docker.sock`,
    FAKE_DOCKER_LOG: log, FAKE_DOCKER_STATE: stateFile, ...env };
  delete childEnv.DOCKER_CONTEXT;
  if ('DOCKER_CONTEXT' in env) childEnv.DOCKER_CONTEXT = env.DOCKER_CONTEXT;
  const result = spawnSync('/bin/bash', [script, ...args], { encoding: 'utf8', env: childEnv, timeout: 30000 });
  const calls = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse) : [];
  const finalState = JSON.parse(readFileSync(stateFile, 'utf8'));
  return { ...result, calls, finalState };
}

const target = ['--run-id', 'run-42', '--container', containerId];
const owned = { container: { [containerId]: stopped(containerId) } };
const operations = (calls) => calls.map((args) => args[0] === '--host' ? args.slice(2) : args);
const removals = (calls) => operations(calls).filter((args) => args[0] === 'rm' || (args[0] === 'network' && args[1] === 'rm'));

test('no arguments refuse cleanup without contacting Docker', () => {
  const r = invoke([]);
  assert.notEqual(r.status, 0);
  assert.deepEqual(r.calls, []);
});

test('preview inspects the owned resource but never deletes or prunes', () => {
  const r = invoke(target, { state: owned });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(operations(r.calls).some((args) => args[0] === 'inspect'));
  assert.deepEqual(removals(r.calls), []);
  assert.ok(operations(r.calls).every((args) => !args.includes('prune')));
  assert.ok(r.finalState.container[containerId]);
});

test('apply removes only specified run-owned stopped container and empty network', () => {
  const state = { container: { [containerId]: stopped(containerId), [otherId]: stopped(otherId) }, network: { [networkId]: network(networkId) } };
  const r = invoke([...target, '--network', networkId, '--apply'], { state });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.finalState.container[containerId], undefined);
  assert.equal(r.finalState.network[networkId], undefined);
  assert.ok(r.finalState.container[otherId]);
  assert.deepEqual(removals(r.calls), [['rm', containerId], ['network', 'rm', networkId]]);
});

test('foreign or unlabelled targets abort the entire batch before any removal', () => {
  for (const invalid of [stopped(otherId, { 'com.markangelo.run-id': 'another-run' }), stopped(otherId, { 'com.markangelo.disposable': '' })]) {
    const state = { container: { [containerId]: stopped(containerId), [otherId]: invalid } };
    const r = invoke([...target, '--container', otherId, '--apply'], { state });
    assert.notEqual(r.status, 0);
    assert.deepEqual(removals(r.calls), []);
    assert.ok(r.finalState.container[containerId]);
  }
});

test('running containers and attached networks are never removed', () => {
  const live = stopped(containerId); live.State = { Running: true, Status: 'running' };
  const a = invoke([...target, '--apply'], { state: { container: { [containerId]: live } } });
  assert.notEqual(a.status, 0); assert.deepEqual(removals(a.calls), []);
  const b = invoke(['--run-id', 'run-42', '--network', networkId, '--apply'], { state: { network: { [networkId]: network(networkId, { connected: {} }) } } });
  assert.notEqual(b.status, 0); assert.deepEqual(removals(b.calls), []);
});

test('unknown, malformed, volume, or missing target arguments fail before Docker', () => {
  for (const args of [['--apply'], ['--run-id', 'run-42', '--volume', containerId, '--apply'], ['--run-id', '../bad', '--container', containerId], ['--run-id', 'run-42', '--container', 'short-id']]) {
    const r = invoke(args);
    assert.notEqual(r.status, 0); assert.deepEqual(r.calls, []);
  }
});

test('unexpected Docker host or context fails before Docker is contacted', () => {
  for (const env of [{ DOCKER_HOST: 'tcp://localhost:2375' }, { DOCKER_CONTEXT: 'some-other-context' }]) {
    const r = invoke([...target, '--apply'], { state: owned, env });
    assert.notEqual(r.status, 0); assert.deepEqual(r.calls, []);
  }
});

test('Docker inspection or removal errors are surfaced and never reported as success', () => {
  for (const failed of [`inspect --type container ${containerId}`, `rm ${containerId}`]) {
    const r = invoke([...target, '--apply'], { state: owned, env: { FAKE_DOCKER_FAILURE: failed } });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /daemon unavailable/);
    assert.ok(r.finalState.container[containerId]);
  }
});

test('ownership is rechecked when state changes after preflight', () => {
  const r = invoke([...target, '--apply'], { state: owned, env: { FAKE_REASSIGN_ON_INSPECT: containerId } });
  assert.notEqual(r.status, 0);
  assert.deepEqual(removals(r.calls), []);
  assert.ok(r.finalState.container[containerId]);
});

test('successful removal commands do not pass if the resource is still present', () => {
  const r = invoke([...target, '--apply'], { state: owned, env: { FAKE_IGNORE_REMOVAL: '1' } });
  assert.notEqual(r.status, 0);
  assert.ok(r.finalState.container[containerId]);
});

test('a partial failure stops, reports failure, and preserves remaining resources', () => {
  const state = { container: { [containerId]: stopped(containerId) }, network: { [networkId]: network(networkId) } };
  const r = invoke([...target, '--network', networkId, '--apply'], { state, env: { FAKE_DOCKER_FAILURE: `network rm ${networkId}` } });
  assert.notEqual(r.status, 0);
  assert.equal(r.finalState.container[containerId], undefined);
  assert.ok(r.finalState.network[networkId]);
  assert.match(r.stderr, /daemon unavailable/);
});

test('a previously removed exact target is safely treated as already absent', () => {
  const r = invoke([...target, '--apply']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(removals(r.calls), []);
});
