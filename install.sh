#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${HOME}/.claude/skills"

mkdir -p "$TARGET_DIR"

for skill in markangelo-mode markangelo-mode:uiux markangelo-mode:implement markangelo-mode:verify markangelo-mode:devops markangelo-mode:sysops; do
  rm -rf "${TARGET_DIR}/${skill}"
  cp -R "${SCRIPT_DIR}/skills/${skill}" "${TARGET_DIR}/${skill}"
done

chmod +x "${TARGET_DIR}/markangelo-mode/scripts/"*.mjs "${TARGET_DIR}/markangelo-mode/scripts/"*.sh

echo "Installed markangelo-mode skills to ${TARGET_DIR}"
