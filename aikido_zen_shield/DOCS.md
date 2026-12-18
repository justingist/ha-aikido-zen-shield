# Aikido Zen Shield

A small reverse proxy that sits in front of Home Assistant. Aikido Zen runs inside the proxy, so Zen can block traffic before it reaches Home Assistant.

## What it protects against (and what it doesn't)

Zen is an in-app firewall: it protects the program it runs inside. Here that program is the proxy, not Home Assistant Core. Zen does not support aiohttp, the web framework Core uses, and an app can't modify Core anyway.

**This works at the edge:**

- Blocking known threat actors and bots (lists in the Aikido dashboard)
- Country allow and block lists
- Blocking IPs you choose
- Rate limiting routes such as `/auth/login_flow` (set up in the dashboard)
- Attack wave detection (scanners probing many paths)
- A dashboard listing which Home Assistant routes are actually being hit

**This doesn't work here:** SQL, shell or path-traversal *sink* detection. Those attacks would reach code inside Home Assistant, which Zen can't see.

**WebSockets:** `/api/websocket` upgrades are passed straight through, so Zen's blocking doesn't apply to them. Home Assistant's own auth and `ip_ban_enabled` still apply. Most attacks start with HTTP requests (login flow, probing), and those are covered.

You need an Aikido account and a Zen token for the dashboard features. Without a token, Zen runs locally with no rules.

## Setup

1. Install the app, set `aikido_token`, and start it with `block: false` (detection only). Aikido recommends watching for false positives for a while before you turn blocking on.
2. Tell Home Assistant to trust the proxy. Without this, HA rejects the forwarded requests with a 400 error. In `configuration.yaml`:

   ```yaml
   http:
     use_x_forwarded_for: true
     trusted_proxies:
       - 172.30.32.0/23   # Supervisor app network
     ip_ban_enabled: true
     login_attempts_threshold: 5
   ```

   Restart Home Assistant.
3. Send outside traffic to the shield instead of to 8123:
   - **Port forward:** forward your router's external port to host port **8124**. Leave `trust_proxy: false`.
   - **Cloudflare Tunnel app:** point the tunnel service at `http://<app-hostname>:8080`. Set `trust_proxy: true` and `client_ip_header: cf-connecting-ip`.
   - **Nabu Casa:** remote UI connects to Core directly, so it bypasses this shield.
4. Once the dashboard looks clean, set `block: true`.

Close any direct external path to 8123, or attackers can go around the shield.

## Options

| Option | Meaning |
|---|---|
| `aikido_token` | Zen token (`AIK_RUNTIME_…`) |
| `block` | `false` = detect and report only, `true` = block |
| `upstream` | Home Assistant URL, default `http://homeassistant:8123` |
| `trust_proxy` | Trust the client-IP header (only if something sits in front of the shield) |
| `client_ip_header` | Header that holds the real client IP, e.g. `cf-connecting-ip` |
| `debug` | Detailed Zen logs |

Health check: `GET /_zen_shield/health`

## Licence

Zen is AGPL-3.0, with a commercial licence also available. This app is open source under the same licence.
