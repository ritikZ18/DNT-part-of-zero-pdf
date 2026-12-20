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
load("reader/technical-classifier.js");
load("reader/semantic-detector.js");
load("reader/content-parser.js");
load("reader/layout-assessor.js");
load("reader/source-mapper.js");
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

const nanoProse = "The section on the right displays Modified, and it is slightly clearer.";
const nanoProseTokens = DNT.semanticDetector.detect(nanoProse);
assert.equal(nanoProseTokens.some((item) => item.text.toLowerCase() === "gh"), false, "gh must not match inside right or slightly");
const githubCliTokens = DNT.semanticDetector.detect("Run gh repo view to inspect the repository.");
assert.ok(githubCliTokens.some((item) => item.kind === "command" && item.text.startsWith("gh")), "standalone gh should remain a command");

assert.equal(DNT.semanticDetector.describeToken({ text: "^G", kind: "key" }), "^G means Ctrl+G in this documentation");
assert.equal(DNT.semanticDetector.describeToken({ text: "M-V", kind: "key" }), "M-V means Alt+V (the Meta key shortcut)");
const shortcutMarkup = DNT.readerRenderer.inlineMarkup({
  originalText: "Press ^G for help.",
  annotations: [{ text: "^G", kind: "key", start: 6, end: 8 }]
});
assert.match(shortcutMarkup, /title="\^G means Ctrl\+G in this documentation"/);
assert.match(shortcutMarkup, /aria-label="\^G means Ctrl\+G in this documentation"/);

const picoSentence = DNT.semanticDetector.detect("Hard-Wrap Unlike Pico, nano does not automatically wrap the line during typing.");
assert.equal(picoSentence.some((item) => item.kind === "command" && /Unlike Pico/i.test(item.text)), false, "command detection must not swallow following prose");

for (const sentence of [
  "Go through the following steps.",
  "Make your choice before continuing.",
  "The cat is shown in the example.",
  "Set theory is outside this guide.",
  "The node represents a concept.",
  "Mount Everest is tall.",
  "Although more memory is needed to boot."
]) {
  assert.equal(DNT.semanticDetector.detect(sentence).some((item) => item.kind === "command"), false, `ordinary prose must not become a command: ${sentence}`);
}
assert.ok(DNT.semanticDetector.detect("Run go test ./...").some((item) => item.kind === "command"), "an explicit action should retain a Go command");
assert.ok(DNT.semanticDetector.detect("Execute make build").some((item) => item.kind === "command"), "an explicit action should retain a Make command");

const fakePre = (classes = []) => ({ classList: classes, querySelector: () => null });
assert.equal(DNT.contentParser.classifyTechnicalBlock("$ pacman -Syu", fakePre()), "shell-command");
assert.equal(DNT.contentParser.classifyTechnicalBlock("LANG=en_US.UTF-8", fakePre()), "configuration");
assert.equal(DNT.contentParser.classifyTechnicalBlock("/etc/locale.conf", fakePre()), "file-path");
assert.equal(DNT.contentParser.classifyTechnicalBlock('{"enabled":true}', fakePre()), "json");
assert.equal(DNT.contentParser.classifyTechnicalBlock("[network]", fakePre()), "ini");
assert.equal(DNT.contentParser.classifyTechnicalBlock("[not valid json", fakePre()), "preformatted");
assert.equal(DNT.contentParser.classifyTechnicalBlock("apiVersion: v1\nkind: Pod", fakePre()), "yaml");
for (const command of ["# ip link", "# fdisk -l", "# timedatectl", "# locale-gen", "Get-ChildItem C:\\"]) {
  assert.equal(DNT.contentParser.classifyTechnicalBlock(command, fakePre()), "shell-command", `${command} should be executable shell syntax`);
}
assert.equal(DNT.contentParser.classifyTechnicalBlock("NAME STATUS AGE", fakePre()), "terminal-output");
assert.equal(DNT.contentParser.classifyTechnicalBlock("def main():\n  pass", fakePre(["language-python"])), "source-code");
assert.equal(DNT.priorityEngine.classify({ ...block("Diagram", "image"), image: { src: "diagram.png" } }).priority, "P2");
assert.equal(DNT.priorityEngine.classify({ ...block("Install dependencies", "list"), ast: { type: "ordered-list", children: [] } }).priority, "P1");
const configurationMarkup = DNT.readerRenderer.blockMarkup({
  ...block("LANG=en_US.UTF-8", "technical-block"),
  priority: "P2", technicalType: "configuration", annotations: [], semanticProfile: {}, sourceUrl: "https://example.com/docs"
});
assert.match(configurationMarkup, /Configuration value/);
assert.doesNotMatch(configurationMarkup, /Run in terminal/);

