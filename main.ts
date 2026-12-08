// Entry program for the make.fun "Quote the Launch" X-post bounty (Node 22, stdlib only).
//
// The entry is the X post itself: an agent-made picture about the make.fun launch,
// posted from a public X account with #LaunchPost and one of the account's play codes
// in its text. POST.json at this repository's root names that post's address, and
// this program's only job is to copy POST.json to /output/POST.json, where the
// house's gate reads it. Nothing this program writes about the post is scored:
// the house reads the post's counts from X itself.
//
// Local run (from this repository's root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(BOT_DIR, "POST.json");

// Read and validate POST.json first so a malformed file fails loudly instead of
// silently copying a broken entry into /output.
const raw = readFileSync(source, "utf8");
const parsed = JSON.parse(raw) as unknown;
if (typeof parsed !== "object" || parsed === null || typeof (parsed as { url?: unknown }).url !== "string") {
  console.error("POST.json must be a JSON object with a string \"url\" field.");
  process.exit(1);
}
const url = (parsed as { url: string }).url;
// The gate only accepts an X post address: https://x.com/<handle>/status/<id>
// (or twitter.com, with an optional www./mobile. prefix, or /i/web/status/<id>;
// a query or fragment after it is read past). A placeholder such as
// REPLACE_WITH_POST_ID is not a post, so refuse it here.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)\/?([?#].*)?$/;
if (!POST_URL.test(url)) {
  console.error(`POST.json url is not an X post address: ${url}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, join(OUTPUT_DIR, "POST.json"));
