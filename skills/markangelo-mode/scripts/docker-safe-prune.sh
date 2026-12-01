#!/usr/bin/env bash
# Safe, non-destructive Docker cleanup for the shared Colima VM.
# Never restarts Colima, never touches running containers, never deletes named volumes.
set -euo pipefail

echo "=== Before safe prune ==="
docker system df || true

echo ""
echo "Pruning stopped containers older than 1h..."
docker container prune -f --filter "until=1h" || true

echo "Pruning anonymous unused volumes (named volumes preserved)..."
docker volume prune -f || true

echo "Pruning dangling images..."
docker image prune -f || true

echo "Pruning unused networks..."
docker network prune -f || true

echo "Pruning build cache older than 24h..."
docker builder prune -f --filter "until=24h" || true

echo ""
echo "=== After safe prune ==="
docker system df || true
