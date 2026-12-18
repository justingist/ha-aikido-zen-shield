#!/usr/bin/with-contenv bashio
# shellcheck shell=bash
set -e

TOKEN="$(bashio::config 'aikido_token')"
if bashio::var.has_value "${TOKEN}"; then
    export AIKIDO_TOKEN="${TOKEN}"
else
    bashio::log.warning "No Aikido token set: Zen runs locally only (no dashboard, no rate-limit rules, no bot/IP lists)."
fi

if bashio::config.true 'block'; then
    export AIKIDO_BLOCK=true
    bashio::log.info "Zen is in BLOCKING mode."
else
    export AIKIDO_BLOCK=false
    bashio::log.info "Zen is in detection-only mode (block: false)."
fi

if bashio::config.true 'trust_proxy'; then
    export AIKIDO_TRUST_PROXY=true
else
    export AIKIDO_TRUST_PROXY=false
fi

if bashio::config.has_value 'client_ip_header'; then
    export AIKIDO_CLIENT_IP_HEADER="$(bashio::config 'client_ip_header')"
fi

if bashio::config.true 'debug'; then
    export AIKIDO_DEBUG=true
fi

export UPSTREAM="$(bashio::config 'upstream')"
export PORT=8080

bashio::log.info "Proxying :8124 -> ${UPSTREAM}"
exec node /app/server.js
