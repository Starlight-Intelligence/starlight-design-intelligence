import {build,review,provenance} from './atelier.mjs'
import {readFileSync as read, writeFileSync, appendFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'

const hash=data=>createHash('sha256').update(data).digest('hex')
const json=file=>JSON.parse(read(file,'utf8'))
const write=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2),{flag:'wx'})
const collection=fileURLToPath(new URL('./frankx.json',import.meta.url))
const channels=['hero','og','youtube','plate','social']

// The inventory is an export of the private atlas. No character files are copied.
export function resolveCast(role,inventory) {
  const members={'ivory robot':'custom.nilo','copper robot':'custom.brio',lobster:'custom.riff'}
  const host=/^Mini Frank · (Architect|Creator|Composer|Founder)$/.test(role)
  if(!host && !Object.hasOwn(members,role)) throw Error('Unresolved or vendor cast')
  const name=host?'Mini-Frank-Canonical-Likeness.png':'Mini-Frank-Core-Cast.png'
  // Digest pins from the cross-platform identity atlas, not generator output.
  const expected=host?'9a7553c440c7bf5c7a1a88a039aa42112dddf295cb29a3a0d82afdda321d5b7f'
    :'09bb733175c5f1f2f37f88698f8e56e48ca16ad8536d70eafc1408cd82b99fb5'
  const items=inventory.filter(v=>v.name===name)
  if(items.length!==1 || items[0].sha256!==expected || hash(read(items[0].path))!==items[0].sha256) throw Error('Atlas mismatch')
  return {...items[0],role,characterId:host?'host.frank':members[role],referenceOnly:true}
}

// Article lines are evidence locators. A human still checks paraphrases and freshness.
export function locateRows(article,{sectionTitle,panel,alt,rowSources}) {
  const lines=article.toString().split(/\r?\n/)
  const start=lines.indexOf('## '+sectionTitle)
  if(start<0 || lines.lastIndexOf('## '+sectionTitle)!==start) throw Error('Article section drift')
  const end=lines.findIndex((s,i)=>i>start && /^#{1,2} /.test(s))
  const section=lines.slice(start+1,end<0?undefined:end)
  if(!Array.isArray(rowSources) || rowSources.length!==panel.table.length ||
     alt!==panel.table.map(r=>r.join(' — ')+'.').join(' ')) throw Error('Row coverage or alt mismatch')
  const unique=test=>{
    const i=section.findIndex(test)
    if(i<0 || section.findLastIndex(test)!==i) throw Error('Missing or ambiguous source row')
    return i
  }
  const cells=s=>s.split('|').slice(1,-1).map(v=>v.trim())
  return rowSources.map((q,i)=>{
    const row=panel.table[i]
    if(typeof q==='string' && q.trim()) {
      const n=unique(line=>line.includes(q))
      return {row,line:start+n+2,excerpt:q}
    }
    if(!q?.field || !q.value || q.column!==row[0]) throw Error('Column mismatch')
    const header=unique(s=>cells(s).includes(q.column))
    const names=cells(section[header]), col=names.indexOf(q.column)
    const n=unique(s=>cells(s)[0]===q.field)
    if(col<1 || names.lastIndexOf(q.column)!==col || n<=header ||
       !section.slice(header,n+1).every(s=>s.startsWith('|') && cells(s).length===names.length) ||
       cells(section[n])[col]!==q.value) throw Error('Changed comparison cell')
    return {row,header:start+header+2,line:start+n+2,...q}
  })
}

export function priceEvidence(article,rows,{feature,headlines},date) {
  const pricing=feature.pricing
  const {pro,max,period,currency,source,checked}=pricing
  const lines=article.toString().split(/\r?\n/)
  if(period!=='monthly' || currency!=='USD' || source!=='https://claude.com/pricing?currency=USD' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(checked) || !Number.isSafeInteger(pro) || !Number.isSafeInteger(max) ||
    pro<=0 || max<=pro || !lines[rows[0].line-1]?.includes('**Pro ($'+pro+')**') ||
    !lines[rows[1].line-1]?.includes('**Max 5x ($'+max+')**')) throw Error('Reconcile monthly pricing')
  if(date!==checked || new Date(checked).toISOString().slice(0,10)!==checked)
    throw Error('Refresh the pricing reference for this edition')
  const when=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(checked))
  const alt='US monthly prices on '+when+'. Max costs $'+max+' and Pro costs $'+pro+', a difference of $'+(max-pro)+'.'
  if(feature.alt!==alt || headlines.youtube!=='Worth $'+(max-pro)+' more?') throw Error('Price copy drift')
  return {...pricing,difference:max-pro,scope:'Individual US list prices. Recheck before release.'}
}

