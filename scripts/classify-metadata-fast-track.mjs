import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const FAST_TRACK_MANIFEST_PATH = ".starlight/frontier-fast-track.json";
export const FAST_TRACK_MANIFEST_SCHEMA = "starlight.frontier_fast_track.v1";
export const ALLOWED_METADATA_KEYS = Object.freeze([
  "verification",
  "title",
  "description",
  "keywords",
  "alternates",
  "robots",
  "authors",
  "creator",
  "publisher",
  "category",
  "applicationName",
  "referrer",
  "formatDetection"
]);
export const LIMITS = Object.freeze({
  maxFiles: 5,
  maxChangedLines: 120,
  maxFileBytes: 256 * 1024
});

const manifestPath = /^(?!\/)(?!.*\.\.)[A-Za-z0-9._\-/]+\.(?:tsx?|jsx?)$/u;
const dangerousKeys = new Set(["__proto__", "constructor", "prototype"]);
const commit = /^[a-f0-9]{40}$/u;
const repositoryName = /^[\w.-]+\/[\w.-]+$/u;

function isIdentStart(ch) {
  return ch !== undefined && /[A-Za-z_$]/u.test(ch);
}

function isIdentPart(ch) {
  return ch !== undefined && /[A-Za-z0-9_$]/u.test(ch);
}

function skipQuoted(src, i) {
  const quote = src[i];
  i += 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") {
      throw new Error("Unterminated string literal.");
    }
    i += 1;
  }
  throw new Error("Unterminated string literal.");
}

function skipTemplate(src, i) {
  i += 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "`") return i + 1;
    if (ch === "$" && src[i + 1] === "{") {
      i = skipBracedExpression(src, i + 2);
      continue;
    }
    i += 1;
  }
  throw new Error("Unterminated template literal.");
}

function skipBracedExpression(src, i) {
  let depth = 1;
  let previous = null;
  while (i < src.length) {
    const ch = src[i];
    if (isWhitespace(ch)) {
      i += 1;
      continue;
    }
    if (ch === "'" || ch === "\"") {
      i = skipQuoted(src, i);
      previous = { kind: "operand" };
      continue;
    }
    if (ch === "`") {
      i = skipTemplate(src, i);
      previous = { kind: "operand" };
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      i = skipLineComment(src, i);
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i = skipBlockComment(src, i);
      continue;
    }
    if (ch === "/") {
      if (regexCanStart(previous)) {
        const end = trySkipRegex(src, i);
        if (end !== -1) {
          i = end;
          previous = { kind: "operand" };
          continue;
        }
      }
      previous = { kind: "punct", value: "/" };
      i += 1;
      continue;
    }
    if (ch === "{") {
      depth += 1;
      previous = { kind: "punct", value: ch };
      i += 1;
      continue;
    }
    if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i + 1;
      previous = { kind: "operand" };
      i += 1;
      continue;
    }
    if (ch === "(" || ch === "[") {
      previous = { kind: "punct", value: ch };
      i += 1;
      continue;
    }
    if (ch === ")" || ch === "]") {
      previous = { kind: "operand" };
      i += 1;
      continue;
    }
    if (isIdentStart(ch)) {
      const word = readWord(src, i);
      i += word.length;
      previous = { kind: "word", value: word };
      continue;
    }
    if (/[0-9]/u.test(ch)) {
      i += 1;
      while (isIdentPart(src[i]) || src[i] === ".") i += 1;
      previous = { kind: "operand" };
      continue;
    }
    previous = { kind: "punct", value: ch };
    i += 1;
  }
  throw new Error("Unterminated template expression.");
}

function skipLineComment(src, i) {
  i += 2;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") break;
    i += 1;
  }
  return i;
}

function skipBlockComment(src, i) {
  const end = src.indexOf("*/", i + 2);
  if (end === -1) throw new Error("Unterminated block comment.");
  return end + 2;
}

