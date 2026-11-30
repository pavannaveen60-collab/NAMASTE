#!/bin/sh
set -e

if [ "$(id -u)" = "0" ]; then
    chown -R namaste:namaste /data
    exec gosu namaste "$@"
fi

exec "$@"
