#!/bin/sh
set -eu
umask 077
until /usr/bin/curl -fs --max-time 3 http://127.0.0.1:3000/api/v1/version >/dev/null; do
  sleep 10
done
if [ ! -S "${DOCKER_HOST#unix://}" ]; then
  /usr/bin/open -gj -a Docker
fi
exec ../gitea-runner -c config.yaml daemon
