// Shared token reader for build, contrast and lint. No dependencies.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadTokens(path = join(ROOT, 'tokens.json')) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

// Walk the W3C tree. Returns [{ path: ['color','palette','ink'], type, value, description }].
export function flatten(tree) {
  const out = [];
  (function walk(node, path, inheritedType) {
    const type = node.$type ?? inheritedType;
    if ('$value' in node) {
      out.push({ path, type, value: node.$value, description: node.$description ?? '' });
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$') || typeof v !== 'object' || v === null) continue;
      walk(v, [...path, k], type);
    }
  })(tree, [], undefined);
  return out;
}

// CSS custom property name. Palette and roles are flat (--og-ink, --og-action) because
// they are typed most often; everything else keeps its group (--og-duration-settle).
export function cssName(path) {
  if (path[0] === 'color' && (path[1] === 'palette' || path[1] === 'role')) return `--og-${path[2]}`;
  if (path[0] === 'color') return `--og-${path.slice(1).join('-')}`;
  return `--og-${path.join('-')}`;
}

export function isAlias(v) {
  return typeof v === 'string' && /^\{[^}]+\}$/.test(v);
}

export function resolve(tokens, ref) {
  const path = ref.slice(1, -1).split('.');
  const hit = tokens.find(t => t.path.join('.') === path.join('.'));
  if (!hit) throw new Error(`Unresolved alias ${ref}`);
  return isAlias(hit.value) ? resolve(tokens, hit.value) : hit;
}

export function hexToRgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

export function palette(tree = loadTokens()) {
  return flatten(tree)
    .filter(t => t.path[1] === 'palette')
    .map(t => ({ name: t.path[2], hex: t.value.hex.toLowerCase(), rgb: hexToRgb(t.value.hex) }));
}

export function cssValue(t, tokens) {
  if (isAlias(t.value)) return `var(${cssName(resolve(tokens, t.value).path)})`;
  switch (t.type) {
    case 'color': {
      const { hex, alpha } = t.value;
      if (alpha === undefined || alpha === 1) return hex;
      return `rgba(${hexToRgb(hex).join(', ')}, ${alpha})`;
    }
    case 'dimension':
    case 'duration':
      return `${t.value.value}${t.value.unit}`;
    case 'fontFamily':
      return t.value.map(f => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
    case 'cubicBezier':
      return `cubic-bezier(${t.value.join(', ')})`;
    case 'number':
      return String(t.value);
    default:
      throw new Error(`No CSS mapping for $type ${t.type} at ${t.path.join('.')}`);
  }
}
