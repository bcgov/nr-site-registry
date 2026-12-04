#!/bin/sh
# Compose entrypoint for the Site Registry UI: the app plus GraphQL codegen.
# Line endings must stay LF.

set -eu

node_major=$(node -p "process.versions.node.split('.')[0]")
installed_node=$(cat node_modules/.node-version 2>/dev/null || true)

if [ ! -x node_modules/.bin/react-scripts ] \
  || ! cmp -s package-lock.json node_modules/.package-lock.json \
  || [ "$installed_node" != "$node_major" ]; then
  echo "Installing npm dependencies"
  npm ci
  cp package-lock.json node_modules/.package-lock.json
  printf '%s\n' "$node_major" > node_modules/.node-version
fi

schema_url="${CODEGEN_SCHEMA_URL:-http://host.docker.internal:4007/graphql}"

run_codegen() {
  until node -e "
    const http = require('http');
    const target = new URL(process.argv[1]);
    const body = JSON.stringify({ query: '{__typename}' });
    const req = http.request({
      hostname: target.hostname,
      port: target.port,
      path: target.pathname,
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': Buffer.byteLength(body)
      }
    }, (res) => {
      res.resume();
      process.exit(0);
    });
    req.on('error', () => process.exit(1));
    req.write(body);
    req.end();
  " "$schema_url"; do
    echo "Waiting for GraphQL schema at ${schema_url}"
    sleep 2
  done
  exec npm run codegen -- --watch
}

if [ "${1:-}" = "codegen" ]; then
  run_codegen
fi

exec npx concurrently -n app,codegen \
  "npx react-scripts start" \
  "sh scripts/docker-dev.sh codegen"