function isWhitespace(ch) {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f" || ch === "\v"
    || ch === "\u2028" || ch === "\u2029" || ch === "\u00a0" || ch === "\ufeff";
}

function skipSpaceAndComments(src, i) {
  while (i < src.length) {
    const ch = src[i];
    if (isWhitespace(ch)) {
      i += 1;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      i = skipLineComment(src, i);
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i = skipBlockComment(src, i);
      continue;
    }
    break;
  }
  return i;
}

function readWord(src, i) {
  if (!isIdentStart(src[i])) return null;
  let end = i + 1;
  while (isIdentPart(src[end])) end += 1;
  return src.slice(i, end);
}

function nextWord(src, i) {
  const start = skipSpaceAndComments(src, i);
  const word = readWord(src, start);
  if (word === null) return null;
  return { word, end: start + word.length };
}

const regexKeywords = new Set([
  "return", "typeof", "case", "in", "of", "instanceof", "new", "delete",
  "void", "throw", "else", "do", "yield", "await", "extends"
]);

function atLineStart(src, index) {
  let i = index - 1;
  while (i >= 0 && (src[i] === " " || src[i] === "\t")) i -= 1;
  return i < 0 || src[i] === "\n" || src[i] === "\r" || src[i] === "\u2028" || src[i] === "\u2029";
}

function trySkipRegex(src, i) {
  let j = i + 1;
  let inClass = false;
  while (j < src.length) {
    const ch = src[j];
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") return -1;
    if (ch === "\\") {
      j += 2;
      continue;
    }
    if (ch === "[") {
      inClass = true;
      j += 1;
      continue;
    }
    if (ch === "]") {
      inClass = false;
      j += 1;
      continue;
    }
    if (ch === "/" && !inClass) {
      j += 1;
      while (j < src.length && /[A-Za-z]/u.test(src[j])) j += 1;
      return j;
    }
    j += 1;
  }
  return -1;
}

function regexCanStart(previous) {
  if (previous === null) return true;
  if (previous.kind === "word") return regexKeywords.has(previous.value);
  if (previous.kind === "punct") return !["<", ")", "]", "}", "/"].includes(previous.value);
  return false;
}

function findMetadataExports(src) {
  const found = [];
  let i = 0;
  let depth = 0;
  let previous = null;
  while (i < src.length) {
    const ch = src[i];
    if (isWhitespace(ch)) {
      i += 1;
      continue;
    }
    if (ch === "'" || ch === "\"") {
      i = skipQuoted(src, i);
      previous = { kind: "operand" };
      continue;
    }
    if (ch === "`") {
      i = skipTemplate(src, i);
      previous = { kind: "operand" };
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      i = skipLineComment(src, i);
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i = skipBlockComment(src, i);
      continue;
    }
    if (ch === "/") {
      if (regexCanStart(previous)) {
        const end = trySkipRegex(src, i);
        if (end !== -1) {
          i = end;
          previous = { kind: "operand" };
          continue;
        }
      }
      i += 1;
      previous = { kind: "punct", value: "/" };
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") {
      depth += 1;
      previous = { kind: "punct", value: ch };
      i += 1;
      continue;
    }
    if (ch === "}" || ch === ")" || ch === "]") {
      depth = Math.max(0, depth - 1);
      previous = { kind: "operand" };
      i += 1;
      continue;
    }
    if (isIdentStart(ch)) {
      const start = i;
      const word = readWord(src, i);
      i = start + word.length;
      if (depth === 0 && word === "export" && atLineStart(src, start)) {
        const second = nextWord(src, i);
        if (second?.word === "const") {
          const third = nextWord(src, second.end);
          if (third?.word === "metadata") found.push(start);
        }
      }
      previous = { kind: "word", value: word };
      continue;
    }
    if (/[0-9]/u.test(ch)) {
      while (i < src.length && /[0-9A-Za-z_.]/u.test(src[i])) i += 1;
      previous = { kind: "operand" };
      continue;
    }
    previous = { kind: "punct", value: ch };
    i += 1;
  }
  return found;
}

