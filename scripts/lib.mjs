// Shared helpers for setup scripts. Plain Node (no dependencies), runs on Node 18+.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export const ENV_FILE = resolve(process.cwd(), ".env.local");

/** Reads .env.local. Variables already set in the shell win, like dotenv. */
export function loadEnv() {
  const env = { ...process.env };
  if (!existsSync(ENV_FILE)) return { env, found: false };
  for (const raw of readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) env[key] = value;
  }
  return { env, found: true };
}

/** Sets KEY=value in .env.local, replacing an existing line or appending one. */
export function writeEnvValue(key, value) {
  const text = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, "utf8") : "";
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  const next = pattern.test(text) ? text.replace(pattern, line) : `${text.replace(/\s*$/, "")}\n${line}\n`;
  writeFileSync(ENV_FILE, next);
}

/** True for values still holding the placeholders from .env.example. */
export const isPlaceholder = (v) => !v || /xxx|your-project-ref|yourdomain\.com/.test(v);

const color = (code) => (s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
export const c = { green: color(32), red: color(31), yellow: color(33), dim: color(2), bold: color(1) };

export function stripeClient(secretKey) {
  return async function stripe(method, path, params) {
    const url = new URL(`https://api.stripe.com/v1/${path}`);
    const init = { method, headers: { Authorization: `Bearer ${secretKey}` } };
    if (params && method === "GET") Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));
    else if (params) {
      init.headers["Content-Type"] = "application/x-www-form-urlencoded";
      init.body = new URLSearchParams(params);
    }
    const res = await fetch(url, init);
    const body = await res.json();
    if (!res.ok) throw new Error(body?.error?.message ?? `Stripe ${res.status}`);
    return body;
  };
}
