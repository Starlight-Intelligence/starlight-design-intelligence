'use strict'
const el=id=>document.getElementById(id)
const {sheet,images}=JSON.parse(el('data').textContent)
el('data').remove()
const blank=JSON.stringify(sheet)
let current=0,mode='fit',dirty=false
const viewed=sheet.items.map(()=>new Set())
const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
const decisions=['accept','revise','reject']
const finish=r=>r.scores.every(n=>valid(n,10))&&valid(r.craft30,30)&&r.notes.trim()&&
  r.fullSize&&r.thumbnail&&decisions.includes(r.decision)
const labels=['Originality','Relevance','Typography','Composition','Continuity','Brand fidelity','Mobile clarity','Craft','Emotion','Distinction']
const fields=labels.map(label=>{
  const wrap=document.createElement('label')
  wrap.textContent=label
  const input=document.createElement('input')
  Object.assign(input,{type:'number',min:'0',max:'10',step:'1'})
  wrap.append(input)
  el('marks').append(wrap)
  return input
})
sheet.items.forEach((r,i)=>el('pick').add(new Option((i+1)+' · '+r.output,String(i))))
el('packet').textContent=sheet.packet
el('progress').max=sheet.items.length
const item=()=>sheet.items[current]
function progress(){
  const n=sheet.items.filter(finish).length,r=item()
  el('count').textContent=n+' of '+sheet.items.length
  el('progress').value=n
  el('todo').disabled=n===sheet.items.length
  el('save').textContent=el('todo').disabled&&sheet.reviewer?.trim()?'Save worksheet':'Save draft'
  const total=r.scores.every(v=>valid(v,10))?r.scores.reduce((a,b)=>a+b,0):null
  const floor=Math.max(26,r.minimum)
  const low=total!==null&&total<90||r.craft30!==null&&r.craft30<floor
  el('grade').textContent=(total===null?'Unscored':total+' / 100')+' · Minimum 90 and '+floor+' / 30'+
    (low?' · Below threshold':'')
}
function acknowledge(){
  for(const [key,view] of [['fullSize','native'],['thumbnail','small']]){
    el(key).checked=item()[key]
    el(key).disabled=!viewed[current].has(view)&&!item()[key]
  }
}
function inspect(which){
  mode=which
  for(const id of ['fit','native','small'])el(id).setAttribute('aria-pressed',String(id===mode))
  const frame=el('frame')
  frame.className=mode
  frame.scrollTop=frame.scrollLeft=0
  const img=frame.firstElementChild
  if(img.complete&&img.naturalWidth===item().width&&img.naturalHeight===item().height)
    viewed[current].add(mode)
  acknowledge()
}
function show(index){
  current=index
  const r=item(),img=document.createElement('img')
  el('pick').value=String(index)
  el('prev').disabled=index===0
  el('next').disabled=index===sheet.items.length-1
  el('size').textContent=r.width+' × '+r.height+' · '+r.role
  el('context').open=false
  el('description').textContent=r.alt
  el('source').textContent=r.article.path+' · '+r.article.section+' · '+r.article.revision
  el('hash').textContent=r.sha256
  el('rows').replaceChildren()
  for(const entry of r.article.rows||[]){
    const li=document.createElement('li')
    li.textContent='Line '+entry.line+' · '+entry.row.join(' / ')+' · '+(entry.excerpt||entry.value)
    el('rows').append(li)
  }
  img.alt=r.alt
  img.onload=()=>{
    if(el('frame').firstElementChild!==img)return
    if(img.naturalWidth!==r.width||img.naturalHeight!==r.height)img.onerror()
    else inspect(mode)
  }
  img.onerror=()=>{
    if(el('frame').firstElementChild===img)el('notice').textContent='Export unavailable or wrong size. Regenerate the review file.'
  }
  el('frame').replaceChildren(img)
  img.src=images[index]
  inspect('fit')
  fields.forEach((input,i)=>{input.value=r.scores[i]??''})
  el('craft').value=r.craft30??''
  el('notes').value=r.notes
  el('decision').value=r.decision??''
  progress()
}
const number=input=>input.value===''?null:input.valueAsNumber
function record(){
  const r=item()
  sheet.reviewer=el('name').value.trim()||null
  r.scores=fields.map(number)
  r.craft30=number(el('craft'))
  r.notes=el('notes').value
  r.decision=el('decision').value||null
  for(const id of ['fullSize','thumbnail'])if(!el(id).disabled)r[id]=el(id).checked
  dirty=true
  el('notice').textContent='Unsaved changes. Save a draft before closing.'
  progress()
}
for(const input of [...fields,...['craft','notes','decision','name','fullSize','thumbnail'].map(el)])
  input.oninput=record
for(const id of ['fit','native','small'])el(id).onclick=()=>inspect(id)
el('pick').onchange=()=>show(Number(el('pick').value))
el('prev').onclick=()=>show(current-1)
el('next').onclick=()=>show(current+1)
el('todo').onclick=()=>{
  for(let n=1;n<=sheet.items.length;n++){
    const i=(current+n)%sheet.items.length
    if(!finish(sheet.items[i]))return show(i)
  }
}
el('save').onclick=()=>{
  const invalid=sheet.items.findIndex(r=>r.scores.some(v=>v!==null&&!valid(v,10))||
    r.craft30!==null&&!valid(r.craft30,30))
  if(invalid>=0){
    show(invalid)
    el('notice').textContent='Use whole numbers within the score ranges.'
    return
  }
  const link=document.createElement('a')
  const byline=(sheet.reviewer||'unassigned').replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,48)
  link.download='Atelier-'+byline+'-'+sheet.version+'-'+sheet.packet.slice(0,12)+'-'+(el('save').textContent==='Save draft'?'draft':'review')+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(sheet,null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  dirty=false
  el('notice').textContent='Download requested. Confirm the file was saved before closing.'
}
// Accept only answers. Keep all prompts and order from this immutable packet.
function resume(saved){
  const next=JSON.parse(blank)
  if(saved.packet!==next.packet||saved.version!==next.version||
    !Array.isArray(saved.items)||saved.items.length!==next.items.length||
    saved.reviewer!==null&&typeof saved.reviewer!=='string')throw Error('Different packet')
  next.reviewer=saved.reviewer
  next.items.forEach((r,i)=>{
    const a=saved.items[i]
    if(a.output!==r.output||a.context!==r.context||a.sha256!==r.sha256||
      !Array.isArray(a.scores)||a.scores.length!==10||a.scores.some(v=>v!==null&&!valid(v,10))||
      a.craft30!==null&&!valid(a.craft30,30)||a.decision!==null&&!decisions.includes(a.decision)||
      typeof a.notes!=='string'||typeof a.fullSize!=='boolean'||typeof a.thumbnail!=='boolean')
      throw Error('Invalid answer')
    for(const k of ['notes','decision','scores','craft30','fullSize','thumbnail'])r[k]=a[k]
  })
  Object.assign(sheet,next)
  viewed.forEach(s=>s.clear())
  el('name').value=sheet.reviewer||''
  show(Math.max(0,sheet.items.findIndex(r=>!finish(r))))
}
el('resume').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
    if(file.size>5000000)throw Error('Oversized')
    const data=JSON.parse(await file.text())
    if(dirty&&!confirm('Replace unsaved changes with this draft?'))return
    resume(data)
    dirty=false
    el('notice').textContent='Draft loaded. Verify the reviewer name.'
  }catch{el('notice').textContent='Incompatible draft. Current answers kept.'}
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
show(0)