export function prepare({repo,revision,inventory,bindings,date,version,sessionRef}) {
  if(!/^[a-f0-9]{40}$/.test(revision)) throw Error('Pin the article revision')
  const git=path=>execFileSync('git',['-C',repo,'show',revision+':'+path],{maxBuffer:8000000})
  const mark='public/images/brand/logo-mark-v2.png'
  const sha256=hash(git(mark))
  if(sha256!=='f59e73415176a5a9360a7afe2f10c209d45b82ca76a1bd0c711cce09e57d6c86' ||
    !git('app/newsletter/thank-you/ThankYouContent.tsx').includes(mark.slice(6)) ||
    hash(read(join(repo,mark)))!==sha256) throw Error('Unverified publisher mark')
  const logo={path:join(repo,mark),sha256,ownerReceipt:{revision,path:mark,usage:'newsletter',review:'placement pending'}}
  const refs={}
  for(const b of json(collection)) {
    const path='content/blog/'+b.source+'.mdx'
    const article=git(path)
    if(!article.includes('title:') || (b.franchise==='comparison' &&
        !article.includes('| Cloud | On device, optional cloud models | On device | Cloud |')))
      throw Error('Article needs editorial reconciliation')
    if(!article.toString().split(/\r?\n/).includes('## '+b.sectionTitle)) throw Error('Article section drift')
    if(hash(article)!==b.articleDigest) throw Error('Review changed article before composing')
    const field=key=>article.toString().split(/\r?\n/).find(line=>line.startsWith(key+': '))
      ?.slice(key.length+2).trim().replace(/^["']|["']$/g,'') || null
    const source={path,revision,rows:locateRows(article,b),sha256:hash(article),section:b.sectionTitle,route:'/blog/'+b.source,
      originalImage:field('image'),title:field('title'),canonical:field('canonical')}
    if(b.feature.specimen==='monthly-gap') {
      source.pricing=priceEvidence(article,source.rows,b,date)
    }
    if(!source.originalImage || !source.title) throw Error('Missing original placement')
    const master=b.feature.art?bindings.bindings['plate-'+b.feature.art]:null
    if(b.feature.art && !master) throw Error('Missing cover reference')
    const plate=b.character?master:null
    if(b.character && plate?.art?.sha256!=='719295ae299bbc03024c8df8d09dda9c33cc53a28fe031cea835c8e3a37d0893') throw Error('Lesson art changed')
    if(plate && (b.character!=='Mini Frank · Architect'||plate.identity.sha256!==resolveCast(b.character,inventory).sha256))
      throw Error('Wrong lesson master')
    const digest=b.panel?hash(JSON.stringify(b.panel)):null
    refs[b.id]={
      art: {sha256:digest,version:digest.slice(0,12),record:null},
      logo,rights:'unverified',version,
      settings:{source,sessionRef,inventory:hash(JSON.stringify(inventory)),assignment:hash(JSON.stringify(b))},
      direction:{audience:'FrankX readers choosing an AI workflow',action:b.alt,
        tokens:{display:'poppins',mono:'mono'},medium:'diagram',template:'split'}
    }
    const evidence=refs[b.id]
    const specimen=hash(JSON.stringify(b.feature))
    evidence.cover={...evidence,art:master?.art || {sha256:specimen,version:specimen.slice(0,12),record:null},
      identity:plate?.identity,
      settings:{...master?.settings,...evidence.settings,sourcePlate:b.feature.art},
      direction:{...evidence.direction,action:b.feature.alt,medium:master?'illustration':'diagram'}}
  }
  return {date,version,channels,collection,bindings:refs,fonts:bindings.fonts,uiFont:bindings.uiFont}
}

// Reviewers supply their own signed-off receipts outside the maker's configuration.
// This is an eligibility check only. No path here releases a file.
export function assess(item,receipt,reviewer) {
  if(!reviewer || reviewer===item.author || receipt?.reviewer!==reviewer ||
    receipt?.sha256!==item.sha256 || receipt?.context!==hash(JSON.stringify(item)) ||
    receipt?.decision!=='accept' || !item.sourceRecord ||
    !['owned','approved','licensed'].includes(item.rights)) return false
  return review(receipt.scores,{...receipt.evidence,sha256:item.sha256},item.scoreThreshold).holds.length===0
}

export async function exportRasters(dest,ledger,sharp,sessionRef) {
  const assets=[]
  for(const item of json(join(dest,'manifest.json'))) {
    const svg=read(join(dest,item.output))
    if(hash(svg)!==item.sha256) throw Error('Composition drift')
    const sourceMetadata=read(join(dest,item.output+'.vis.provenance.json'))
    if(JSON.parse(sourceMetadata).asset?.sha256!==item.sha256) throw Error('Source sidecar drift')
    for(const width of item.channel==='hero'?[640,1280,1920]:[item.width]) {
      const ext=item.channel==='hero'?'webp':'png'
      const output=item.output.replace('.svg','-'+width+'.'+ext)
      const image=sharp(svg).resize({width})
      const {data,info}=await (ext==='webp'?image.webp({quality:92}):image.png()).toBuffer({resolveWithObject:true})
      const record={...item,output,width,height:info.height,sha256:hash(data),composition:item.sha256,
        context:hash(JSON.stringify(item)),encoder:sharp.versions,method:'Atelier raster export',review:'hold'}
      const file=join(dest,output)
      writeFileSync(file,data,{flag:'wx'})
      const sidecar=provenance(record)
      sidecar.agent.session_ref=sessionRef || null
      sidecar.generation.settings.sourceSidecarSha256=hash(sourceMetadata)
      write(file+'.vis.provenance.json',sidecar)
      const line=JSON.stringify({project:'Atelier',author:item.author,created:item.created,review:'hold',
        output:file,sha256:record.sha256,source:item.sha256,method:record.method,promptHash:item.promptHash})+'\n'
      for(const path of [join(dest,'production-ledger.jsonl'),ledger]) appendFileSync(path,line)
      assets.push(record)
    }
  }
  for(const item of json(join(dest,'manifest.json'))) {
    const outputs=assets.filter(a=>a.composition===item.sha256).map(a=>a.output)
    write(join(dest,item.output+'.job.json'),{
      jobId:[item.created,'atelier',item.version,item.id,item.channel].join('-'),
      brandId:item.brand,workflowId:item.workflow,surface:item.channel==='og'?'Open Graph':item.channel,audience:item.audience,
      brief:item.thesis,assetTier:item.panel||!item.feature.art?'C':'B',sourceMethod:item.method,promptLog:'manifest.json',
      paths:{jobRoot:dest,source:[item.settings.source.path],outputs,evidence:'exports.json'},
      qa:{inspected:false,score30:0,notes:'Unscored. Zero is the draft value pending independent review.'},
      decision:'blocked',updatedAt:item.created
    })
  }
  const placements=assets.filter(a=>a.channel==='plate').map(plate=>{
    const edition=assets.filter(a=>a.source===plate.source)
    const files=channel=>edition.filter(a=>a.channel===channel)
      .map(({output,width,height,alt,sha256,role})=>({output,width,height,alt,sha256,role}))
    return {article:plate.settings.source,decision:'hold',hero:files('hero'),openGraph:files('og'),
      afterSection:plate.sectionTitle,inline:files('plate'),youtube:files('youtube'),social:files('social')}
  })
  write(join(dest,'placements.json'),placements)
  write(join(dest,'exports.json'),assets)
  write(join(dest,'approved.json'),{author:'Codex',date:assets[0].created,revision:assets[0].version,
    source:'exports.json',digest:hash(read(join(dest,'exports.json'))),approved:[],pending:assets.map(a=>a.output)})
  return assets.length
}

if(import.meta.main) {
  const [config,dest,ledger]=process.argv.slice(2)
  if(config==='--raster') {
    const sharp=(await import('sharp')).default
    sharp.cache(false)
    sharp.concurrency(1)
    console.log(await exportRasters(dest,ledger,sharp,process.argv[5]),'exports')
  } else {
    const {inventory,bindings,...args}=json(config)
    console.log(build(prepare({...args,inventory:json(inventory),bindings:json(bindings)}),dest,ledger),'compositions')
  }
}
