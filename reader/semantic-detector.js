(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  const CLI_TOOLS = [
    "kubectl", "kubeadm", "docker", "dockerd", "docker-compose", "helm", "kind", "minikube",
    "prometheus", "promtool", "go", "gofmt", "python", "python3", "pip", "pip3", "poetry",
    "node", "npm", "npx", "pnpm", "yarn", "git", "gh", "curl", "wget", "ssh", "scp",
    "systemctl", "journalctl", "sudo", "apt", "apt-get", "dnf", "yum", "pacman", "brew",
    "terraform", "tofu", "ansible", "make", "cmake", "cargo", "rustc", "java", "mvn", "gradle",
    "pacman", "pacman-key", "pacstrap", "arch-chroot", "localectl", "loadkeys", "setfont", "timedatectl",
    "lsblk", "fdisk", "mkfs.ext4", "mkfs.fat", "mkswap", "mount", "swapon", "genfstab", "hwclock",
    "locale-gen", "mkinitcpio", "passwd", "umount", "reboot", "rfkill", "iwctl", "mmcli", "ping", "cat", "ln"
  ];
  const ENV_NAMES = ["PATH", "HOME", "SHELL", "PWD", "LANG", "KEYMAP", "GOPATH", "GOBIN", "GOROOT", "KUBECONFIG", "NODE_ENV"];
  const STOP_ENV = new Set(["API", "CLI", "HTTP", "HTTPS", "HTML", "CSS", "JSON", "YAML", "URL", "URI", "CPU", "GPU", "UI", "UX", "DOM", "SQL", "TCP", "UDP", "TLS"]);
  const ACTION_WORDS = /\b(run|execute|install|create|apply|delete|start|stop|restart|open|set|export|invoke|call|pass|use|press|type|configure|build|deploy|import|define|add|remove|copy|cut|paste)\b/i;
  const CONTEXT_REQUIRED_TOOLS = new Set(["go", "make", "cat", "set", "node", "gh", "mount", "ping"]);

  function addMatches(text, regex, kind, output) {
    for (const match of text.matchAll(regex)) {
      const original = match[0];
      const leadingWhitespace = original.length - original.trimStart().length;
      let value = original.trim();
      if (kind === "command") {
        const tokens = value.split(/\s+/);
        const stop = tokens.findIndex((token, index) => index > 0 && /^(?:and|then|with|from|inside|before|after|while|where|which|that|the|a|an|unlike|does|is|are|can|will|would|should|press|check|set|run|use)$/i.test(token));
        if (stop > 0) value = tokens.slice(0, stop).join(" ");
      }
      value = value.replace(/[,.]$/, "");
      if (value.length > 1) output.push({ text: value, kind, start: match.index + leadingWhitespace, end: match.index + leadingWhitespace + value.length });
    }
  }

  function classifyToken(value, tag = "code") {
    if (tag === "kbd") return "key";
    if (/^(?:\^\^|\^[A-Za-z]|M-[A-Za-z]|Alt[-+][A-Za-z]|Ctrl(?:ol)?[-+][A-Za-z]|Esc(?:ape)?-?\d|Enter|Tab|Space|Backspace|Delete|Arrow(?:Up|Down|Left|Right))$/i.test(value)) return "key";
    if (/^--?[a-z][\w.-]*(?:=\S+)?$/i.test(value)) return "flag";
    if (/^(?:\/|\.\.?\/|~\/|\$HOME\/|%USERPROFILE%\\|[A-Za-z]:\\)/.test(value)) return "path";
    if (/^(?:[A-Z][A-Z0-9_]*_[A-Z0-9_]+|PATH|HOME|SHELL|GOPATH|GOBIN|GOROOT|KUBECONFIG|NODE_ENV)$/.test(value)) return "environment";
    if (/^<[A-Z][A-Za-z0-9.]*\s*\/?\s*>$/.test(value)) return "component";
    if (/^(?:use[A-Z]\w*|[A-Za-z$][A-Za-z0-9$]*(?:\.[A-Za-z$][A-Za-z0-9$]*)+|[A-Za-z_$][\w$]*\(.*\))$/.test(value)) return "api";
    if (/^(?:@?[a-z0-9_.-]+\/[a-z0-9_./-]+|node:[a-z0-9_/-]+)$/i.test(value)) return "package";
    if (/^[\w.-]+\.(?:py|go|js|jsx|ts|tsx|json|ya?ml|toml|ini|conf|service|sh|md|mod|sum|lock|xml|gradle|properties)$/i.test(value)) return "file";
    if (/^[a-z][\w.-]+\([1-9]\)$/i.test(value)) return "reference";
    if (new RegExp(`^(?:${CLI_TOOLS.join("|")})(?:\\s|$)`, "i").test(value) || /^[#$]\s+/.test(value)) return "command";
    return tag === "strong" ? "strong" : "code";
  }

  function detect(text, explicit = []) {
    const output = explicit.map((item) => ({ ...item, confidence: 1, evidence: item.tag || "explicit-html", kind: item.kind || classifyToken(item.text, item.tag) }));
    const toolPattern = CLI_TOOLS.join("|");

    // A left boundary prevents short tools such as `gh` from matching the letters in
    // ordinary words such as "right" and "slightly".
    addMatches(text, new RegExp(`(?<![A-Za-z0-9_.-])(?:[$#]\\s+)?(?:${toolPattern})(?:\\s+[a-zA-Z0-9_./:@<>{}=-]+){0,7}`, "gi"), "command", output);
    addMatches(text, /(?<![\w-])--?[a-z][\w.-]*(?:=(?:"[^"]*"|'[^']*'|[^\s,;)]+))?/gi, "flag", output);
    addMatches(text, /(?:\$HOME\/|~\/|\.{1,2}\/|\/)[/\w.${}~-]+|%USERPROFILE%\\[\w.\\-]+|[A-Za-z]:\\[\w.\\ -]+/g, "path", output);
    addMatches(text, /\b[A-Za-z0-9_.-]+\.(?:py|go|js|jsx|ts|tsx|json|ya?ml|toml|ini|conf|service|sh|md|mod|sum|lock|xml|gradle|properties)\b/gi, "file", output);
    addMatches(text, /<[A-Z][A-Za-z0-9.]*\s*\/?\s*>/g, "component", output);
    addMatches(text, /\b(?:use[A-Z]\w*|[A-Za-z$][A-Za-z0-9$]*(?:\.[A-Za-z$][A-Za-z0-9$]*)+|[A-Za-z_$][\w$]*\(\))\b/g, "api", output);
    addMatches(text, /\b(?:@[a-z0-9_.-]+\/[a-z0-9_.-]+|(?:github\.com|golang\.org|k8s\.io)\/[a-z0-9_./-]+|node:[a-z0-9_/-]+)\b/gi, "package", output);
    addMatches(text, /(?:\^\^|\^[A-Za-z]|M-[A-Za-z]|Alt[-+][A-Za-z]|Ctrl(?:ol)?[-+][A-Za-z]|Esc-?\d)/gi, "key", output);
    addMatches(text, /\b(?:Enter|Tab|Space|Backspace|Delete|Escape|Arrow(?:Up|Down|Left|Right))\b/g, "key", output);
    addMatches(text, /\b[a-z][\w.-]+\([1-9]\)(?=\W|$)/gi, "reference", output);
    addMatches(text, /\b[A-Z][A-Z0-9_]{2,}=[^\s,;]+/g, "environment", output);

    for (const match of text.matchAll(/\b[A-Z][A-Z0-9_]{2,}\b/g)) {
      const env = match[0];
      if ((!STOP_ENV.has(env) && env.includes("_")) || ENV_NAMES.includes(env)) {
        output.push({ text: env, kind: "environment", start: match.index, end: match.index + env.length });
      }
    }

    const contextual = output.filter((item) => {
      if (item.kind !== "command" || item.confidence === 1) return true;
      const tool = item.text.replace(/^[$#]\s*/, "").split(/\s+/)[0].toLowerCase();
      if (!CONTEXT_REQUIRED_TOOLS.has(tool)) return true;
      const prefix = text.slice(Math.max(0, (item.start || 0) - 28), item.start || 0);
      const hasPrompt = /^[$#]\s/.test(item.text);
      const hasAction = ACTION_WORDS.test(prefix);
      if (hasPrompt || hasAction) {
        item.confidence = hasPrompt ? 0.95 : 0.82;
        item.evidence = hasPrompt ? "shell-prompt" : "prose-action";
        return true;
      }
      return false;
    });

    const precedence = { key: 11, flag: 10, environment: 9, path: 9, file: 8, reference: 8, component: 7, package: 7, api: 6, command: 5, code: 3, strong: 1 };
    const unique = [];
    const byLocation = new Map();
    for (const item of contextual) {
      const key = Number.isInteger(item.start) ? `${item.start}:${item.end}` : `text:${item.text}`;
      const existingIndex = byLocation.get(key);
      if (existingIndex == null) {
        byLocation.set(key, unique.length);
        unique.push(item);
      } else if ((precedence[item.kind] || 0) > (precedence[unique[existingIndex].kind] || 0)) {
        unique[existingIndex] = item;
      }
    }
    return unique;
  }

  function profile(annotations, text) {
    const counts = annotations.reduce((result, item) => {
      result[item.kind] = (result[item.kind] || 0) + 1;
      return result;
    }, {});
    const actionableKinds = new Set(["command", "flag", "key", "path", "environment", "file", "reference"]);
    const actionable = annotations.filter((item) => actionableKinds.has(item.kind)).length;
    const hasCodeConcept = annotations.some((item) => ["api", "component", "package", "code"].includes(item.kind));
    return {
      counts,
      actionable,
      hasCodeConcept,
      isInstruction: actionable > 0 && (ACTION_WORDS.test(text) || actionable >= 2),
      label: actionable > 0 ? "Technical workflow" : hasCodeConcept ? "Code concept" : "Key concept"
    };
  }

  function describeToken(token) {
    const value = typeof token === "string" ? token : token?.text || "";
    const kind = typeof token === "string" ? classifyToken(value) : token?.kind || classifyToken(value);
    if (/^\^[A-Za-z]$/.test(value)) return `${value} means Ctrl+${value.slice(1).toUpperCase()} in this documentation`;
    if (value === "^^") return "^^ means Ctrl+^ in this documentation";
    if (/^M-[A-Za-z]$/i.test(value)) return `${value} means Alt+${value.slice(2).toUpperCase()} (the Meta key shortcut)`;
    if (/^Alt[-+][A-Za-z]$/i.test(value)) return `${value} is an Alt keyboard shortcut`;
    if (/^Ctrl(?:ol)?[-+][A-Za-z]$/i.test(value)) return `${value} is a Control keyboard shortcut`;
    if (kind === "key") return `${value} is a keyboard key or shortcut`;
    if (kind === "command" && value.toLowerCase() === "gh") return "gh is the GitHub command-line interface";
    const descriptions = {
      command: "Command-line command", flag: "Command-line option", path: "Filesystem path",
      file: "File name", environment: "Environment variable", reference: "Manual-page reference",
      api: "API or callable symbol", component: "UI component", package: "Software package",
      code: "Code identifier", strong: "Important source text"
    };
    return `${value} — ${descriptions[kind] || "Technical term"}`;
  }

  DNT.semanticDetector = { detect, profile, classifyToken, describeToken, CLI_TOOLS };
})();
