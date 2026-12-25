// Offline renderer for Brand Image Runtime. All decisions are review proposals.
import { readFileSync as read, writeFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

import {flagship,roles} from './flagship.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const json = file => JSON.parse(read(file,'utf8'))
const hash = data => createHash('sha256').update(data).digest('hex')
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const emit = (file, data) => writeFileSync(file, data, {flag:'wx'})
export const families = json(join(here,'families.json'))
export const formats = {plate:[1920,1080],hero:[1920,1080],youtube:[1280,720],social:[1080,1350],newsletter:[1200,600],og:[1200,630],vertical:[1080,1920]}
export const criteria = ['originality','relevance','typography','composition','continuity','brand','mobile','craft','emotion','distinction']
const brands = ['frankx','sis','agentic-income','gencreator','arcanea','animelegends']
const aliases = {workflow:'benchmark',comparison:'benchmark',launch:'benchmark',research:'essay',feature:'essay',tutorial:'lesson',sponsored:'lesson'}
const palettes = [
  ['#152732','#faf4e5','#a7dcd5'], ['#f4e7d4','#2a1c17','#933b25'],
  ['#f4f3ec','#112632','#036853'], ['#162529','#f5f0e2','#eed29f'],
  ['#f6efe5','#201f1e','#80302b'], ['#0d1e2d','#fff3db','#a1ddd9']
]

export function review(scores, evidence = {}, minimum = 26) {
  const valid = Array.isArray(scores) && scores.length === 10 &&
    Array.from(scores).every(n => Number.isInteger(n) && n >= 0 && n <= 10)
  const total = valid ? scores.reduce((s,n)=>s+n,0) : null
  const holds = []
  if (total === null || total < 90) holds.push('score')
  if (!Number.isInteger(evidence.craft30) || evidence.craft30 < Math.max(26,minimum) || evidence.craft30 > 30) holds.push('craft gate')
  for (const key of ['rights','identity','sources','fonts','fullSize','thumbnail','independent']) {
    if (!/^[a-f0-9]{64}$/.test(evidence.sha256 || '') || evidence[key]?.sha256 !== evidence.sha256 ||
        !evidence[key]?.receipt) holds.push(key)
  }
  return {total, holds, status:holds.length ? 'hold' : 'eligible for owner review', publish:false}
}

export function plan(brief,channel = brief.channel) {
  const b = {...brief}
  for (const key of ['brand','franchise','thesis','audience','action','alt','source']) {
    if (typeof b[key] !== 'string' || !b[key].trim()) throw Error('Missing '+key)
  }
  if (!brands.includes(b.brand) || !Object.hasOwn(formats,channel)) throw Error('Unknown brand or format')
  const intent = Object.hasOwn(aliases,b.franchise) ? aliases[b.franchise] : b.franchise
  const i = families.findIndex(f => b.family ? f.name === b.family : f.intent === intent)
  const f = families[i]
  if (!f || (['founder','story'].includes(intent) && intent !== f.intent)) throw Error('Family conflict')
  if(i===1 && b.brand==='frankx' && !b.character) {
    const task = b.action+' '+b.thesis
    const occupation = /synthesizer|melody|rhythm|keyboard|music/i.test(task) ? 'Composer'
      : /calibrate|bridge|architecture|comparator|handoff/i.test(task) ? 'Architect'
      : /assemble|paper|scene|storyboard|compose a shot/i.test(task) ? 'Creator' : null
    if (occupation) b.character='Mini Frank · '+occupation
  }
  if (b.character?.startsWith('Mini Frank') && b.brand!=='frankx') throw Error('Host outside brand')
  if (i===5 && !['arcanea','animelegends'].includes(b.brand)) throw Error('World mismatch')
  if (i===4 && b.medium !== 'photograph') throw Error('Documentary photograph required')
  if ((i===1 || b.character) && (!b.character || !/^[a-f0-9]{64}$/.test(b.referenceHash || ''))) throw Error('Identity reference required')
  const paid = b.paid || b.franchise === 'sponsored'
  if (paid && (!b.sponsor?.trim() || b.sponsor.length>25 || ['benchmark','comparison'].includes(b.franchise))) throw Error('Disclosure or paid comparison')
  const [width,height] = formats[channel]
  if (b.aspect !== undefined && (!Number.isFinite(b.aspect) || Math.abs(b.aspect-width/height)>.001)) throw Error('Aspect mismatch')
  const title = b.headlines?.[channel] || b.headline
  if (typeof title !== 'string' || !title.trim() || title.length > (channel==='youtube'?26:50)) throw Error('Revise the channel headline')
  const template = b.template || f.template
  if (!['scene','plate','drawing','folio','split'].includes(template)) throw Error('Unknown template')
  const prompt = b.panel?'Compose the cited rows as live type. Preserve order and qualifications.':(i===4 ? f.prompt : b.prompt || f.prompt)
    .replaceAll('{action}',()=>b.action).replaceAll('{character}',()=>b.character || 'the established place')
    .replaceAll('{thesis}',()=>b.thesis)
  const pack = json(join(here,'../../../brands',b.brand,'brand-pack.json'))
  const workflow = channel==='plate' ? 'infographic' : channel==='hero' ? 'website-hero' : channel==='newsletter' ? 'website-header' : 'social-static'
  const {scoreThreshold}=json(join(here,'../../../workflows',workflow,'workflow.json'))
  if(!Number.isInteger(scoreThreshold)) throw Error('Missing workflow gate')
  return {...b, title,channel,width,height,template,prompt,paid:!!paid,family:f.name,index:i,
    publisher:pack.displayName, criteria, evidenceRequirements:b.evidenceRequirements || ['rights','sources','identity','fonts'],
    strategy:b.panel?'decision table':['concept','locked reference',b.medium==='capture'?'capture':'labelled illustration','technical analogy','documentary','canon study'][i],
    workflow,scoreThreshold,gate:review(b.scores,b.reviewEvidence,scoreThreshold)}
}

function lines(str,max) {
  const out=[]
  for(const word of str.trim().split(/\s+/)) {
    if (!out.length || out.at(-1).length + word.length + 1 > max) out.push(word)
    else out[out.length-1]+=' '+word
  }
  return out
}
// FontTools reads the local WOFF2. Outlines keep previews independent of installed fonts.
const fontCache = new Map()
export function glyphs(path, expected) {
  const sha = hash(read(path))
  if (sha !== expected) throw Error('Font revision changed')
  if (!fontCache.has(sha)) {
    const script = `from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
import sys,json
f=TTFont(sys.argv[1])
m=f.getBestCmap()
g=f.getGlyphSet()
out={}
for n in list(range(32,127))+[183,8216,8217,8211,8364]:
 if n in m:
  p=SVGPathPen(g)
  glyph=g[m[n]]
  glyph.draw(p)
  out[chr(n)]=[glyph.width,p.getCommands()]
print(json.dumps(dict(em=f['head'].unitsPerEm,chars=out)))`
    fontCache.set(sha,JSON.parse(execFileSync('python',['-B','-c',script,path],{encoding:'utf8'})))
  }
  return fontCache.get(sha)
}
function outline(font,str,x,y,size,fill,max) {
  let pos=0, paths=''
  for(const char of str) {
    if(!Object.hasOwn(font.chars,char)) throw Error('Missing glyph '+char)
    const [advance,d] = font.chars[char]
    if(d) paths+='<path transform="translate('+pos+')" d="'+escape(d)+'"/>'
    pos+=advance
  }
  const scale=Math.min(size/font.em,max/pos)
  return '<g aria-label="'+escape(str)+'" fill="'+fill+'" transform="translate('+x+' '+y+') scale('+scale+' '+(-scale)+')">'+paths+'</g>'
}
export function compose(p,art,display,mono,logo) {
  const tall=p.height>p.width, tube=p.channel==='youtube'
  const W=1200,H=W*p.height/p.width
  const [paper,fg,accent]=palettes[p.index]
  const scene=p.template==='scene', folio=p.template==='folio', plate=p.template==='plate', drawing=p.template==='drawing'
  const stacked=tall || (scene && !p.portrait && !tube)
  const margin=48
  const box=stacked ? [0,0,W,tall?H*.58:H*.63] :
    folio ? [margin,margin,550,H-96] : plate ? [584,48,568,H-96] :
    drawing ? [620,0,580,H] : [570,0,630,H]
  const [x,y,w,h]=box
  const tx=folio&&!stacked ? 646 : margin
  const tw=stacked?W-2*margin:folio?506:492
  const top=stacked?h+46:66
  const foot=H-44
  const words=lines(p.title,stacked?(tall?19:33):tube?10:13)
  const deck=tube || (stacked&&!tall) ? [] : lines(p.subtitle||p.thesis,stacked?52:34)
  const maxHeight=foot-top-(stacked&&!tall?40:92)-deck.length*(tall?45:31)
  const measure=s=>[...s].reduce((w,c)=>w+(display.chars[c]?.[0]??display.em),0)/display.em
  const fs=Math.floor(Math.min(tall?116:tube?115:94,tw/Math.max(...words.map(measure)),maxHeight/(words.length*1.07)))
  if(fs<30 || deck.length>4) throw Error('Text overflow '+p.id+' '+p.channel)
  const text=(s,a,b,size,fill=fg,face='Display')=>{
    return outline(face==='Display'?display:mono,s,a,b,size,fill,tw)
  }
  const cap=(s,a,b,size=17)=>text(s,a,b,Math.min(size,tw/(s.length*.63)),accent,'Mono')
  const label=p.paid?'Sponsored by '+p.sponsor:p.publisher
  const copyY=top+(stacked&&!tall?22:44)+fs*.85+(maxHeight-words.length*1.07*fs)*.45
  const heading=words.map((s,i)=>text(s,tx,copyY+i*fs*1.07,fs)).join('')
  const detail=deck.map((s,i)=>text(s,tx,copyY+(words.length-1)*fs*1.07+(tall?87:63)+i*(tall?45:31),tall?42:29)).join('')
  const fit=p.contain || folio || p.medium==='capture'?'meet':'slice'
  // Use real glyph advances for decision tables. Keep rows in the source order.
  let panel=''
  if(p.panel) {
    const {label,table}=p.panel
    const steps=p.franchise==='architecture', bill=p.franchise==='essay'
    const inset=steps?(tall?174:100):0
    if(!Array.isArray(table)||table.length<2||table.length>4) throw Error('Panel length')
    const ink=paper, field=fg
    const pad=tall?62:36, leading=(h-pad*2-56)/table.length
    const col=w-2*pad
    const type=(str,base,size,font=display,offset=0)=>{
      if(typeof str!=='string'||!str.trim()||str.length>28) throw Error('Panel copy')
      return outline(font,str,x+pad+offset,base,size,ink,col-offset)
    }
    const base=y+pad+20
    panel='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+field+'"/>'
      +type(label,base,tall?42:25,mono)
    table.forEach((row,i)=>{
      if(!Array.isArray(row)||row.length!==2) throw Error('Panel row')
      const at=base+36+leading*i
      const dash=bill?' stroke-dasharray="6 7"':''
      panel+='<path d="M'+(x+pad)+' '+at+'h'+col+'" stroke="'+ink+'" opacity=".65" stroke-width="2"'+dash+'/>'
      if(steps) panel+=outline(mono,'0'+(i+1),x+pad,at+leading*.67,leading*.53,'#85521c',inset-16)
      panel+=type(row[0],at+leading*.32,Math.min(leading*.27,tall?49:35),mono,inset)
        +type(row[1],at+leading*.81,Math.min(leading*.41,tall?80:60),bill?mono:display,inset)
    })
  }
  const marker=logo ? '<image x="'+tx+'" y="'+(top-24)+'" width="40" height="40" href="'+logo+'"/>' : ''
  const ruleY=top+21
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}" viewBox="0 0 ${W} ${H}" role="img">
<title>${escape(p.title)}</title><desc>${escape(p.alt)}</desc>

<rect width="${W}" height="${H}" fill="${paper}"/>
${panel || `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid ${fit}"/>`}
${marker}${cap(label,tx+(logo?54:0),top,tall?29:21)}
<path d="M${tx} ${ruleY}h${tw}" stroke="${accent}" stroke-width="1.5"/>
${heading}${detail}
${stacked&&!tall?'':cap((p.panel?'Decision guide':['Field notes','Studio lesson',p.medium==='capture'?'Product capture':'Illustration','Mechanism study','Workshop notes','World study'][p.index])+'   /   '+p.id.slice(-2),tx,foot,tall?26:19)}
</svg>`
}

function input(ref) {
  const data=read(ref.path)
  if(hash(data)!==ref.sha256) throw Error('Source revision changed')
  const mime=data.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':
    data.subarray(0,3).toString('hex')==='ffd8ff'?'jpeg':null
  if(!mime) throw Error('Use a reviewed PNG or JPEG')
  return 'data:image/'+mime+';base64,'+data.toString('base64')
}

export function render(brief,ref,fonts,channel) {
  if(!/^plate-[0-9]{2}$/.test(brief.id) || Object.hasOwn(ref.direction,'id')) throw Error('Invalid plate')
  const feature=brief.feature && channel!=='plate'
  if(brief.feature) {
    if(!Object.hasOwn(roles,channel)) throw Error('Unsupported article format')
    if(feature) {
      ref=ref.cover
      brief={...brief,panel:null,alt:brief.feature.alt}
    } else {
      brief={...brief,character:undefined,...(brief.character?{franchise:'architecture',family:'Starlight Architecture'}:{})}
    }
  }
  const p=plan({...brief,...ref.direction,referenceHash:ref.identity?.sha256},channel)
  if(brief.feature) {
    p.role=roles[channel]
    const punctuation=/[.!?]$/.test(p.title)?'':'.'
    const caption=[p.title+punctuation]
    if(channel==='social') caption.push(p.feature.kicker.replace(/([^.!?])$/, '$1.'),p.feature.line,p.feature.advice)
    if((channel==='hero'||channel==='og') && !p.character) caption.push(p.thesis)
    if(channel==='plate' && p.franchise==='comparison') caption.push(p.panel.label+'.')
    if(channel==='youtube' && p.feature.specimen==='label-proof') caption.push('Type exercise. A narrow measure cuts off “'+p.feature.sample+'”.')
    else if(channel==='youtube' && !ref.art.path && !p.feature.specimen) caption.push('Example sentence with the filler crossed out. “Send it, um, today.”')
    else caption.push(p.alt)
    p.alt=caption.join(' ').replaceAll(' — ', ', ')
    p.template=channel==='og'?'hero':channel
    p.strategy=feature?(ref.art.path?'existing illustration':'type specimen'):'sourced comparison'
    p.prompt=p.role+' / '+p.alt
    p.compositor=hash(read(join(here,'flagship.mjs')))
  }
  if(p.brand!==brief.brand) throw Error('Brand mismatch')
  if(ref.identity) input(ref.identity)
  if(ref.logo && !ref.logo.ownerReceipt) throw Error('Unconfirmed mark')
  const display=fonts[p.tokens.display], mono=fonts[p.tokens.mono]
  if(!display || !mono) throw Error('Missing local type')
  if(p.panel && (p.character || p.medium!=='diagram' || ref.art.sha256!==hash(JSON.stringify(p.panel)))) throw Error('Panel binding')
  const art=p.panel || (feature&&!ref.art.path)?null:input(ref.art)
  const draw=p.feature?flagship:compose
  const svg=draw(p,art,glyphs(display.path,display.sha256),glyphs(mono.path,mono.sha256),
    ref.logo && input(ref.logo),{outline,escape,lines})
  const sha256=hash(svg)
  const gate=review(p.scores,{...p.reviewEvidence,sha256},p.scoreThreshold)
  if(!ref.art.record || !['owned','licensed','approved'].includes(ref.rights)) {
    gate.holds.push('VIS reconciliation')
    gate.status='hold'
  }
  return {svg,record:{...p,gate,sha256,parent:ref.art.sha256,identity:ref.identity?.sha256 || null,
    logo:ref.logo?.sha256 || null,logoSource:ref.logo?.ownerReceipt || null,fonts:[display.sha256,mono.sha256],rights:ref.rights || 'unknown',
    parentVersion:ref.art.version,settings:ref.settings || null,sourceRecord:ref.art.record || null,
    version:ref.version,method:'deterministic SVG composition',model:null,seed:null,
    promptHash:hash(p.prompt),renderer:hash(read(fileURLToPath(import.meta.url))),review:'hold'}}
}

export function provenance(item) {
  return {
    schema_version:'1.0.0',
    asset:{media_type:'image',sha256:item.sha256,relative_path:item.output,version_id:item.version},
    generation:{provider:'Atelier',model:null,prompt:item.prompt,seed:null,output_paths:[item.output],
      settings:{...item.settings,method:item.method,encoder:item.encoder,parent:item.composition||item.parent,
        sourceArt:item.parent,identity:item.identity,fonts:item.fonts,logo:item.logo,renderer:item.renderer,compositor:item.compositor,role:item.role,
        title:item.title,channel:item.channel,width:item.width,height:item.height}},
    agent:{coding_agent:item.author,repo:'starlight-design-intelligence',metadata:{date:item.created,source:item.source}},
    skill:{name:'atelier-editorial-composition'},
    evaluation:{gate:item.gate,review:item.review},
    rights:{status:item.rights,sourceRecord:item.sourceRecord,logoSource:item.logoSource}
  }
}

export function build(config,dest,ledger) {
  const briefs=json(config.collection || join(here,'collection.json'))
  if(!briefs.length || new Set(briefs.map(row=>row.id)).size!==briefs.length) throw Error('Check collection IDs')
  if(config.channels && (!config.channels.length || new Set(config.channels).size!==config.channels.length))
    throw Error('Check editions')
  if(!existsSync(ledger)) throw Error('Provide the existing private production ledger')
  mkdirSync(dest)
  const manifest=[]
  for(const brief of briefs) {
    const ref=config.bindings[brief.id]
    for(const channel of config.channels || ['hero','youtube','social']) {
      const {svg,record}=render(brief,ref,config.fonts,channel)
      const name=brief.id+'-'+channel+'.svg'
      const file=join(dest,name)
      const item={...record,author:'Codex',created:config.date,output:name}
      emit(file,svg)
      emit(file+'.vis.provenance.json',JSON.stringify(provenance(item),null,2))
      const entry=JSON.stringify({author:item.author,created:item.created,review:'hold',method:item.method,
        source:item.parent,output:file,sha256:item.sha256,project:'Atelier',promptHash:item.promptHash})+'\n'
      appendFileSync(join(dest,'production-ledger.jsonl'),entry)
      appendFileSync(ledger,entry)
      manifest.push(item)
    }
  }
  emit(join(dest,'manifest.json'),JSON.stringify(manifest,null,2))
  const blocks=briefs.map(b=>{
    const versions=manifest.filter(r=>r.id===b.id)
    const p=versions[0]
    return `<article data-family="${p.index}"><a href="${p.output}" target="_blank" rel="noopener"><img src="${p.output}" loading="lazy" data-alts="${escape(JSON.stringify(Object.fromEntries(versions.map(v=>[v.channel,v.alt]))))}" alt="${escape(p.alt)}"></a>
    <div><small>${escape(p.publisher)} · ${escape(p.family)}</small><h2 data-titles="${escape(JSON.stringify(Object.fromEntries(versions.map(v=>[v.channel,v.title]))))}">${escape(p.title)}</h2>
    <p>${escape(p.thesis)}</p><details><summary>Inspect source and review</summary>
    <p>${escape(p.source)} · ${escape(p.rights)}</p>
    <p data-editions="${escape(JSON.stringify(Object.fromEntries(versions.map(v=>[v.channel,[v.strategy,v.alt,v.parent]]))))}">${escape(p.alt)}</p>
    ${versions.map(v=>'<a href="'+v.output+'.vis.provenance.json">'+v.channel+' record</a>').join(' · ')}</details></div></article>`
  }).join('')
  const face=config.fonts[config.uiFont]
  if(hash(read(face.path))!==face.sha256) throw Error('Gallery font drift')
  emit(join(dest,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atelier · Codex · ${escape(config.date)}</title><style>@font-face{font-family:Studio;src:url(data:font/woff2;base64,${read(face.path).toString('base64')})}${read(join(here,'gallery.css'),'utf8')}</style>
  <main><header><small>Private review · Codex · ${escape(config.date)} · ${escape(config.version)}</small>
  <h1>Atelier</h1><p>All studies are held for rights, craft and independent review. Open an image to inspect its full composition.</p></header>
  <nav aria-label="Collection"><label>Family <select id="family"><option value="">All families</option>${families.map((f,i)=>'<option value="'+i+'">'+f.name+'</option>').join('')}</select></label>
  <label>Edition <select id="edition">${[...new Set(manifest.map(r=>r.channel))].map(k=>'<option>'+k+'</option>').join('')}</select></label>
  <output aria-live="polite"></output><a href="manifest.json">Manifest</a></nav>
  <section>${blocks}</section></main><script>${read(join(here,'gallery.js'),'utf8')}</script></html>`)
  return manifest.length
}
if(import.meta.main) {
  const [config,dest,ledger]=process.argv.slice(2)
  console.log(build(json(config),resolve(dest),resolve(ledger)),'review compositions')
}
