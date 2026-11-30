#!/usr/bin/env bash
set -euo pipefail
bytes="${1:-48}"
command -v openssl >/dev/null 2>&1 || { echo "openssl is required" >&2; exit 1; }
openssl rand -hex "$bytes"
