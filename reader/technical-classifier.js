(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  const CLI_TOOLS = [
    "kubectl", "kubeadm", "docker", "dockerd", "docker-compose", "helm", "kind", "minikube",
    "prometheus", "promtool", "go", "gofmt", "python", "python3", "pip", "pip3", "poetry",
    "node", "npm", "npx", "pnpm", "yarn", "git", "gh", "curl", "wget", "ssh", "scp",
    "systemctl", "journalctl", "sudo", "apt", "apt-get", "dnf", "yum", "pacman", "brew",
    "terraform", "tofu", "ansible", "make", "cmake", "cargo", "rustc", "java", "mvn", "gradle",
    "pacman-key", "pacstrap", "arch-chroot", "localectl", "loadkeys", "setfont", "timedatectl",
    "ip", "lsblk", "fdisk", "cfdisk", "parted", "mkfs", "mkfs.ext4", "mkfs.fat", "mkswap",
    "mount", "umount", "swapon", "genfstab", "hwclock", "locale-gen", "mkinitcpio", "passwd",
    "reboot", "shutdown", "rfkill", "iwctl", "nmcli", "mmcli", "ping", "cat", "ln", "cp", "mv",
    "rm", "mkdir", "touch", "chmod", "chown", "grep", "sed", "awk", "find", "ps", "ss", "tar",
    "zsh", "bash", "sh", "pwsh", "powershell", "Get-ChildItem", "Set-Location", "Write-Output"
  ];
  const AMBIGUOUS_TOOLS = new Set(["go", "make", "cat", "set", "node", "gh", "mount", "ping", "find"]);
  const escapedTools = CLI_TOOLS.map((tool) => tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const TOOL_PATTERN = escapedTools.sort((a, b) => b.length - a.length).join("|");
  const TOOL_NAME = new RegExp(`^(?:${TOOL_PATTERN})$`, "i");
  const COMMAND_START = new RegExp(`^(?:sudo\\s+)?(?:${TOOL_PATTERN})(?=$|\\s)`, "i");

  function validJson(value) {
    if (!/^[\[{]/.test(value)) return false;
    try { JSON.parse(value); return true; } catch { return false; }
  }

  function languageHint(element) {
    if (!element) return "";
    const own = Array.from(element.classList || []);
    const nested = Array.from(element.querySelector?.("code")?.classList || []);
    return [...own, ...nested].join(" ").toLowerCase();
  }

  function stripPrompt(value) {
    return value.replace(/^\s*(?:[$#>]\s+|PS\s+[^>]*>\s*)/i, "");
  }

  function commandName(value) {
    const stripped = stripPrompt(value).replace(/^sudo\s+/, "");
    return stripped.match(/^[^\s]+/)?.[0]?.toLowerCase() || "";
  }

  function classifyBlock(text, element) {
    const value = String(text || "").trim();
    const language = languageHint(element);
    if (/language-(?:json)\b|\bjson\b/.test(language)) return validJson(value) ? "json" : "source-code";
    if (validJson(value)) return "json";
    if (/^\[[^\]\r\n]+\]\s*(?:[;#].*)?(?:\r?\n|$)/.test(value)) return "ini";
    if (/language-(?:ya?ml)\b|\bya?ml\b/.test(language) || /^(?:apiVersion|kind|metadata):/m.test(value)) return "yaml";
    if (/language-(?:py|python|js|jsx|ts|tsx|go|java|rust|c|cpp|csharp|cs|ruby|php)\b/.test(language) || /^(?:def |function |class |const |let |func |package |public class |using System)/m.test(value)) return "source-code";
    if (/^(?:\/|~\/|\.\.?\/|[A-Za-z]:\\)[^\r\n]+$/.test(value) && !/\s(?:&&|\|\||\|)\s/.test(value)) return "file-path";
    if (/^(?:[A-Z][A-Z0-9_]*=[^\n]+\n?)+$/.test(value) || /^(?:[A-Za-z][\w.-]*\s*=\s*[^\n]+\n?){2,}$/.test(value)) return "configuration";
    const lines = value.split(/\r?\n/).filter(Boolean);
    const commandLines = lines.filter((line) => COMMAND_START.test(stripPrompt(line)) || /^(?:[$#>]\s+|PS\s+[^>]*>\s*)/i.test(line) && COMMAND_START.test(stripPrompt(line)));
    if (commandLines.length && commandLines.length >= Math.ceil(lines.length * 0.5)) return "shell-command";
    if (/^(?:NAME\s+STATUS|NAME\s+READY|STATUS\s+|ERROR[:\s]|WARN(?:ING)?[:\s]|usage:|successfully\s|failed\s)/im.test(value)) return "terminal-output";
    if (/^[a-z][\w.-]*:\s+\S+/im.test(value)) return "configuration";
    return "preformatted";
  }

  DNT.technicalClassifier = {
    CLI_TOOLS, AMBIGUOUS_TOOLS, TOOL_PATTERN, TOOL_NAME, COMMAND_START,
    validJson, stripPrompt, commandName, classifyBlock
  };
})();
