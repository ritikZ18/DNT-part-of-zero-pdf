const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const fixture = `file://${path.join(__dirname, "fixtures/source-integrity.html")}`;
const candidates = process.env.CHROMIUM_BIN
  ? [process.env.CHROMIUM_BIN]
  : ["chromium", "google-chrome", "chromium-browser", "microsoft-edge"];
let result;
for (const browser of candidates) {
  const attempt = spawnSync(browser, ["--headless", "--no-sandbox", "--disable-gpu", "--dump-dom", fixture], { encoding: "utf8", timeout: 20000 });
  if (attempt.error?.code !== "ENOENT" && attempt.status !== 127) { result = attempt; break; }
}
if (!result) {
  console.log("DNT browser fixture skipped: Chromium is not installed.");
  process.exit(0);
}
assert.equal(result.status, 0, result.stderr || "Chromium fixture failed");
const encoded = result.stdout.match(/<pre id="dnt-result">([^<]+)<\/pre>/)?.[1];
assert.ok(encoded, "browser fixture must emit parsed content");
const data = JSON.parse(encoded.replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
assert.equal(data.duplicateIpLink, 1, "a nested command must be retained once");
assert.equal(data.ordered.type, "ordered-list");
assert.equal(data.ordered.start, 3, "ordered-list numbering must be preserved");
assert.equal(data.ordered.children[0].children[1].technicalType, "shell-command");
assert.equal(data.table.children[1].children[1].links[0].text, "Kubernetes docs");
assert.equal(data.figure.children[0].alt, "Cluster architecture");
assert.equal(data.figure.caption, "Control-plane diagram");
console.log("DNT Chromium fixture passed: nested commands, numbering, table links, image alt text, and caption preserved.");
