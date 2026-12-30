import {isDeepStrictEqual} from 'node:util'
import {createHash} from 'node:crypto'

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const sha=value=>typeof value==='string' && /^[a-f0-9]{64}$/.test(value)
const present=s=>typeof s==='string' && Boolean(s.trim())
const requireField=(ok,name)=>{if(!ok) throw Error('Atelier provenance mismatch: '+name)}

// The archive reader is provided by the caller so registration keeps its normal
// path containment, byte budgets and schema checks. This never approves a file.
export function checkAtelierTrace(path,sidecar,readArtifact) {
  const match=/^(plate-\d\d-(hero|og|plate|youtube|social))-(\d{3,4})\.(webp|png)$/.exec(path)
  requireField(match && (match[2]==='hero')===(match[4]==='webp'),'output name')
  requireField(sidecar.asset?.relative_path===path,'path')
  const source=match[1]+'.svg'
  const svg=readArtifact(source)
  const metadata=readArtifact(source+'.vis.provenance.json')
  const parent=JSON.parse(metadata.toString('utf8'))
  for(const [record,file] of [[sidecar,path],[parent,source]]) {
    const g=record.generation
    requireField(record.asset?.media_type==='image' && record.asset.relative_path===file &&
      isDeepStrictEqual(g?.output_paths,[file]),'output path')
    requireField(g.provider==='Atelier' && g.model===null && g.seed===null && present(g.prompt) &&
      record.skill?.name==='atelier-editorial-composition','provider, model, prompt or seed')
  }
  const s=sidecar.generation.settings
  const p=parent.generation.settings
  requireField(s?.method==='Atelier raster export' && p?.method==='deterministic SVG composition' &&
    present(s.encoder?.sharp) && s.channel===match[2] && s.width===Number(match[3]) &&
    Number.isInteger(s.height) && s.height>0,'method, encoder or dimensions')
  requireField(sha(s.renderer)&&sha(s.compositor)&&sha(s.source?.sha256)&&sha(s.sourceArt)&&sha(s.logo)&&sha(s.assignment)&&
    Array.isArray(s.fonts)&&s.fonts.length===2&&s.fonts.every(sha),'renderer, source, logo or font hashes')
  requireField(s.parent===hash(svg) && parent.asset.sha256===s.parent && p.parent===s.sourceArt &&
    parent.generation.prompt===sidecar.generation.prompt,'composition bytes or prompt')
  for(const key of ['renderer','compositor','source','sourceArt','fonts','logo','identity','title','role','channel','assignment']) {
    requireField(isDeepStrictEqual(s[key],p[key]),key)
  }
  return {parent,sidecarDigest:hash(metadata)}
}

// This is specific to derived raster assets. Model-produced jobs still use
// the normal model-name requirement in the registrar.
export function checkAtelierRegistration(job,path,sidecar,bound,readArtifact,validateParent) {
  requireField(job.sourceMethod==='deterministic SVG composition','job source method')
  const {parent,sidecarDigest}=checkAtelierTrace(path,sidecar,readArtifact)
  validateParent(parent)
  const lineage=bound.lineage
  requireField(lineage.kind==='derivative' && parent.asset.asset_id===lineage.sourceAssetId &&
    parent.asset.version_id===lineage.sourceVersionId && bound.versionId!==lineage.sourceVersionId,
    'VIS source version')
  requireField(present(parent.agent?.session_ref || parent.generation.settings.sessionRef)&&present(sidecar.agent?.session_ref),'session')
  requireField(sidecar.generation.settings.sourceSidecarSha256===sidecarDigest,'source sidecar bytes')
  const gate=sidecar.evaluation?.gate
  requireField(Number.isInteger(gate?.total) && gate.total>=90 && gate.total<=100 &&
    gate.status==='eligible for owner review' && gate.publish===false,'visual score')
  requireField(sidecar.rights?.status===bound.rightsStatus && sidecar.evaluation?.review==='approved' &&
    sidecar.evaluation.gate?.holds?.length===0 && Array.isArray(sidecar.evaluation.gate.holds),
    'rights or unresolved review')
}
