#!/usr/bin/env node
import { execFileSync } from "node:child_process";

const args = new Set(process.argv.slice(2));
const watch = args.has("--watch") || args.has("-w");
const showAll = args.has("--all") || args.has("-a");

function run(cmd, cmdArgs) {
  try {
    return execFileSync(cmd, cmdArgs, {
      encoding: "utf8",
      timeout: 5000,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return "";
  }
}

function parsePaneMeta(paneId) {
  const screen = run("herdr", [
    "agent",
    "read",
    paneId,
    "--source",
    "visible",
    "--format",
    "text",
  ]);
  if (!screen) return { model: "-", pct: null };

  const lines = screen.split("\n").slice(-10).reverse();
  for (const line of lines) {
    // Matches Claude Code status bar e.g.:
    // ~/path  Pro  d8e049a2-3ce  ░░░░░░░░░░ 9%  ...
    const ctxMatch = line.match(/[█▓▒░]+\s+(\d+)%/);
    if (ctxMatch) {
      const pct = Number(ctxMatch[1]);
      const tierMatch = line.match(/\s+(Pro|Plus|Max|Opus|Sonnet|Haiku|Fable|Mythos)\s+/i);
      const model = tierMatch ? tierMatch[1] : "claude";
      return { model, pct };
    }
  }
  return { model: "-", pct: null };
}

function renderBar(pct) {
  if (pct === null || Number.isNaN(pct)) return "[??????????]  n/a";
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = Math.round(clamped / 10);
  const bar = "█".repeat(filled) + "░".repeat(10 - filled);
  const flag = clamped > 75 ? " COMPACT!" : clamped >= 50 ? " watch" : "";
  return `[${bar}] ${String(clamped).padStart(3)}%${flag}`;
}

function pad(str, len) {
  const s = String(str ?? "");
  return s.length > len ? s.slice(0, len - 1) + "…" : s.padEnd(len);
}

function snapshot() {
  const raw = run("herdr", ["agent", "list"]);
  if (!raw) {
    return "Could not query herdr (is Herdr running?).";
  }

  let agents = [];
  try {
    const parsed = JSON.parse(raw);
    agents = parsed?.result?.agents ?? [];
  } catch {
    return "Failed to parse `herdr agent list` output.";
  }

  const focused = agents.find((a) => a.focused);
  const activeWs = focused?.workspace_id ?? null;
  const filtered =
    showAll || !activeWs
      ? agents
      : agents.filter((a) => a.workspace_id === activeWs);

  const now = new Date().toTimeString().slice(0, 8);
  const scopeLabel = showAll ? "all workspaces" : `workspace ${activeWs ?? "current"}`;
  const divider = "─".repeat(78);

  const rows = filtered.map((a) => {
    const { model, pct } = parsePaneMeta(a.pane_id);
    const label = a.terminal_title_stripped || a.pane_id;
    const roleTag = a.focused ? `* ${label}` : `  ${label}`;
    const shownModel = model !== "-" ? model : a.agent;
    return [
      pad(roleTag, 26),
      pad(shownModel, 10),
      pad(a.agent_status || "-", 9),
      pad(renderBar(pct), 26),
      pad(a.pane_id, 7),
    ].join(" ");
  });

  return [
    ` markangelo-mode · Context Monitor (${scopeLabel}) · ${now}`,
    divider,
    ` ${pad("AGENT / TAB", 26)} ${pad("MODEL", 10)} ${pad("STATUS", 9)} ${pad("CONTEXT WINDOW", 26)} PANE`,
    divider,
    ...(rows.length ? rows : [" (no active agents found)"]),
    divider,
    " Thresholds: <50% OK · 50-75% watch · >75% COMPACT!   (* = current tab)",
  ].join("\n");
}

if (watch) {
  const render = () => {
    process.stdout.write("\x1b[2J\x1b[H" + snapshot() + "\n\n [Ctrl+C to quit · refreshing every 3s]\n");
  };
  render();
  setInterval(render, 3000);
} else {
  console.log(snapshot());
}