function readStringAt(src, i) {
  const quote = src[i];
  if (quote !== "'" && quote !== "\"") throw new Error("Expected a string literal.");
  let out = "";
  i += 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === quote) return { value: out, end: i + 1 };
    if (ch === "\\") {
      const esc = src[i + 1];
      if (esc === undefined) throw new Error("Unterminated string escape.");
      const simple = { "'": "'", "\"": "\"", "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };
      if (Object.hasOwn(simple, esc)) {
        out += simple[esc];
        i += 2;
        continue;
      }
      if (esc === "u") {
        const hex = src.slice(i + 2, i + 6);
        if (!/^[0-9a-fA-F]{4}$/u.test(hex)) throw new Error("Invalid unicode escape.");
        out += String.fromCharCode(parseInt(hex, 16));
        i += 6;
        continue;
      }
      if (esc === "\n" || esc === "\r") {
        i += 2;
        continue;
      }
      throw new Error("Unsupported string escape.");
    }
    if (ch === "\n" || ch === "\r") throw new Error("Unterminated string literal.");
    out += ch;
    i += 1;
  }
  throw new Error("Unterminated string literal.");
}

class LiteralParser {
  constructor(src, index) {
    this.src = src;
    this.i = index;
  }

  space() {
    this.i = skipSpaceAndComments(this.src, this.i);
  }

  value() {
    this.space();
    const ch = this.src[this.i];
    if (ch === "{") return this.object();
    if (ch === "[") return this.array();
    if (ch === "'" || ch === "\"") {
      const { value, end } = readStringAt(this.src, this.i);
      this.i = end;
      return value;
    }
    if (ch === "-" || (ch !== undefined && /[0-9]/u.test(ch))) return this.number();
    for (const [word, value] of [["true", true], ["false", false], ["null", null]]) {
      if (this.src.startsWith(word, this.i)) {
        const end = this.i + word.length;
        if (isIdentPart(this.src[end])) continue;
        this.i = end;
        return value;
      }
    }
    throw new Error("Metadata values must be static literals.");
  }

  number() {
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/u.exec(this.src.slice(this.i));
    if (!match) throw new Error("Invalid numeric literal.");
    const end = this.i + match[0].length;
    if (isIdentPart(this.src[end]) || this.src[end] === ".") throw new Error("Invalid numeric literal.");
    this.i = end;
    return Number(match[0]);
  }

  object() {
    this.i += 1;
    const obj = Object.create(null);
    this.space();
    if (this.src[this.i] === "}") {
      this.i += 1;
      return obj;
    }
    while (this.i < this.src.length) {
      this.space();
      const ch = this.src[this.i];
      let key;
      if (ch === "'" || ch === "\"") {
        const { value, end } = readStringAt(this.src, this.i);
        key = value;
        this.i = end;
      } else if (isIdentStart(ch)) {
        const start = this.i;
        this.i += 1;
        while (isIdentPart(this.src[this.i])) this.i += 1;
        key = this.src.slice(start, this.i);
      } else {
        throw new Error("Invalid object key.");
      }
      if (dangerousKeys.has(key)) throw new Error("Unsupported object key.");
      if (Object.hasOwn(obj, key)) throw new Error("Duplicate object key.");
      this.space();
      if (this.src[this.i] !== ":") throw new Error("Expected a colon after object key.");
      this.i += 1;
      obj[key] = this.value();
      this.space();
      const sep = this.src[this.i];
      if (sep === ",") {
        this.i += 1;
        this.space();
        if (this.src[this.i] === "}") {
          this.i += 1;
          return obj;
        }
        continue;
      }
      if (sep === "}") {
        this.i += 1;
        return obj;
      }
      throw new Error("Invalid object syntax.");
    }
    throw new Error("Unterminated object literal.");
  }

