// Zen must be loaded before anything else so it can instrument http and express.
const Zen = require("@aikidosec/firewall");

const http = require("http");
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const UPSTREAM = process.env.UPSTREAM || "http://homeassistant:8123";
const PORT = Number(process.env.PORT || 8080);

const app = express();
app.disable("x-powered-by");

// Local liveness check; never forwarded to Home Assistant.
app.get("/_zen_shield/health", (req, res) => res.json({ ok: true }));

// Zen request middleware: IP/country/bot/threat-actor blocking and rate limiting.
// No body parser is registered, so request bodies stream to Home Assistant untouched.
Zen.addExpressMiddleware(app);

const proxy = createProxyMiddleware({
  target: UPSTREAM,
  changeOrigin: false, // keep the original Host header for HA
  xfwd: true, // add X-Forwarded-For/Proto/Host so HA sees the real client
  ws: false, // upgrades are handled explicitly below
  proxyTimeout: 0, // event streams and long polls stay open
  on: {
    error(err, req, res) {
      console.error(`[zen-shield] upstream error: ${err.message}`);
      if (res && typeof res.writeHead === "function" && !res.headersSent) {
        res.writeHead(502, { "Content-Type": "text/plain" });
        res.end("Home Assistant is unreachable");
      } else if (res && typeof res.destroy === "function") {
        res.destroy();
      }
    },
  },
});

app.use(proxy);

const server = http.createServer(app);

// WebSocket upgrades (/api/websocket) bypass Express, so Zen's middleware does not see them.
// Forward them as-is; Home Assistant's own auth and ip_ban still apply.
server.on("upgrade", (req, socket, head) => {
  proxy.upgrade(req, socket, head);
});

server.listen(PORT, () => {
  console.log(`[zen-shield] listening on :${PORT}, upstream ${UPSTREAM}`);
});
