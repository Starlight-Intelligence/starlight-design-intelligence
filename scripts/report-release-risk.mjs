import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sha = /^[a-f0-9]{40}$/u;
const sensitive = /(?:^|\/)(?:\.github|\.starlight|governance|auth|security|checkout|billing|payments|migrations|secrets|api|infrastructure|infra)(?:\/|\.|$)|(?:lockfile|lock\.yaml|lock\.json|vercel\.json|wrangler\.|middleware\.|package\.json|AGENTS\.md|CODEOWNERS)/iu;
const homepage = /^(?:apps\/web\/)?app\/(?:page|layout)\.tsx$/u;

export function reportReleaseRisk(base, head, changes) {
  const valid = sha.test(base ?? "") && sha.test(head ?? "") && base !== head
    && Array.isArray(changes) && changes.length > 0
    && changes.every(c => c && ["A","M","D","T"].includes(c.status)
      && typeof c.path === "string" && c.path.length > 0
      && !c.path.startsWith("/") && !c.path.split("/").some(p => ["", ".", ".."].includes(p)))
    && new Set(changes.map(c => c.path)).size === changes.length;
  const report = { mode: "report-only", base, head, releaseAuthorized: false, existingGatesRequired: true };
  if (!valid) return { ...report, suggestedReview: "full-review", reason: "Missing, ambiguous, or unsupported inventory" };
  if (changes.some(c => sensitive.test(c.path) || c.status !== "M"))
    return { ...report, suggestedReview: "full-review", reason: "Sensitive scope or file lifecycle change" };
  if (changes.length === 1 && homepage.test(changes[0].path))
    return { ...report, suggestedReview: "inspect-for-metadata-only", reason: "Homepage scope candidate; actual complete diff and rendered evidence must be independently examined. Path alone proves nothing." };
  return { ...report, suggestedReview: "standard-review", reason: "No supported narrow candidate classification" };
}

export function inspectGit(base, head) {
  if (!sha.test(base ?? "") || !sha.test(head ?? "") || base === head) return reportReleaseRisk(base, head, []);
  try {
    for (const rev of [base, head]) execFileSync("git", ["cat-file", "-e", rev + "^{commit}"], { stdio: "ignore" });
    const text = execFileSync("git", ["diff", "--name-status", "-z", "--no-renames", base, head, "--"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
    const parts = text === "" ? [] : text.slice(0, -1).split("\0");
    if (parts.length % 2 !== 0 || (text && !text.endsWith("\0"))) return reportReleaseRisk(base, head, []);
    const changes = [];
    for (let i = 0; i < parts.length; i += 2) changes.push({ status: parts[i], path: parts[i+1] });
    return reportReleaseRisk(base, head, changes);
  } catch {
    return reportReleaseRisk(base, head, []);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(inspectGit(process.argv[2], process.argv[3]), null, 2));
}
