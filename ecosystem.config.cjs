// voxtn-paperclip-stock — v2026.525.0
// PM2 ecosystem for the stock instance. Invokes the documented CLI entrypoint
// (`paperclipai run`) directly so the launch path stays stock — no bespoke
// loader flags. .env.production keys (parsed at PM2 start time) provide
// authenticated/private mode + paperclip.voxtn.com binding.
const fs = require("fs");

function parseEnvFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const env = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return env;
}

const prodEnv = parseEnvFile("/opt/voxtn-paperclip-stock/.env.production");

module.exports = {
  apps: [
    {
      name: "paperclip-stock",
      cwd: "/opt/voxtn-paperclip-stock",
      script: "/usr/bin/node",
      args: "cli/node_modules/tsx/dist/cli.mjs cli/src/index.ts run --bind loopback",
      user: "paperclip-stock",
      env: { ...prodEnv, HOME: "/var/lib/paperclip-stock" },
      max_memory_restart: "2G",
      error_file: "/var/log/paperclip-stock/error.log",
      out_file: "/var/log/paperclip-stock/out.log",
      merge_logs: true,
      autorestart: true,
      watch: false,
      instances: 1,
      exec_mode: "fork",
    },
  ],
};
