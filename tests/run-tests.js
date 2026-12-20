const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({ console, globalThis: {} });
context.globalThis.globalThis = context.globalThis;

function load(relativePath) {
  vm.runInContext(fs.readFileSync(path.join(root, relativePath), "utf8"), context, { filename: relativePath });
}

load("reader/priority-engine.js");
load("reader/journey-builder.js");
load("performance/cache-manager.js");
load("reader/semantic-detector.js");
load("reader/layout-assessor.js");
load("reader/reader-renderer.js");

const DNT = context.globalThis.DNT;
const block = (text, type = "text", tag = "p", order = 0) => ({
  id: `block-${order}`, type, tag, originalText: text, sourceHeading: "Guide",
  sourceUrl: "https://example.com/docs", sourceAnchor: "", modified: false, order
});

const scored = DNT.priorityEngine.score([
  block("Warning: install the required dependency", "callout", "blockquote", 0),
  block("Run the command", "command", "pre", 1),
  block("Background explanation", "text", "p", 2),
  block("Further reading", "text", "p", 3)
]);
assert.deepEqual(Array.from(scored, (item) => item.priority), ["P0", "P1", "P2", "P5"]);
assert.equal(DNT.journeyBuilder.forMode(scored, "essentials").length, 2);
assert.equal(DNT.journeyBuilder.forMode(scored, "commands").length, 2);
assert.equal(DNT.journeyBuilder.search(scored, "background").length, 1);
assert.equal(DNT.cacheManager.hash("same"), DNT.cacheManager.hash("same"));
assert.notEqual(DNT.cacheManager.hash("same"), DNT.cacheManager.hash("different"));
const emphasized = DNT.readerRenderer.inlineMarkup({
  originalText: "Press ^K to cut and ^U to paste.",
  annotations: [{ text: "^K", kind: "command", start: 6, end: 8 }, { text: "^U", kind: "command", start: 20, end: 22 }]
});
assert.match(emphasized, /dnt-inline-command/);
assert.match(emphasized, /\^K/);
const repeatedLetter = DNT.readerRenderer.inlineMarkup({
  originalText: "Press e to edit the selected entry.",
  annotations: [{ text: "e", kind: "key", start: 6, end: 7 }]
});
assert.equal((repeatedLetter.match(/dnt-inline-key/g) || []).length, 1, "single-letter keys must only highlight their source occurrence");

const documentationCases = [
  ["Kubernetes", "Run kubectl apply -f ./pod.yaml with --namespace=demo and KUBECONFIG.", ["command", "flag", "path", "environment"]],
  ["Docker", "Use docker run -it --name web nginx and set DOCKER_HOST.", ["command", "flag", "environment"]],
  ["Go", "Run go mod init example/user/hello, edit go.mod, then set GOBIN.", ["command", "file", "environment"]],
  ["Python", "Execute python -m pip install requests and open app.py.", ["command", "flag", "file"]],
  ["React", "Call useState() inside <Profile /> and pass the onClick prop.", ["api", "component"]],
  ["Node", "Import node:fs and call fs.open() from server.js.", ["package", "api", "file"]],
  ["Prometheus", "Set --config.file=prometheus.yml and --web.listen-address=0.0.0.0:9090.", ["flag", "file"]],
  ["Linux", "Run systemctl restart nginx.service and inspect /etc/nginx/nginx.conf.", ["command", "path", "file"]]
];

for (const [name, text, expectedKinds] of documentationCases) {
  const detected = DNT.semanticDetector.detect(text);
  const kinds = new Set(detected.map((item) => item.kind));
  for (const kind of expectedKinds) assert.ok(kinds.has(kind), `${name} should detect ${kind}: ${JSON.stringify(detected)}`);
}

const modernDocs = DNT.layoutAssessor.decide({
  hasMain: true, hasArticle: true, hasSidebar: true, hasToc: true, readableWidth: true,
  comfortableLineHeight: true, headingCount: 8, codeCount: 12, responsive: true,
  hasBreadcrumbs: true, legacyMarkup: false, tinyText: false, contentTooWide: false
});
assert.equal(modernDocs.mode, "companion");
assert.ok(modernDocs.score >= 55);

const legacyDocs = DNT.layoutAssessor.decide({
  hasMain: false, hasArticle: false, hasSidebar: false, hasToc: false, readableWidth: false,
  comfortableLineHeight: false, headingCount: 1, codeCount: 0, responsive: false,
  hasBreadcrumbs: false, legacyMarkup: true, tinyText: true, contentTooWide: true
});
assert.equal(legacyDocs.mode, "reader");

const archWikiLiveProfile = DNT.layoutAssessor.decide({
  hasMain: true, hasArticle: false, hasSidebar: true, hasToc: true, readableWidth: true,
  comfortableLineHeight: false, headingCount: 27, codeCount: 89, responsive: true,
  hasBreadcrumbs: false, legacyMarkup: false, tinyText: false, contentTooWide: false
});
assert.equal(archWikiLiveProfile.mode, "companion");

const archInstallation = DNT.semanticDetector.detect(
  "Run # pacstrap -K /mnt base linux, then genfstab -U /mnt >> /mnt/etc/fstab. Press Enter, check loadkeys(1), and set LANG=en_US.UTF-8."
);
const archKinds = new Set(archInstallation.map((item) => item.kind));
for (const kind of ["command", "flag", "path", "key", "reference", "environment"]) {
  assert.ok(archKinds.has(kind), `Arch fixture should detect ${kind}: ${JSON.stringify(archInstallation)}`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, "1.3.1");
assert.ok(manifest.content_scripts[0].js.includes("performance/task-scheduler.js"));
assert.ok(manifest.content_scripts[0].js.includes("reader/semantic-detector.js"));
assert.ok(manifest.content_scripts[0].js.includes("reader/layout-assessor.js"));

console.log("DNT tests passed: live-profile ArchWiki regression, adaptive modern/legacy decisions, semantic detection across 8 documentation families, priority, modes, search, hashing, and manifest.");
