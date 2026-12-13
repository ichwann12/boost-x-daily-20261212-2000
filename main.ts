// Boost-X entry: hand the house the list of quote posts.
// The posts themselves are the entry; this program only copies
// POSTS.json into the output directory, byte for byte, every run.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

// Prefer the dedicated output mount; fall back to the bot dir
// only when no output directory was handed to us.
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ??
  process.env.MAKEFUN_BOT_DIR ??
  join(here, "out");

const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must list at least one post");
}
if (parsed.posts.length > 4) {
  throw new Error("POSTS.json may list at most four posts");
}
const seen = new Set<string>();
for (const url of parsed.posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    throw new Error(`not an X post address: ${url}`);
  }
  if (seen.has(url)) {
    throw new Error(`post listed twice: ${url}`);
  }
  seen.add(url);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`copied ${parsed.posts.length} post addresses to ${outDir}`);
