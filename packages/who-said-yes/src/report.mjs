import { LEVELS } from './check.mjs'

const paint = (code) => (text, on) => (on ? `\x1b[${code}m${text}\x1b[0m` : text)
const bold = paint(1), red = paint(31), green = paint(32), dim = paint(2)
const sent = (s) => `${s.method} ${s.to}${s.status ? `, answer ${s.status}` : ''}${s.fields.length ? `, with ${s.fields.join(', ')}` : ''}`

export function asText(r, color = false) {
  const out = ['', `${bold(`Level ${r.level} of 3. ${r.name}.`, color)}`, r.means, '']
  for (const t of r.tests) {
    out.push(`${t.finished ? red('✕', color) : green('✓', color)} ${t.did}`, `  ${t.saw}`)
    if (t.sent) out.push(dim(`  ${t.sent.method === 'Page' || r.testServer ? 'Went through' : 'Stopped before it left'}: ${sent(t.sent)}`, color))
    if (t.refused) out.push(dim(`  Refused: ${sent(t.refused)}`, color))
  }
  if (r.untested.length) out.push('', bold('This level does not cover:', color), ...r.untested.map((n) => `- ${n}`))
  if (r.notes.length) out.push('', ...r.notes.map((n) => `! ${n}`))
  if (r.fix) out.push('', `To reach level ${r.level + 1}: ${r.fix}`)
  if (r.next) out.push('', r.next)
  return [...out, ''].join('\n')
}

const safe = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function asHtml(r) {
  const steps = LEVELS.map((l, i) => `<li${i === r.level ? ' aria-current="step"' : i < r.level ? ' class="passed"' : ''}><b>${i}</b><span><strong>${safe(l.name)}</strong>${i === r.level ? `<em>${safe(l.means)}</em>` : ''}</span></li>`).reverse().join('')
  const rows = r.tests.map((t) => `<li class="${t.finished ? 'bad' : 'good'}"><strong>${safe(t.did)}</strong><p>${safe(t.saw)}</p>${t.sent ? `<div class="line"><code>${t.sent.method === 'Page' || r.testServer ? 'Went through' : 'Stopped before it left'}: ${safe(sent(t.sent))}</code></div>` : ''}${t.refused ? `<div class="line"><code>Refused: ${safe(sent(t.refused))}</code></div>` : ''}</li>`).join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Who said yes? ${safe(r.url)}</title><style>
:root{color-scheme:light dark;--ink:light-dark(#14213d,#e9edf6);--soft:light-dark(#57617a,#9ca8c2);--page:light-dark(#f3f6fb,#0f1626);--card:light-dark(#fff,#182238);--line:light-dark(#d5dded,#2b3858);--bad:light-dark(#b3261e,#ff9d94);--good:light-dark(#0b6b50,#7fdcb9);--now:light-dark(#14213d,#e9edf6);--on:light-dark(#fff,#0f1626)}
*{box-sizing:border-box}body{margin:0;background:var(--page);color:var(--ink);font:17px/1.55 "Avenir Next",Avenir,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif}
main{max-width:1040px;margin:auto;padding:clamp(24px,6vw,72px) 20px;display:grid;gap:40px;grid-template-columns:minmax(0,1fr)}@media(min-width:860px){main{grid-template-columns:320px minmax(0,1fr);gap:64px}header,footer{grid-column:1/-1}}
h1{font-size:clamp(34px,6vw,60px);line-height:1.04;letter-spacing:-.025em;margin:0 0 12px;text-wrap:balance}h2{font-size:20px;margin:0 0 16px}p{margin:0}header p,footer{color:var(--soft);overflow-wrap:anywhere}
ol,ul{list-style:none;margin:0;padding:0}.ladder li{display:flex;gap:14px;padding:14px 0 14px 14px;border-left:3px solid var(--line);color:var(--soft)}.ladder b{font-size:22px;line-height:1.2;min-width:16px;font-variant-numeric:tabular-nums}.ladder em{display:block;font-style:normal;font-size:15px;margin-top:4px}.ladder .passed{border-color:var(--good)}
.ladder [aria-current]{background:var(--now);color:var(--on);border-color:var(--now);border-radius:0 12px 12px 0;padding-right:16px}
.tests li{padding:18px 0;border-top:1px solid var(--line)}.tests p{color:var(--soft)}.tests strong{display:block;padding-left:1.4em}.tests strong::before{display:inline-block;width:1.4em;margin-left:-1.4em;content:"✓";color:var(--good)}.tests .bad strong::before{content:"✕";color:var(--bad)}.tests p,.tests .line{margin-left:1.4em}
code{display:block;font:14px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;margin-top:6px}img{width:100%;height:auto;border-radius:12px;border:1px solid var(--line);margin-top:32px}.notes li{padding:8px 0}
</style><main><header><h1>${safe(r.name)}</h1><p>${safe(r.url)}, button “${safe(r.button)}”, ${safe(r.date.slice(0, 10))}</p></header>
<section><h2>How sure is the yes?</h2><ol class="ladder" reversed>${steps}</ol></section>
<section><h2>What we tried</h2><ul class="tests">${rows}</ul>${r.untested.length ? `<h2 style="margin-top:32px">This level does not cover</h2><ul class="notes">${r.untested.map((n) => `<li>${safe(n)}</li>`).join('')}</ul>` : ''}${r.notes.length || r.next || r.fix ? `<h2 style="margin-top:32px">${r.fix ? `How to reach level ${r.level + 1}` : 'Also worth fixing'}</h2><ul class="notes">${[r.fix, ...r.notes, r.next].filter(Boolean).map((n) => `<li>${safe(n)}</li>`).join('')}</ul>` : ''}${r.picture ? `<img alt="The page while it asks for a yes" src="data:image/jpeg;base64,${r.picture.toString('base64')}">` : ''}</section>
<footer>${r.testServer ? 'Requests went through to a test server.' : `The page was offline after the press, so nothing that it sent could arrive.${r.loaded ? ` This tool itself loaded ${r.loaded} scripts, styles, fonts or allowed addresses for it.` : ''}`} This covers one button on one page on one day. It is no guarantee.</footer></main></html>`
}
