# Aikido Zen Shield for Home Assistant

A Home Assistant app (formerly called an add-on) that puts an Express reverse proxy, protected by [Aikido Zen](https://github.com/AikidoSec/firewall-node), in front of Home Assistant.

## Install

1. Push this folder to `github.com/justingist/ha-aikido-zen-shield`.
2. In Home Assistant, go to **Settings → Apps → App store → ⋮ → Repositories** and add the repo URL.
3. Install **Aikido Zen Shield**, then follow the app's Documentation tab.

For local testing, copy `aikido_zen_shield/` into `/addons/` on the HA host (Samba or SSH app) and reload the store. It then appears under **Local apps**.

## Layout

```
repository.yaml
aikido_zen_shield/
  config.yaml   options, ports (8080 → host 8124), arch
  build.yaml    HA base images
  Dockerfile    Alpine + Node + npm deps
  run.sh        maps app options to AIKIDO_* env vars
  app/server.js Express + Zen middleware + http-proxy-middleware
  DOCS.md       what it does and doesn't protect, setup
```

Licence: AGPL-3.0-or-later (same as Zen).
