#!/bin/sh
# Runs the axe-core audit inside the official Playwright container against
# the site running at http://localhost:8080 (start it with: docker compose up -d).
# The script is piped in on stdin, so no volume mount is needed.
DOCKER=${DOCKER:-docker}
cd "$(dirname "$0")"
$DOCKER run --rm -i --add-host=host.docker.internal:host-gateway \
  mcr.microsoft.com/playwright:v1.49.1-noble \
  sh -c "mkdir /tmp/audit && cd /tmp/audit && npm init -y >/dev/null && npm i --silent playwright@1.49.1 @axe-core/playwright@4.10.1 && cat > a11y-audit.mjs && node a11y-audit.mjs" < a11y-audit.mjs
