import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const getArg = (prefix, fallback = "") => {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
};

const outFile = getArg("--out=", "security-report.html");
const failOn = getArg("--fail-on=", "none");
const semgrepFile = getArg("--semgrep=", "semgrep.json");
const gitleaksFile = getArg("--gitleaks=", "gitleaks.json");
const watchMode = args.includes("--watch");
const quietMode = args.includes("--quiet");

const rootDir = process.cwd();
const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage"]);
const SCAN_EXTS = new Set([
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
  ".env", ".json", ".yml", ".yaml", ".css", ".html"
]);

const htmlSinkPattern = new RegExp(
  `${["dangerously", "SetInnerHTML"].join("")}|${["inner", "HTML"].join("")}\\s*=`
);

const CODE_RULES = [
  { id: "SEC-01", severity: "high", title: "Dynamic code execution", regex: /\b(eval|new Function)\s*\(/ },
  { id: "SEC-02", severity: "medium", title: "Raw HTML injection sink", regex: htmlSinkPattern },
  { id: "SEC-03", severity: "high", title: "Potential hardcoded secret", regex: /(api[_-]?key|secret|token|password)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}['"]/i },
  { id: "SEC-04", severity: "medium", title: "String-interpolated query", regex: /(SELECT|INSERT|UPDATE|DELETE)\s+.*\$\{/i }
];

const LEAK_RULES = [
  { id: "LEAK-01", severity: "critical", title: "AWS access key ID", regex: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { id: "LEAK-02", severity: "critical", title: "Private key block", regex: /-----BEGIN (RSA|EC|DSA|OPENSSH|PGP) PRIVATE KEY-----/ },
  { id: "LEAK-03", severity: "high", title: "Bearer / JWT-like token literal", regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { id: "LEAK-04", severity: "high", title: "Connection string with credentials", regex: /\b(postgres|mysql|mssql|mongodb|amqp|redis):\/\/[^:\s]+:[^@\s]+@/i },
  { id: "LEAK-05", severity: "high", title: "Hardcoded secret / API key assignment", regex: /(api[_-]?key|secret|token|password|passwd|client[_-]?secret)\s*[:=]\s*['"][A-Za-z0-9_\-\/+@.]{10,}['"]/i },
  { id: "LEAK-06", severity: "medium", title: "Razorpay / Stripe / webhook key prefix", regex: /\b(rzp_(live|test)_[A-Za-z0-9]+|sk_(live|test)_[A-Za-z0-9]+)\b/ }
];

const REACT_RULES = [
  {
    id: "UI-01",
    severity: "low",
    title: "Hardcoded UI value, endpoint, or label",
    regex: /(?:https?:\/\/[^\s'"`]+|\/api\/[A-Za-z0-9_\-\/]+|(?:₹|INR|Rs\.?)\s*\d[\d,.]*|(?:title|placeholder|aria-label|label)\s*=\s*["'][^"'\n]{3,}["']|>[^<>{}\n]{3,}<)/
  }
];

const RANK = { low: 1, medium: 2, high: 3, critical: 4 };

function normalizeSeverity(raw) {
  const s = String(raw || "medium").toLowerCase();
  if (s === "error" || s === "critical") return "critical";
  if (s === "warning" || s === "high") return "high";
  if (s === "info" || s === "low") return "low";
  return "medium";
}

function redactSnippet(line = "") {
  return line
    .trim()
    .replace(/(AKIA|ASIA)[0-9A-Z]{16}/g, "$1********")
    .replace(/([:=]\s*['"])([^'"\s]{4})[^'"\s]{4,}(['"])/g, "$1$2***$3")
    .slice(0, 220);
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (SCAN_EXTS.has(path.extname(entry.name)) || entry.name.startsWith(".env")) files.push(full);
  }
  return files;
}

function isUiNoiseLine(ruleId, rel, line) {
  if (ruleId !== "UI-01") return false;
  const trimmed = line.trim();
  if (rel.endsWith(".json") || rel.endsWith(".css") || rel.endsWith(".html")) return true;
  if (/^(\/\/|\/\*|\*)/.test(trimmed)) return true;
  if (/^\s*import\s+/.test(trimmed)) return true;
  return false;
}

function scanRuleSet(rules, sourceName) {
  const findings = [];
  for (const file of walk(rootDir)) {
    const rel = path.relative(rootDir, file).replace(/\\/g, "/");
    if (rel === outFile || rel === semgrepFile || rel === gitleaksFile) continue;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const rule of rules) {
        if (isUiNoiseLine(rule.id, rel, line)) continue;
        if (rule.regex.test(line)) {
          findings.push({
            source: sourceName,
            id: rule.id,
            severity: rule.severity,
            title: rule.title,
            location: `${rel}:${idx + 1}`,
            detail: redactSnippet(line)
          });
        }
      }
    });
  }
  return findings;
}

function readJsonIfExists(relPath) {
  if (!relPath) return null;
  const full = path.resolve(rootDir, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return null;
  }
}

function ingestSemgrep() {
  const data = readJsonIfExists(semgrepFile);
  const results = Array.isArray(data?.results) ? data.results : [];
  return results.map((r) => ({
    source: "SEMGREP",
    id: r.check_id || "SEMGREP",
    severity: normalizeSeverity(r.extra?.severity),
    title: r.extra?.message || r.check_id || "Semgrep finding",
    location: `${String(r.path || "").replace(/\\/g, "/")}:${r.start?.line || 1}`,
    detail: redactSnippet(r.extra?.lines || "")
  }));
}

function ingestGitleaks() {
  const data = readJsonIfExists(gitleaksFile);
  const items = Array.isArray(data) ? data : [];
  return items.map((g) => ({
    source: "GITLEAKS",
    id: g.RuleID || "GITLEAKS",
    severity: "critical",
    title: g.Description || `Secret leak: ${g.RuleID || "unknown"}`,
    location: `${String(g.File || "").replace(/\\/g, "/")}:${g.StartLine || 1}`,
    detail: g.Commit ? `Commit ${String(g.Commit).slice(0, 8)} - ${redactSnippet(g.Match || "")}` : redactSnippet(g.Match || "")
  }));
}

function dedupe(findings) {
  const seen = new Set();
  return findings.filter((f) => {
    const key = `${f.source}|${f.id}|${f.location}|${f.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function buildHtmlReport({ findings, counts, sources, generatedAt, semgrepFile, gitleaksFile }) {
  const payload = JSON.stringify({
    generatedAt,
    sources: { semgrepFile, gitleaksFile },
    counts,
    findings
  }).replace(/</g, "\\u003c");

  const sourceChips = Object.entries(sources)
    .map(([name, count]) => `<span class="chip">${esc(name)} <strong>${count}</strong></span>`)
    .join("");

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>React Security &amp; Leak Report</title>
  <style>
    :root {
      --bg: #0b1020; --surface: #121a30; --surface-2: #18223d; --border: #263457;
      --text: #e6edf7; --muted: #93a4c7; --accent: #38bdf8;
      --crit: #ef4444; --high: #f97316; --med: #eab308; --low: #3b82f6;
    }
    [data-theme="light"] {
      --bg: #f4f7fb; --surface: #ffffff; --surface-2: #f8fafc; --border: #dbe3ef;
      --text: #0f172a; --muted: #475569; --accent: #0284c7;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg); color: var(--text); line-height: 1.45;
    }
    .wrap { max-width: 1220px; margin: 0 auto; padding: 28px 20px 56px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
    .sub { color: var(--muted); font-size: 13px; margin-top: 4px; }
    .actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    button, input, select {
      background: var(--surface); color: var(--text); border: 1px solid var(--border);
      border-radius: 8px; padding: 8px 12px; font-size: 13px;
    }
    button { cursor: pointer; font-weight: 600; }
    button:hover { border-color: var(--accent); }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 14px 0 18px; }
    .chip {
      background: var(--surface); border: 1px solid var(--border); border-radius: 999px;
      padding: 4px 10px; font-size: 12px; color: var(--muted);
    }
    .chip strong { color: var(--text); margin-left: 4px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .kpi {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px;
      border-top: 3px solid var(--border); cursor: pointer;
    }
    .kpi[data-sev="critical"] { border-top-color: var(--crit); }
    .kpi[data-sev="high"] { border-top-color: var(--high); }
    .kpi[data-sev="medium"] { border-top-color: var(--med); }
    .kpi[data-sev="low"] { border-top-color: var(--low); }
    .kpi .label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
    .kpi .val { font-size: 28px; font-weight: 700; margin-top: 4px; }
    .chart-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
      padding: 14px 16px; margin-bottom: 16px;
    }
    .chart-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .chart-title { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; font-weight: 700; }
    .chart-sub { font-size: 12px; color: var(--muted); }
    svg.bar-chart { width: 100%; height: 150px; display: block; }
    .toolbar {
      display: flex; gap: 10px; flex-wrap: wrap; align-items: center;
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 12px;
      margin-bottom: 14px;
    }
    .toolbar input { flex: 1; min-width: 220px; }
    .table-wrap {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
    }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 11px 12px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
    th { background: var(--surface-2); color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.03em; }
    tr:last-child td { border-bottom: none; }
    .badge {
      display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;
      text-transform: uppercase; color: #fff;
    }
    .b-critical { background: var(--crit); }
    .b-high { background: var(--high); }
    .b-medium { background: var(--med); color: #111827; }
    .b-low { background: var(--low); }
    .loc { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: var(--accent); cursor: pointer; }
    .detail { color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; margin-top: 5px; word-break: break-word; }
    .empty { text-align: center; color: var(--muted); padding: 28px; }
    .toast {
      position: fixed; right: 20px; bottom: 20px; background: var(--surface-2); color: var(--text);
      border: 1px solid var(--accent); border-radius: 8px; padding: 8px 12px; font-size: 12px;
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease;
    }
    .toast.show { opacity: 1; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div>
        <h1>React Security, Leak &amp; Hardcoded UI Report</h1>
        <div class="sub">Generated ${esc(generatedAt)} &middot; No npm audit &middot; Click any file path to copy</div>
      </div>
      <div class="actions">
        <button id="themeBtn" type="button">Toggle Theme</button>
        <button id="exportJsonBtn" type="button">Export JSON</button>
        <button id="exportCsvBtn" type="button">Export CSV</button>
      </div>
    </div>

    <div class="chips">${sourceChips || '<span class="chip">No active sources</span>'}</div>

    <div class="grid" id="kpis">
      <div class="kpi" data-sev="all"><div class="label">Total Findings</div><div class="val" id="c-all">0</div></div>
      <div class="kpi" data-sev="critical"><div class="label">Critical</div><div class="val" id="c-critical">0</div></div>
      <div class="kpi" data-sev="high"><div class="label">High</div><div class="val" id="c-high">0</div></div>
      <div class="kpi" data-sev="medium"><div class="label">Medium</div><div class="val" id="c-medium">0</div></div>
      <div class="kpi" data-sev="low"><div class="label">Low</div><div class="val" id="c-low">0</div></div>
    </div>

    <div class="chart-card">
      <div class="chart-head">
        <div class="chart-title">Severity Distribution (Filtered View)</div>
        <div class="chart-sub" id="chartSummary">0 findings</div>
      </div>
      <svg class="bar-chart" id="sevChart" viewBox="0 0 640 150" role="img" aria-label="Severity bar chart"></svg>
    </div>

    <div class="toolbar">
      <input id="q" type="search" placeholder="Filter by rule ID, file path, title, or snippet..." />
      <select id="sevFilter">
        <option value="all">All Severities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select id="srcFilter"><option value="all">All Sources</option></select>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th style="width:105px">Severity</th>
            <th style="width:115px">Source</th>
            <th style="width:140px">Rule</th>
            <th style="width:250px">Location</th>
            <th>Finding &amp; Redacted Snippet</th>
          </tr>
        </thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
  </div>

  <div class="toast" id="toast">Copied</div>

  <script id="report-data" type="application/json">${payload}</script>
  <script>
    const data = JSON.parse(document.getElementById("report-data").textContent);
    const rowsEl = document.getElementById("rows");
    const qEl = document.getElementById("q");
    const sevEl = document.getElementById("sevFilter");
    const srcEl = document.getElementById("srcFilter");
    const chartEl = document.getElementById("sevChart");
    const chartSummaryEl = document.getElementById("chartSummary");
    const toastEl = document.getElementById("toast");

    const SVG_NS = "http://www.w3.org/2000/svg";
    const SEV_ORDER = ["critical", "high", "medium", "low"];
    const SEV_COLORS = { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#3b82f6" };

    for (const s of new Set(data.findings.map((f) => f.source))) {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      srcEl.appendChild(opt);
    }

    for (const k of SEV_ORDER) {
      document.getElementById("c-" + k).textContent = data.counts[k] || 0;
    }
    document.getElementById("c-all").textContent = data.findings.length;

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => toastEl.classList.remove("show"), 1400);
    }

    function getFiltered() {
      const q = qEl.value.trim().toLowerCase();
      const sev = sevEl.value;
      const src = srcEl.value;
      return data.findings.filter((f) => {
        if (sev !== "all" && f.severity !== sev) return false;
        if (src !== "all" && f.source !== src) return false;
        if (!q) return true;
        return [f.id, f.source, f.location, f.title, f.detail].some((x) => String(x || "").toLowerCase().includes(q));
      });
    }

    function svgEl(tag, attrs = {}, text = "") {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (text) el.textContent = text;
      return el;
    }

    function renderChart(list) {
      const counts = { critical: 0, high: 0, medium: 0, low: 0 };
      for (const f of list) counts[f.severity] = (counts[f.severity] || 0) + 1;
      const maxVal = Math.max(1, ...SEV_ORDER.map((k) => counts[k]));
      const barWidth = 110;
      const gap = 36;
      const startX = 48;
      const baseY = 116;
      const maxH = 82;

      const frag = document.createDocumentFragment();
      frag.appendChild(svgEl("line", {
        x1: 28, y1: baseY, x2: 620, y2: baseY,
        stroke: "currentColor", "stroke-opacity": "0.2"
      }));

      SEV_ORDER.forEach((k, i) => {
        const val = counts[k] || 0;
        const h = Math.round((val / maxVal) * maxH);
        const x = startX + i * (barWidth + gap);
        const y = baseY - h;
        const g = svgEl("g");
        g.appendChild(svgEl("text", {
          x: x + barWidth / 2, y: Math.max(16, y - 6),
          "text-anchor": "middle", fill: "currentColor", "font-size": "12", "font-weight": "700"
        }, String(val)));
        g.appendChild(svgEl("rect", {
          x, y, width: barWidth, height: Math.max(2, h), rx: 6, fill: SEV_COLORS[k]
        }));
        g.appendChild(svgEl("text", {
          x: x + barWidth / 2, y: 138,
          "text-anchor": "middle", fill: "currentColor", opacity: "0.75", "font-size": "11", "font-weight": "600"
        }, k.toUpperCase()));
        frag.appendChild(g);
      });

      chartEl.replaceChildren(frag);
      chartSummaryEl.textContent = \`\${list.length} matching finding\${list.length === 1 ? "" : "s"}\`;
    }

    function downloadFile(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }

    function toCsv(list) {
      const headers = ["severity", "source", "id", "location", "title", "detail"];
      const quote = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
      const lines = [headers.join(",")];
      for (const f of list) {
        lines.push(headers.map((h) => quote(f[h])).join(","));
      }
      return lines.join("\\r\\n");
    }

    function render() {
      const list = getFiltered();
      renderChart(list);

      if (!list.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 5;
        td.className = "empty";
        td.textContent = "No matching findings.";
        tr.appendChild(td);
        rowsEl.replaceChildren(tr);
        return;
      }

      const frag = document.createDocumentFragment();
      for (const f of list) {
        const tr = document.createElement("tr");

        const tdSev = document.createElement("td");
        const badge = document.createElement("span");
        const sev = SEV_ORDER.includes(f.severity) ? f.severity : "medium";
        badge.className = "badge b-" + sev;
        badge.textContent = sev;
        tdSev.appendChild(badge);

        const tdSrc = document.createElement("td");
        tdSrc.textContent = f.source || "";

        const tdId = document.createElement("td");
        const code = document.createElement("code");
        code.textContent = f.id || "";
        tdId.appendChild(code);

        const tdLoc = document.createElement("td");
        const loc = document.createElement("span");
        loc.className = "loc";
        loc.dataset.copy = f.location || "";
        loc.title = "Copy location";
        loc.textContent = f.location || "";
        tdLoc.appendChild(loc);

        const tdDetail = document.createElement("td");
        const title = document.createElement("strong");
        title.textContent = f.title || "";
        const detail = document.createElement("div");
        detail.className = "detail";
        detail.textContent = f.detail || "";
        tdDetail.append(title, detail);

        tr.append(tdSev, tdSrc, tdId, tdLoc, tdDetail);
        frag.appendChild(tr);
      }

      rowsEl.replaceChildren(frag);
    }

    document.querySelectorAll(".kpi").forEach((card) => {
      card.addEventListener("click", () => {
        sevEl.value = card.dataset.sev || "all";
        render();
      });
    });
    [qEl, sevEl, srcEl].forEach((el) => el.addEventListener("input", render));

    rowsEl.addEventListener("click", (e) => {
      const target = e.target.closest("[data-copy]");
      if (!target) return;
      navigator.clipboard?.writeText(target.dataset.copy)
        .then(() => showToast("Copied " + target.dataset.copy))
        .catch(() => {});
    });

    document.getElementById("themeBtn").addEventListener("click", () => {
      const html = document.documentElement;
      html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      const list = getFiltered();
      downloadFile("security-report.json", JSON.stringify({ ...data, filteredCount: list.length, findings: list }, null, 2), "application/json");
      showToast("Exported JSON");
    });

    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const list = getFiltered();
      downloadFile("security-report.csv", toCsv(list), "text/csv;charset=utf-8");
      showToast("Exported CSV");
    });

    render();
  </script>
</body>
</html>`;
}

function writeReport() {
  const findings = dedupe([
    ...scanRuleSet(CODE_RULES, "SAST"),
    ...scanRuleSet(LEAK_RULES, "CODE-LEAK"),
    ...scanRuleSet(REACT_RULES, "REACT-UI"),
    ...ingestSemgrep(),
    ...ingestGitleaks()
  ]).sort((a, b) => (RANK[b.severity] || 0) - (RANK[a.severity] || 0));

  const counts = findings.reduce((acc, f) => ((acc[f.severity] = (acc[f.severity] || 0) + 1), acc), {});
  const sources = findings.reduce((acc, f) => ((acc[f.source] = (acc[f.source] || 0) + 1), acc), {});
  const generatedAt = new Date().toISOString();

  const html = buildHtmlReport({
    findings,
    counts,
    sources,
    generatedAt,
    semgrepFile,
    gitleaksFile
  });

  fs.writeFileSync(path.join(rootDir, outFile), html, "utf8");
  if (!quietMode) console.log(`[security] Wrote ${outFile} (${findings.length} findings)`);

  if (!watchMode && failOn !== "none") {
    const threshold = RANK[failOn] || 0;
    const breached = findings.some((f) => (RANK[f.severity] || 0) >= threshold);
    if (breached) process.exit(1);
  }
}

writeReport();

if (watchMode) {
  let timer = null;
  fs.watch(rootDir, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const normalized = filename.replace(/\\/g, "/");
    if (
      normalized === outFile ||
      normalized === semgrepFile ||
      normalized === gitleaksFile ||
      [...IGNORE_DIRS].some((d) => normalized.startsWith(`${d}/`))
    ) {
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(writeReport, 400);
  });
}