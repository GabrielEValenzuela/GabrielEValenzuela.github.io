#!/usr/bin/env node
/**
 * End-to-end QA: serves dist/ with Astro's preview server, runs scripts/verify.mjs
 * against it and always shuts the server down. Requires a prior `npm run build`
 * and `npx playwright install chromium`.
 */
import { preview } from 'astro';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.E2E_PORT ?? 4399);
const server = await preview({ root: process.cwd(), server: { port: PORT }, logLevel: 'error' });

const code = await new Promise((resolve) => {
  const child = spawn(process.execPath, ['scripts/verify.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, BASE_URL: `http://localhost:${PORT}` },
  });
  child.on('exit', (c) => resolve(c ?? 1));
});

await server.stop();
process.exit(code);
