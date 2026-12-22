#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for name in "$@"; do venv/bin/python bake.py "$name" "${SPP:-16}"; done
node pack.mjs out ../../public/block "$@"
venv/bin/python webp.py "$@"
