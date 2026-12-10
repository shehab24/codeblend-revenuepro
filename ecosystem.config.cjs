// PM2 process file for the VPS. Start with: pm2 start ecosystem.config.cjs
// Environment variables come from .env in this folder (Next.js loads it).
module.exports = {
  apps: [
    {
      name: "codeblend",
      script: "node_modules/next/dist/bin/next",
      // Don't add -H 127.0.0.1: Next.js then fails its own internal requests
      // (it calls "localhost"). Port 3000 is closed by the firewall instead (ufw).
      args: "start -p 3000",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "1G",
      env: { NODE_ENV: "production" },
      time: true,
    },
  ],
};
