#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

const usage = `Usage: bash docker-safe-prune.sh --run-id ID [--container FULL_ID] [--network FULL_ID]... [--apply]
Preview is the default. --apply removes only explicitly listed, labelled, stopped containers and empty networks.
Volumes, images, caches, databases, and daemon-wide pruning are never removed by this tool.`;

function fail(message) {
  throw new Error(message);
}

function parse(args) {
  const result = { targets: [], apply: false, runId: null };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--apply') {
      if (result.apply) fail('Duplicate --apply');
      result.apply = true;
    } else if (arg === '--run-id') {
      if (result.runId !== null || !args[i + 1]) fail('Provide exactly one run ID');
      result.runId = args[++i];
    } else if (arg === '--container' || arg === '--network') {
      const id = args[++i];
      if (!id || !/^[0-9a-f]{64}$/.test(id)) fail(`${arg} requires a full 64-character Docker ID`);
      result.targets.push({ type: arg.slice(2), id });
    } else {
      fail(`Unknown argument: ${arg}`);
    }
  }
  if (!result.runId || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/.test(result.runId)) fail('A valid --run-id is required');
  if (!result.targets.length) fail('At least one explicit container or network is required');
  if (new Set(result.targets.map(({ type, id }) => `${type}:${id}`)).size !== result.targets.length) fail('Duplicate target');
  return result;
}

function main() {
  if (process.argv.length === 3 && process.argv[2] === '--help') {
    console.log(usage);
    return;
  }
  const { runId, targets, apply } = parse(process.argv.slice(2));
  const home = process.env.HOME;
  const host = home && `unix://${home}/.colima/default/docker.sock`;
  if (!host || process.env.DOCKER_HOST !== host || process.env.DOCKER_CONTEXT) {
    fail('Refusing ambiguous Docker target: DOCKER_HOST must be the default Colima socket and DOCKER_CONTEXT must be unset');
  }

  function docker(args) {
    const result = spawnSync('docker', ['--host', host, ...args], { encoding: 'utf8', timeout: 10000 });
    if (result.error) fail(`Docker command failed or timed out: ${result.error.message}`);
    return result;
  }

  function inspect(target) {
    const result = docker(['inspect', '--type', target.type, target.id]);
    if (result.status !== 0) {
      const error = (result.stderr || '').trim();
      if (error === `Error: No such ${target.type}: ${target.id}` || error === `Error: No such object: ${target.id}`) return null;
      fail(`Docker inspection failed for ${target.type} ${target.id}: ${error || `exit ${result.status}`}`);
    }
    let data;
    try { data = JSON.parse(result.stdout); } catch { fail(`Invalid Docker inspection JSON for ${target.id}`); }
    if (!Array.isArray(data) || data.length !== 1 || data[0]?.Id !== target.id) fail(`Unexpected Docker inspection result for ${target.id}`);
    return data[0];
  }

  function validate(target, data) {
    const labels = target.type === 'container' ? data.Config?.Labels : data.Labels;
    if (labels?.['com.markangelo.managed'] !== 'true' ||
        labels?.['com.markangelo.disposable'] !== 'true' ||
        labels?.['com.markangelo.run-id'] !== runId) {
      fail(`Ownership or disposable labels do not match for ${target.type} ${target.id}`);
    }
    if (target.type === 'container' && (data.State?.Running !== false || !['exited', 'dead'].includes(data.State?.Status))) {
      fail(`Container is not safely stopped: ${target.id}`);
    }
    if (target.type === 'network' && (!data.Containers || typeof data.Containers !== 'object' || Array.isArray(data.Containers) || Object.keys(data.Containers).length)) {
      fail(`Network is not confirmed empty: ${target.id}`);
    }
  }

  for (const target of targets) {
    const data = inspect(target);
    if (data) validate(target, data);
  }
  for (const target of targets) {
    const data = inspect(target);
    if (!data) {
      console.log(`Already absent: ${target.type} ${target.id}`);
      continue;
    }
    validate(target, data);
    if (!apply) {
      console.log(`Preview: ${target.type} ${target.id} (run ${runId})`);
      continue;
    }
    const args = target.type === 'container' ? ['rm', target.id] : ['network', 'rm', target.id];
    const result = docker(args);
    if (result.status !== 0) fail(`Docker removal failed for ${target.type} ${target.id}: ${(result.stderr || '').trim() || `exit ${result.status}`}`);
    if (inspect(target) !== null) fail(`Removal did not remove ${target.type} ${target.id}`);
    console.log(`Removed and verified absent: ${target.type} ${target.id}`);
  }
}

try {
  main();
} catch (error) {
  console.error(`${error.message}\n${usage}`);
  process.exitCode = 1;
}
