import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".turbo",
  ".worktrees",
  "node_modules",
  "dist",
  "build",
  "coverage",
  "out",
]);

const CODE_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".mdx", ".html"]);

const DEAD_CHECKOUT_RE = /(?:gumroad\.com\/l\/|placeholder-checkout|checkout-coming-soon|buy-now-placeholder)/i;
const HYPE_TELL_RE = /(?:guaranteed\s+returns|100%\s+passive\s+income|get\s+rich\s+quick|10x\s+overnight|revolutionize\s+your\s+life)/i;
const HOME_STUB_RE = /This is a fresh .+ deployment/i;

function walkFiles(dir, rootDir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const abs = join(dir, entry);
    let stat;
    try {
      stat = statSync(abs);
    } catch {
      continue;
    }
    if (stat.isDirectory()) {
      walkFiles(abs, rootDir, out);
    } else if (CODE_EXTS.has(extname(entry))) {
      out.push({ abs, rel: relative(rootDir, abs).replace(/\\/g, "/") });
    }
  }
  return out;
}

function findMatches(files, regex, predicate = () => true) {
  const hits = [];
  for (const f of files) {
    if (!predicate(f.rel)) continue;
    const content = readFileSync(f.abs, "utf8");
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (regex.test(lines[i])) {
        hits.push({ file: f.rel, line: i + 1, excerpt: lines[i].trim().slice(0, 120) });
      }
    }
  }
  return hits;
}

export function evaluateCommercialReadiness({ repoPath = process.cwd() } = {}) {
  const root = resolve(repoPath);
  if (!existsSync(root)) {
    throw new Error(`Target repo path does not exist: ${root}`);
  }

  const allFiles = walkFiles(root, root);
  const surfaceFiles = allFiles.filter(
    (f) => !/\.test\.[^.]+$/.test(f.rel) && !f.rel.startsWith("tests/") && !f.rel.startsWith("scripts/"),
  );

  // 1. No dead legacy checkout links
  const deadCheckoutHits = findMatches(
    surfaceFiles,
    DEAD_CHECKOUT_RE,
    (rel) => /(?:app|src|components|pages)\//.test(rel),
  );

  // 2. SSR homepage integrity
  const homeFiles = surfaceFiles.filter((f) =>
    /(?:^|\/)(?:app|src\/app)\/(?:page\.tsx|v3\/v3-content\.tsx)$/.test(f.rel),
  );
  const ssrFalseHits = findMatches(homeFiles, /\bssr:\s*false\b/);
  const stubHits = findMatches(homeFiles, HOME_STUB_RE);
  const ssrIssues = [...ssrFalseHits, ...stubHits];

  // 3. Machine-readable discovery (/llms.txt or JSON-LD)
  const hasLlmsRoute = allFiles.some((f) => /(?:^|\/)llms\.txt(?:\/route\.ts|)$/.test(f.rel)) ||
    existsSync(join(root, "public/llms.txt")) ||
    existsSync(join(root, "apps/web/public/llms.txt"));
  const jsonLdHits = findMatches(surfaceFiles, /application\/ld\+json/);

  // 4. Honest offer & voice
  const hypeHits = findMatches(
    surfaceFiles,
    HYPE_TELL_RE,
    (rel) => /(?:app|src|components|content)\//.test(rel),
  );

  // 5. Accessibility & reduced-motion baseline
  const reducedMotionHits = findMatches(surfaceFiles, /prefers-reduced-motion|motion-reduce:/);

  // 6. Verification harness present
  const pkgPath = join(root, "package.json");
  let hasPkg = false;
  let hasTestScript = false;
  let hasStaticCheck = false;
  if (existsSync(pkgPath)) {
    hasPkg = true;
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const scripts = pkg.scripts ?? {};
    hasTestScript = Boolean(scripts.test);
    hasStaticCheck = Boolean(
      scripts.typecheck || scripts["type-check"] || scripts.lint || scripts.validate,
    );
  }

  const checks = [
    {
      id: "no-dead-legacy-checkout",
      status: deadCheckoutHits.length === 0 ? "PASS" : "FAIL",
      detail:
        deadCheckoutHits.length === 0
          ? "Zero dead checkout placeholders found in app/components."
          : `${deadCheckoutHits.length} dead checkout link(s) found.`,
      evidence: deadCheckoutHits.slice(0, 5),
    },
    {
      id: "ssr-homepage-integrity",
      status: ssrIssues.length === 0 ? "PASS" : "FAIL",
      detail:
        ssrIssues.length === 0
          ? homeFiles.length > 0
            ? `${homeFiles.length} homepage module(s) clear of ssr:false and install stubs.`
            : "No Next.js app/page.tsx homepage detected (not applicable)."
          : `${ssrIssues.length} SSR/stub issue(s) in homepage modules.`,
      evidence: ssrIssues.slice(0, 5),
    },
    {
      id: "machine-readable-discovery",
      status: hasLlmsRoute || jsonLdHits.length > 0 ? "PASS" : "WARN",
      detail:
        hasLlmsRoute || jsonLdHits.length > 0
          ? `Discovery active (llms.txt=${hasLlmsRoute}, jsonLdHits=${jsonLdHits.length}).`
          : "Missing both /llms.txt and application/ld+json structured discovery.",
      evidence: jsonLdHits.slice(0, 3),
    },
    {
      id: "honest-offer-and-voice",
      status: hypeHits.length === 0 ? "PASS" : "FAIL",
      detail:
        hypeHits.length === 0
          ? "Zero unverified hype tell phrases detected."
          : `${hypeHits.length} hype tell phrase(s) detected.`,
      evidence: hypeHits.slice(0, 5),
    },
    {
      id: "reduced-motion-baseline",
      status: reducedMotionHits.length > 0 ? "PASS" : surfaceFiles.length > 0 ? "WARN" : "PASS",
      detail:
        reducedMotionHits.length > 0
          ? `Found ${reducedMotionHits.length} prefers-reduced-motion / motion-reduce guard(s).`
          : "No prefers-reduced-motion or motion-reduce guard detected in scanned UI files.",
      evidence: reducedMotionHits.slice(0, 3),
    },
    {
      id: "verification-harness",
      status: !hasPkg ? "WARN" : hasTestScript && hasStaticCheck ? "PASS" : "FAIL",
      detail: !hasPkg
        ? "No root package.json found."
        : `package.json scripts: test=${hasTestScript}, staticCheck=${hasStaticCheck}.`,
      evidence: [],
    },
  ];

  const counts = {
    pass: checks.filter((c) => c.status === "PASS").length,
    warn: checks.filter((c) => c.status === "WARN").length,
    fail: checks.filter((c) => c.status === "FAIL").length,
  };

  return {
    schema: "starlight.commercial_readiness.v1",
    repoPath: root,
    verdict: counts.fail > 0 ? "FAIL" : counts.warn > 0 ? "WARN" : "PASS",
    counts,
    checks,
  };
}