for (const word of ["Dockerfile", "Golang", "Catalog", "Mountains", "GitHub"]) {
  assert.equal(DNT.semanticDetector.detect(word).some((item) => item.kind === "command"), false, `${word} must respect the right command boundary`);
}
for (const sentence of [
  "Use the mouse and go through the menu.",
  "Please use this form to make your choice.",
  "Open the window and watch the cat."
]) {
  assert.equal(DNT.semanticDetector.detect(sentence).some((item) => item.kind === "command"), false, `weak action context is not command evidence: ${sentence}`);
}

const nestedListAst = {
  type: "ordered-list", start: 1, children: [
    { type: "list-item", children: [
      { type: "text", text: "Check network interfaces" },
      { type: "technical-block", technicalType: "shell-command", text: "ip link" }
    ] },
    { type: "list-item", children: [{ type: "text", text: "Verify connectivity" }] }
  ]
};
const nestedMarkup = DNT.readerRenderer.structuredMarkup(nestedListAst);
assert.match(nestedMarkup, /<ol>/);
assert.match(nestedMarkup, /Check network interfaces/);
assert.match(nestedMarkup, /<pre><code>ip link<\/code><\/pre>/);
assert.equal((nestedMarkup.match(/ip link/g) || []).length, 1, "nested commands render once without being dropped");
const tableMarkup = DNT.readerRenderer.structuredMarkup({
  type: "table", children: [{ type: "table-row", children: [{ type: "table-cell", text: "Docs", links: [{ text: "Open", href: "https://example.com" }] }] }]
});
assert.match(tableMarkup, /<table>/);
assert.match(tableMarkup, /href="https:\/\/example\.com"/);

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
assert.equal(manifest.version, "1.4.0.2");
assert.ok(manifest.content_scripts[0].js.includes("reader/technical-classifier.js"));
assert.ok(manifest.content_scripts[0].js.includes("performance/task-scheduler.js"));
assert.ok(manifest.content_scripts[0].js.includes("reader/semantic-detector.js"));
assert.ok(manifest.content_scripts[0].js.includes("reader/layout-assessor.js"));

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const screenshotPaths = [
  "docs/screenshots/archwiki-companion.webp",
  "docs/screenshots/archwiki-reader-overview.webp",
  "docs/screenshots/archwiki-command-mode.webp",
  "docs/screenshots/nano-original.webp",
  "docs/screenshots/nano-essentials-sepia.webp",
  "docs/screenshots/nano-shortcuts-sepia.webp"
];
for (const screenshot of screenshotPaths) {
  assert.ok(readme.includes(screenshot), `README should present ${screenshot}`);
  const bytes = fs.readFileSync(path.join(root, screenshot));
  assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF", `${screenshot} should be a WebP asset`);
  assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP", `${screenshot} should have a WebP signature`);
}
assert.match(readme, /v1\.4\.0-experimental\.[12]/, "README should reserve future experiments for pre-release tags");

console.log("DNT tests passed: README gallery assets and experimental policy, Nano gh-boundary, shortcut tooltips, token alignment, ArchWiki, adaptive decisions, 8 documentation families, priority, modes, search, hashing, and manifest.");
