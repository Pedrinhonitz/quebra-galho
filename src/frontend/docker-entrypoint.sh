#!/bin/sh
set -e

if [ ! -f node_modules/.yarn-integrity ]; then
  echo "Installing frontend dependencies..."
  yarn install --frozen-lockfile
fi

exec "$@"
