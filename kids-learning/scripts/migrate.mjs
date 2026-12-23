// Runs before `next build`. On Vercel production it brings the hosted database up to date.
// Everywhere else (your computer, previews) it does nothing.
import { spawnSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production") process.exit(0);
const raw = process.env.POSTGRES_URL_NON_POOLING;
if (!raw) {
  console.log("migrate: POSTGRES_URL_NON_POOLING is not set, so the database was NOT changed. Run supabase/migrations by hand.");
  process.exit(0);
}
const url = new URL(raw);
url.search = "";
const r = spawnSync("npx", ["supabase", "db", "push", `--remote=${url}`, "--yes"], { encoding: "utf8" });
// The address holds the password: never let it reach the build log.
const hide = (s) => (s ?? "").replaceAll(String(url), "<database>").replaceAll(url.password, "***").replaceAll(decodeURIComponent(url.password), "***");
console.log(hide(r.stdout), hide(r.stderr));
process.exit(r.status ?? 1);