export function formatMarkdownScorecard(report) {
  const lines = [
    `# Commercial Readiness Gate — \`${report.repoPath}\``,
    "",
    `- Verdict: **${report.verdict}** (${report.counts.pass} pass, ${report.counts.warn} warn, ${report.counts.fail} fail)`,
    "",
    "| Check | Status | Detail |",
    "|---|---|---|",
  ];
  for (const c of report.checks) {
    lines.push(`| \`${c.id}\` | ${c.status} | ${c.detail} |`);
  }
  const allEv = report.checks.flatMap((c) =>
    c.evidence.map((e) => `- \`${c.id}\` -> \`${e.file}:${e.line}\`: ${e.excerpt}`),
  );
  if (allEv.length > 0) {
    lines.push("", "## Evidence", ...allEv);
  }
  return lines.join("\n") + "\n";
}

function parseCliArgs(argv) {
  const opts = { repos: [], json: false, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--repo" && argv[i + 1]) {
      opts.repos.push(argv[++i]);
    } else if (token === "--manifest" && argv[i + 1]) {
      const data = JSON.parse(readFileSync(argv[++i], "utf8"));
      const list = Array.isArray(data) ? data : data.repos ?? [];
      opts.repos.push(...list);
    } else if (token === "--json") {
      opts.json = true;
    } else if (token === "--strict") {
      opts.strict = true;
    }
  }
  if (opts.repos.length === 0) opts.repos.push(process.cwd());
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opts = parseCliArgs(process.argv.slice(2));
  const reports = opts.repos.map((repoPath) => evaluateCommercialReadiness({ repoPath }));
  if (opts.json) {
    console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
  } else {
    for (const r of reports) {
      console.log(formatMarkdownScorecard(r));
    }
  }
  const hasFail = reports.some((r) => r.counts.fail > 0 || (opts.strict && r.counts.warn > 0));
  if (hasFail) process.exitCode = 1;
}
