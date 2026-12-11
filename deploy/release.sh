#!/bin/sh
# Runs on the VPS (called by CI over SSH). Records settings in release.env, then (re)starts services.
#   ./release.sh TAG=<sha> -- web
set -eu
cd "$(dirname "$0")"

touch release.env
while [ $# -gt 0 ] && [ "$1" != "--" ]; do
  key=${1%%=*}
  sed -i "/^$key=/d" release.env
  echo "$1" >> release.env
  shift
done
[ "${1:-}" = "--" ] && shift

docker compose --env-file release.env up -d --wait "$@"
# Unused images older than a week; newer ones stay around for a quick rollback. Under the same lock as
# the CI's docker load: pruning while another app's image is loading breaks that load ("lease does not exist").
flock /tmp/docker-load.lock docker image prune -af --filter until=168h >/dev/null
