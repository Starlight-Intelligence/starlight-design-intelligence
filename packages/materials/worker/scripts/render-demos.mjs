// Server-renders every demo in src/vendor/components.mjs from the package
// source, so the reference site shows the real component, not a hand-copy.
//
//   node worker/scripts/render-demos.mjs
//
// Writes worker/scripts/demos.generated.json next to itself; build-reference.mjs
// injects it and refuses to run without it, so the committed pages can never
// silently lose their rendered sections.
//
// Needs react, react-dom and typescript on the require path — installed in this
// directory (worker/package.json, `npm install`); TypeScript must be the 5.x
// classic compiler, whose transpileModule API the loader below uses.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENTS, DEMOS } from '../../src/vendor/components.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = resolve(here, '../..');

const req = createRequire(import.meta.url);
const React = req('react');
const { renderToStaticMarkup } = req('react-dom/server');
const ts = req('typescript');

// Transpile-on-demand loader: turns a .ts/.tsx source file into a CommonJS
// module in memory. Enough for these components — they import only types from
// 'react', value modules by relative path, and carry no runtime CSS imports.
const cache = new Map();
function loadTs(absolutePath) {
  if (cache.has(absolutePath)) return cache.get(absolutePath).exports;

  const source = readFileSync(absolutePath, 'utf8');
  const out = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
  });
  // Classic JSX emits React.createElement; the components import only types
  // from 'react', so the identifier has to be provided.
  const code = 'const React = require("react");\n' + out.outputText;

  const module = { exports: {} };
  cache.set(absolutePath, module);
  const hooked = (spec) => {
    if (spec === 'react' || spec === 'react-dom/server' || spec === 'react/jsx-runtime') return req(spec);
    if (spec.startsWith('.')) {
      // Relative specifiers keep their authored extension (.ts/.tsx) — the
      // files exist under those names on disk. An extensionless specifier is
      // TypeScript-style: resolve it the way tsc would, or say so clearly.
      let resolved = resolve(dirname(absolutePath), spec);
      if (!existsSync(resolved)) {
        const withExt = ['.ts', '.tsx'].find((ext) => existsSync(resolved + ext));
        if (!withExt) throw new Error(`cannot resolve '${spec}' from ${absolutePath}`);
        resolved += withExt;
      }
      return loadTs(resolved);
    }
    return req(spec);
  };
  new Function('exports', 'module', 'require', code)(module.exports, module, hooked);
  return module.exports;
}

// Every component exports exactly one major-name component plus helpers; find
// the export whose name matches the file's PascalCase name.
function findComponent(exports_, pascalName) {
  const found = exports_[pascalName] ?? exports_.default;
  if (typeof found !== 'function') throw new Error(`no component export "${pascalName}"`);
  return found;
}

const results = {};
for (const name of Object.keys(DEMOS)) {
  const files = COMPONENTS[name].files;
  const tsxFile = files.find((f) => f.endsWith('.tsx'));
  const logicFile = files.find((f) => f.endsWith('.ts'));
  const pascalName = tsxFile.split('/').pop().replace(/\.tsx$/, '');

  const Component = findComponent(loadTs(join(pkg, 'src', tsxFile)), pascalName);
  const demos = [];

  for (const demo of DEMOS[name]) {
    let props = demo.props;
    // material-budget demos carry `usage`; the result is computed by the same
    // function the page ships, never hand-typed. A usage demo needs the
    // component's .ts logic file to exist — say so instead of crashing on
    // undefined.
    if (demo.usage !== undefined) {
      if (!logicFile) {
        throw new Error(`${name}: demo "${demo.name}" carries usage but ${tsxFile} has no .ts logic file to compute the result`);
      }
      const logic = loadTs(join(pkg, 'src', logicFile));
      props = { result: logic.materialBudget(demo.usage) };
    }
    demos.push({ name: demo.name, html: renderToStaticMarkup(React.createElement(Component, props)) });
  }
  results[name] = demos;
}

const outPath = join(here, 'demos.generated.json');
writeFileSync(outPath, JSON.stringify(results, null, 2) + '\n');
console.log(
  'rendered demos:',
  Object.entries(results)
    .map(([k, v]) => `${k}(${v.length})`)
    .join(' '),
);
