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
const channels=['hero','og','youtube','social']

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

export function prepare({repo,revision,inventory,bindings,date,version}) {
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
    const source={path,revision,sha256:hash(article)}
    const plate=b.panel?null:bindings.bindings['plate-05']
    if(!b.panel && plate?.art?.sha256!=='719295ae299bbc03024c8df8d09dda9c33cc53a28fe031cea835c8e3a37d0893') throw Error('Lesson art changed')
    if(plate && (b.character!=='Mini Frank · Architect'||plate.identity.sha256!==resolveCast(b.character,inventory).sha256))
      throw Error('Wrong lesson master')
    const digest=b.panel?hash(JSON.stringify(b.panel)):null
    refs[b.id]={
      art:plate?.art || {sha256:digest,version:digest.slice(0,12),record:null},
      identity:plate?.identity,logo,rights:'unverified',version,
      settings:{...plate?.settings,source,inventory:hash(JSON.stringify(inventory)),assignment:hash(JSON.stringify(b))},
      direction:{audience:'FrankX readers choosing an AI workflow',action:b.alt,
        tokens:{display:'poppins',mono:'mono'},medium:b.panel?'diagram':'illustration',contain:!!plate,
        template:plate?'scene':'split'}
    }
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

export async function exportRasters(dest,ledger,sharp) {
  const assets=[]
  for(const item of json(join(dest,'manifest.json'))) {
    const svg=read(join(dest,item.output))
    if(hash(svg)!==item.sha256) throw Error('Composition drift')
    for(const width of item.channel==='hero'?[640,1280,1920]:[item.width]) {
      const ext=item.channel==='hero'?'webp':'png'
      const output=item.output.replace('.svg','-'+width+'.'+ext)
      const image=sharp(svg).resize({width})
      const {data,info}=await (ext==='webp'?image.webp({quality:92}):image.png()).toBuffer({resolveWithObject:true})
      const record={...item,output,width,height:info.height,sha256:hash(data),composition:item.sha256,
        context:hash(JSON.stringify(item)),encoder:sharp.versions,method:'Atelier raster export',review:'hold'}
      const file=join(dest,output)
      writeFileSync(file,data,{flag:'wx'})
      write(file+'.vis.provenance.json',provenance(record))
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
      brief:item.thesis,assetTier:item.panel?'C':'B',sourceMethod:item.method,promptLog:'manifest.json',
      paths:{jobRoot:dest,source:[item.settings.source.path],outputs,evidence:'exports.json'},
      qa:{inspected:false,score30:0,notes:'Unscored. Zero is the draft value pending independent review.'},
      decision:'blocked',updatedAt:item.created
    })
  }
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
    console.log(await exportRasters(dest,ledger,sharp),'exports')
  } else {
    const {inventory,bindings,...args}=json(config)
    console.log(build(prepare({...args,inventory:json(inventory),bindings:json(bindings)}),dest,ledger),'compositions')
  }
}
