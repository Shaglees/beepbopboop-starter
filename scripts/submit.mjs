// Submits a branch of this repo to beepbopboop and waits for the answer.
//   BEEPBOPBOOP_TOKEN=... node scripts/submit.mjs https://github.com/you/game release
import { setTimeout as sleep } from "node:timers/promises";

const [repoURL, ref] = process.argv.slice(2);
const api = (process.env.BEEPBOPBOOP_API || "https://beepbopboop.fly.dev").replace(/\/+$/, "");
const token = process.env.BEEPBOPBOOP_TOKEN;
const every = Number(process.env.POLL_MS || 5000);

function fail(message) {
  console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : message);
  process.exit(1);
}
if (!token) fail("The repo secret BEEPBOPBOOP_TOKEN is not set. README.md says where it comes from.");

async function call(path, body) {
  const res = await fetch(api + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const sent = await call("/games/submissions", { repo_url: repoURL, ref });
if (sent.status !== 200 && sent.status !== 202)
  fail(`beepbopboop refused the submission: ${sent.data.message || sent.data.error || sent.status}`);

let { game, version } = sent.data;
console.log(`Submitted ${game.name}, commit ${version.commit_sha.slice(0, 7)}.`);

const waiting = new Set(["pending", "checking"]);
let last = "";
const until = Date.now() + 15 * 60_000;
while (waiting.has(version.status) && Date.now() < until) {
  if (version.status !== last) console.log("Checking the files...");
  last = version.status;
  await sleep(every);
  // A blip or a restart on the other side is not an answer.
  const next = await call(`/games/versions/${version.id}`).catch(() => null);
  if (next?.status === 200) ({ game, version } = next.data);
}

switch (version.status) {
  case "approved":
    console.log(`Live: ${api}/posts/${game.post_id}`);
    break;
  case "in_review":
    console.log(`Checks passed. A person has to approve this version before players get it. Follow it here: ${api}/share/games/${version.id}`);
    break;
  case "failed":
    for (const p of version.check_report?.failures ?? []) console.error(`- ${p.message}`);
    fail(`The checks found problems, so the old version stays live. More: ${api}/share/games/${version.id}`);
    break;
  default:
    fail(`This version is ${version.status}, so the old version stays live.`);
}
