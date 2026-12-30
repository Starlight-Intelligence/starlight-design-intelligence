import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,review,families,formats,compose} from './atelier.mjs'
const rows=JSON.parse(readFileSync(new URL('./collection.json',import.meta.url)))
const base={headline:'Choose a model',...rows[0],audience:'Readers',action:'Separate one beam'}
const sha256='a'.repeat(64)
test('24 assignments, four per family and three distinct headlines each',()=>{
  const counts=new Map(families.map(f=>[f.name,0]))
  assert.equal(new Set(rows.map(r=>r.id)).size,24)
  for(const row of rows) {
    const b={...base,...row,medium:row.franchise==='founder'?'photograph':'illustration',referenceHash:sha256}
    const p=plan(b,'hero')
    counts.set(p.family,counts.get(p.family)+1)
    assert.equal(new Set(Object.keys(row.headlines).map(k=>plan(b,k).title)).size,3)
    assert.equal(p.gate.status,'hold')
  }
  assert.deepEqual([...counts.values()],[4,4,4,4,4,4])
})
test('formats and prompt boundaries',()=>{
  for(const channel in formats) {
    const p=plan(base,channel)
    assert.equal(p.width,formats[channel][0])
    assert.equal(p.height,formats[channel][1])
    assert.ok(p.prompt.includes(base.action))
  }
  for(const patch of [{brand:'missing'},{franchise:'unknown'},{aspect:1},{character:'New host'},
    {franchise:'founder'},{franchise:'story'},{franchise:'benchmark',paid:true,sponsor:'Sample'},
    {paid:true},{template:'missing'}]) assert.throws(()=>plan({...base,...patch},'hero'))
  assert.throws(()=>plan(base,'constructor'))
  assert.ok(plan({...base,franchise:'founder',medium:'photograph',prompt:'generate'},'hero').prompt.includes('Do not synthesize'))
})
test('scores never release an asset and reviews are hash bound',()=>{
  const proof={sha256,craft30:26}
  for (const k of ['rights','identity','sources','fonts','fullSize','thumbnail','independent']) proof[k]={sha256,receipt:k}
  assert.equal(review(Array(10).fill(9),proof).publish,false)
  assert.equal(review(Array(10).fill(9),proof).holds.length,0)
  assert.ok(review([...Array(9).fill(9),8],proof).holds.includes('score'))
  assert.ok(review(Array(10).fill(10),{...proof,craft30:25}).holds.includes('craft gate'))
  assert.ok(review(Array(10).fill(10),{...proof,independent:{sha256:'b'.repeat(64),receipt:'old'}}).holds.includes('independent'))
  assert.ok(review(Array(10),proof).holds.includes('score'))
})
test('all editions fit and escape supplied descriptions',()=>{
  const font={em:1000,chars:Object.fromEntries([...Array.from({length:95},(_,i)=>String.fromCharCode(i+32)),'·','’'].map(c=>[c,[600,'']]))}
  for(const b of rows) for(const channel of ['hero','youtube','social']){
    const p=plan({...base,...b,referenceHash:sha256,medium:b.franchise==='founder'?'photograph':'illustration',
      alt:'<foreignObject>',portrait:[6,7,8,21].includes(Number(b.id.slice(-2)))},channel)
    const s=compose(p,'data:,',font,font)
    assert.ok(!s.includes('<foreignObject>') && s.includes('&lt;foreignObject&gt;'))
    assert.ok(!s.includes('NaN'))
  }
})

test('occupation routing needs an actual reference and respects stricter workflow gates',()=>{
  const lesson = {...base,franchise:'lesson',action:'Play a melody'}
  assert.throws(()=>plan(lesson,'hero'),/Identity/)
  const p=plan({...lesson,referenceHash:sha256},'social')
  assert.equal(p.character,'Mini Frank · Composer')
  assert.equal(p.workflow,'social-static')
  assert.ok(p.scoreThreshold>=28)
  assert.ok(review(Array(10).fill(10),{craft30:27},p.scoreThreshold).holds.includes('craft gate'))
})