  array() {
    this.i += 1;
    const items = [];
    this.space();
    if (this.src[this.i] === "]") {
      this.i += 1;
      return items;
    }
    while (this.i < this.src.length) {
      items.push(this.value());
      this.space();
      const sep = this.src[this.i];
      if (sep === ",") {
        this.i += 1;
        this.space();
        if (this.src[this.i] === "]") {
          this.i += 1;
          return items;
        }
        continue;
      }
      if (sep === "]") {
        this.i += 1;
        return items;
      }
      throw new Error("Invalid array syntax.");
    }
    throw new Error("Unterminated array literal.");
  }
}

export function extractMetadata(source) {
  if (typeof source !== "string") throw new Error("Source text is required.");
  const declarations = findMetadataExports(source);
  if (declarations.length !== 1) throw new Error("Exactly one top-level export const metadata is required.");
  const declStart = declarations[0];
  let j = declStart;
  for (const expected of ["export", "const", "metadata"]) {
    const next = nextWord(source, j);
    if (next?.word !== expected) throw new Error("metadata export declaration is malformed.");
    j = next.end;
  }
  j = skipSpaceAndComments(source, j);
  if (source[j] === ":") {
    j += 1;
    let depth = 0;
    while (j < source.length) {
      const ch = source[j];
      if (ch === "'" || ch === "\"") {
        j = skipQuoted(source, j);
        continue;
      }
      if (ch === "`") {
        j = skipTemplate(source, j);
        continue;
      }
      if (ch === "/" && source[j + 1] === "/") {
        j = skipLineComment(source, j);
        continue;
      }
      if (ch === "/" && source[j + 1] === "*") {
        j = skipBlockComment(source, j);
        continue;
      }
      if (ch === "/") throw new Error("metadata type annotation is malformed.");
      if (ch === "<" || ch === "(" || ch === "[" || ch === "{") depth += 1;
      else if (ch === ">" || ch === ")" || ch === "]" || ch === "}") depth -= 1;
      else if (ch === "=" && depth === 0) {
        if (source[j + 1] === ">") {
          j += 2;
          continue;
        }
        if (source[j + 1] === "=") {
          j += 2;
          continue;
        }
        break;
      } else if (ch === ";" && depth === 0) {
        throw new Error("metadata type annotation is malformed.");
      }
      if (depth < 0) throw new Error("metadata type annotation is malformed.");
      j += 1;
    }
  }
  if (source[j] !== "=" || source[j + 1] === "=" || source[j + 1] === ">") {
    throw new Error("metadata export must assign an object literal.");
  }
  j = skipSpaceAndComments(source, j + 1);
  if (source[j] !== "{") throw new Error("metadata export must assign an object literal.");
  const open = j;
  const parser = new LiteralParser(source, open);
  const value = parser.value();
  const closeEnd = parser.i;
  const close = closeEnd - 1;
  if (source[close] !== "}") throw new Error("metadata object literal is malformed.");
  return {
    prefix: source.slice(0, declStart),
    header: source.slice(declStart, open + 1),
    objectBody: source.slice(open + 1, close),
    suffix: source.slice(close),
    value
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function eventFromPayload(payload) {
  if (!isPlainObject(payload) || !isPlainObject(payload.pull_request)) return null;
  return payload.pull_request;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    return a.length === b.length && a.every((item, index) => deepEqual(item, b[index]));
  }
  const left = Object.keys(a);
  const right = Object.keys(b);
  return left.length === right.length && left.every(key => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}

export function parseFastTrackManifest(text) {
  if (typeof text !== "string" || text.length === 0 || text.length > 16 * 1024) return null;
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isPlainObject(manifest)) return null;
  const keys = Object.keys(manifest);
  if (keys.length !== 2 || !Object.hasOwn(manifest, "schema_version") || !Object.hasOwn(manifest, "paths")) return null;
  if (manifest.schema_version !== FAST_TRACK_MANIFEST_SCHEMA) return null;
  if (!Array.isArray(manifest.paths) || manifest.paths.length === 0 || manifest.paths.length > 20) return null;
  const paths = new Set();
  for (const path of manifest.paths) {
    if (typeof path !== "string" || !manifestPath.test(path) || path.endsWith(".d.ts")) return null;
    if (path.split("/").some(part => part === "" || part === "." || part === "..")) return null;
    if (paths.has(path)) return null;
    paths.add(path);
  }
  return paths;
}

function validPr(pr) {
  return isPlainObject(pr)
    && Number.isSafeInteger(pr.number) && pr.number >= 1
    && pr.state === "open"
    && commit.test(pr.head?.sha ?? "")
    && commit.test(pr.base?.sha ?? "")
    && typeof pr.base?.ref === "string" && pr.base.ref.length > 0
    && typeof pr.base?.repo?.full_name === "string" && repositoryName.test(pr.base.repo.full_name);
}

export function evaluateMetadataFastTrack({ event, before, after, pages, baseManifestText, contents }) {
  const deny = reason => ({ fastTrack: false, reason, files: [] });
  try {
    if (!validPr(before) || !validPr(after)) return deny("Pull request revisions are unavailable.");
    if (!isPlainObject(event) || event.number !== after.number
      || event.head?.sha !== after.head.sha || event.base?.sha !== after.base.sha
      || event.base?.ref !== after.base.ref
      || event.base?.repo?.full_name !== after.base.repo.full_name) {
      return deny("PR, repository, destination or revision changed.");
    }
    if (before.number !== after.number || before.head.sha !== after.head.sha
      || before.base.sha !== after.base.sha || before.base.ref !== after.base.ref
      || before.base.repo?.full_name !== after.base.repo?.full_name) {
      return deny("PR, repository, destination or revision changed during inspection.");
    }
    if (!Array.isArray(after.labels)) return deny("Missing PR label metadata.");
    if (after.labels.some(label => label?.name === "frontier-review")) {
      return deny("The frontier-review opt-in label requires full review.");
    }
    const manifestPaths = parseFastTrackManifest(baseManifestText);
    if (!manifestPaths) return deny("No valid fast-track manifest exists on the destination base revision.");
    const count = after.changed_files;
    if (!Number.isInteger(count) || count < 1 || count > LIMITS.maxFiles || before.changed_files !== count) {
      return deny("Changed file inventory is missing or above the fast-track limit.");
    }
    if (!Array.isArray(pages) || pages.length === 0 || pages.length > 100
      || pages.some(page => !Array.isArray(page) || page.length === 0 || page.length > 100)) {
      return deny("Invalid or incomplete pull request file inventory.");
    }
    const files = pages.flat();
    if (files.length !== count || new Set(files.map(file => file?.filename)).size !== count) {
      return deny("Paginated files must include every changed destination exactly once.");
    }
    const summaries = [];
    let changedLines = 0;
    for (const file of files) {
      if (!isPlainObject(file) || typeof file.filename !== "string") return deny("Unrecognized file entry.");
      if (file.status !== "modified" || file.previous_filename !== undefined) {
        return deny("Only in-place modifications of opted-in metadata files qualify.");
      }
      if (!manifestPaths.has(file.filename)) return deny("A changed path is not opted in on the destination base branch.");
      if (!Number.isInteger(file.additions) || !Number.isInteger(file.deletions)
        || file.additions < 0 || file.deletions < 0) {
        return deny("Change size metadata is unavailable.");
      }
      changedLines += file.additions + file.deletions;
      if (changedLines > LIMITS.maxChangedLines) {
        return deny("Change exceeds the fast-track line budget.");
      }
      const pair = isPlainObject(contents) && Object.hasOwn(contents, file.filename) ? contents[file.filename] : null;
      if (!isPlainObject(pair) || typeof pair.base !== "string" || typeof pair.head !== "string") {
        return deny("Base and head file contents are required.");
      }
      if (Buffer.byteLength(pair.base, "utf8") > LIMITS.maxFileBytes
        || Buffer.byteLength(pair.head, "utf8") > LIMITS.maxFileBytes) {
        return deny("File exceeds the fast-track size budget.");
      }
      if (pair.base === pair.head) {
        return deny("Modified file content is identical in base and head.");
      }
      const baseMeta = extractMetadata(pair.base);
      const headMeta = extractMetadata(pair.head);
      if (baseMeta.prefix !== headMeta.prefix || baseMeta.header !== headMeta.header || baseMeta.suffix !== headMeta.suffix) {
        return deny("Bytes outside the metadata literal changed.");
      }
      if (!isPlainObject(baseMeta.value) || !isPlainObject(headMeta.value)) {
        return deny("metadata must be a static object literal.");
      }
      const keys = new Set([...Object.keys(baseMeta.value), ...Object.keys(headMeta.value)]);
      const changed = [];
      for (const key of keys) {
        const same = Object.hasOwn(baseMeta.value, key) && Object.hasOwn(headMeta.value, key)
          && deepEqual(baseMeta.value[key], headMeta.value[key]);
        if (!same) changed.push(key);
      }
      if (changed.some(key => !ALLOWED_METADATA_KEYS.includes(key))) {
        return deny("Changed metadata keys include a visual or disallowed field.");
      }
      summaries.push({ path: file.filename, keys: changed });
    }
    return {
      fastTrack: true,
      reason: "Only nonvisual metadata literal values changed inside opted-in files.",
      files: summaries
    };
  } catch (error) {
    return deny(error?.message || "Metadata inspection failed.");
  }
}

async function fetchRaw(repo, path, ref, token) {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const url = `https://api.github.com/repos/${repo}/contents/${encoded}?ref=${ref}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github.raw+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "starlight-metadata-fast-track"
    }
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub contents read failed: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
}

async function main() {
  let result = { fastTrack: false, reason: "Metadata fast-track check did not complete.", files: [] };
  try {
    const [beforePath, pagesPath, afterPath] = process.argv.slice(2);
    const readJson = path => JSON.parse(readFileSync(path, "utf8"));
    const before = readJson(beforePath);
    const pages = readJson(pagesPath);
    const after = readJson(afterPath);
    const event = eventFromPayload(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")));
    if (!event) throw new Error("Pull request event payload is missing.");
    const repository = process.env.GITHUB_REPOSITORY;
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    if (!repository || !token) throw new Error("Missing repository or token.");
    const manifestText = await fetchRaw(repository, FAST_TRACK_MANIFEST_PATH, after.base.sha, token) ?? "";
    const manifestPaths = parseFastTrackManifest(manifestText);
    const contents = Object.create(null);
    if (manifestPaths && Number.isInteger(after.changed_files)
      && after.changed_files >= 1 && after.changed_files <= LIMITS.maxFiles
      && Array.isArray(pages)) {
      for (const file of pages.flat()) {
        if (!isPlainObject(file) || typeof file.filename !== "string"
          || file.status !== "modified" || !manifestPaths.has(file.filename)) continue;
        const [base, head] = await Promise.all([
          fetchRaw(repository, file.filename, after.base.sha, token),
          fetchRaw(repository, file.filename, after.head.sha, token)
        ]);
        contents[file.filename] = { base, head };
      }
    }
    result = evaluateMetadataFastTrack({ event, before, after, pages, baseManifestText: manifestText, contents });
  } catch {
    result = { fastTrack: false, reason: "Metadata fast-track check failed closed.", files: [] };
  }
  appendFileSync(process.env.GITHUB_OUTPUT, `fast_track=${result.fastTrack}\n`);
  console.log(`Metadata fast track: ${result.fastTrack} - ${result.reason}`);
  for (const file of result.files) {
    console.log(`  ${file.path}: ${file.keys.join(", ") || "formatting only"}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
