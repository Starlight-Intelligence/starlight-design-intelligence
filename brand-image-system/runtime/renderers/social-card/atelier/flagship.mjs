// Composition roles are distinct from transport formats. OG adapts the editorial hero.
export const roles={hero:'editorial hero',og:'editorial hero',youtube:'discovery thumbnail',
  plate:'intelligence plate',social:'magazine cover'}

export function flagship(p,art,display,mono,logo,{outline,escape,lines}) {
  if(!Object.hasOwn(roles,p.channel)||p.paid||!logo) throw Error('Unsupported flagship placement')
  const h=1200*p.height/p.width
  const tube=p.channel==='youtube', social=p.channel==='social', plate=p.channel==='plate'
  const paper='#f8f3e8', ink='#12212b'
  const color=['#145655','#913b26','#254eb2','#7d3822','#18503e'][Number(p.id.slice(-2))-1]
  if(!color) throw Error('Missing issue palette')
  const mark=(x,y,n)=>'<image x="'+x+'" y="'+y+'" width="'+n+'" height="'+n+'" href="'+logo+'"/>'
  const rect=(x,y,w,height,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+height+'" fill="'+c+'"/>'
  const text=(s,x,y,size,w,c=ink,font=display)=>outline(font,s,x,y,size,c,w)
  const note=(s,x,y,size,w,c=color)=>text(s,x,y,size,w,c,mono)
  const title=(x,y,width,size,limit,c)=>{
    const rows=lines(p.title,limit)
    if(rows.length>3) throw Error('Shorten headline')
    const measure=s=>[...s].reduce((n,k)=>n+display.chars[k][0],0)/display.em
    const px=Math.min(size,width/Math.max(...rows.map(measure)))
    return rows.map((s,i)=>text(s,x,y+px*(.8+i*1.04),px,width,c)).join('')
  }
  const kind=p.feature.specimen
  if(kind && (art || !['monthly-gap','label-proof'].includes(kind))) throw Error('Specimen binding')
  // Price bars share one origin and scale. The thumbnail states the difference directly.
  const gap=(x,y,w,height)=>{
    const {pro,max,checked}=p.feature.pricing
    const px=w*.84, left=w*.08, amber='#ffce79'
    const bar=(label,price,t,fill)=>note(label,left,t-height*.045,height*.055,w*.4,paper)
      +text('$'+price,w*.68,t-height*.045,height*.09,w*.25,paper)
      +rect(left,t,px*price/max,height*.072,fill)
    const stamp=note('USD / month     '+checked,left,height*.11,height*.043,px,paper)
    const bars=bar('Pro',pro,height*.30,paper)+bar('Max',max,height*.56,amber)
    return '<g transform="translate('+x+' '+y+')">'+rect(0,0,w,height,ink)+stamp+bars
      +text('+$'+(max-pro),left-5,height*.91,height*.255,px*.62,amber)
      +note('per month',w*.63,height*.89,height*.053,w*.29,paper)+'</g>'
  }
  // An intentional crop of real outlined glyphs. No product UI or test result is implied.
  const proof=(x,y,w,height)=>{
    const sample=p.feature.sample
    if(!/^[A-Za-z ]{9,16}$/.test(sample) || !p.feature.alt.includes('“'+sample+'”'))
      throw Error('Type exercise copy drift')
    const coral='#ff987c', mint='#96efce'
    const measure=s=>[...s].reduce((n,k)=>n+display.chars[k][0],0)/display.em
    const size=w*.86/measure(sample)
    const edge=w*.07+size*measure(sample.slice(0,-4))+size*.23
    const marks=Array.from({length:tube?37:41},(_,i)=>rect(w*(.07+i*.0215),height*.12,2,i%5?10:21,paper)).join('')
    const baseline=height*(tube ? .62:.40)
    const clipped=text(sample,w*.07,baseline,size,w*.86,paper)
      +rect(edge,baseline-size,w-edge,size*1.35,ink)
      +rect(edge,baseline-size,5,size*1.35,coral)
    const full=note('Full width',w*.07,height*.66,height*.047,w*.83,mint)
      +text(sample,w*.07,height*.86,size,w*.86,paper)
    return '<g transform="translate('+x+' '+y+')">'+rect(0,0,w,height,ink)+marks
      +note(tube?'Narrow view':'Narrow view   /   exercise',w*.07,height*(tube ? .31:.23),height*(tube ? .078 : .047),w*.86,coral)
      +clipped+(tube?'':rect(w*.07,height*.54,w*.86,2,'#59727b')+full)+'</g>'
  }
  const scene=(x,y,w,height)=>{
    if(kind==='monthly-gap') return gap(x,y,w,height)
    if(kind==='label-proof') return proof(x,y,w,height)
    if(art) return '<image href="'+art+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+height+
      '" preserveAspectRatio="xMidYMid '+(p.character || (p.feature.discovery && !tube && (!social || p.franchise==='architecture'))?'meet':'slice')+'"/>'
    // A copy-editing specimen, never presented as a measured app result.
    if(p.franchise!=='comparison') throw Error('Missing source art')
    const line=(s,dy,c)=>text(s,x+w*.07,y+height*dy,w*.17,w*.86,c)
    return rect(x,y,w,height,color)+note('Dictation exercise',x+w*.07,y+height*.14,w*.047,w*.86,paper)
      +line('Send it, um,',social ? .34 : .37,paper)+line('today.',.55,paper)
      +rect(x+w*.07,y+height*.65,w*.86,2,paper)
      +line('Send it today.',.86,'#fff0a8')
  }
  let body=rect(0,0,1200,h,paper)
  const mast=mark(52,36,46)+text('FrankX',112,72,37,190)
  if(plate) {
    const rows=p.panel.table
    if(rows.length<2||rows.length>4) throw Error('Revise plate')
    body+=mast+note(p.panel.label,604,70,26,536)
      +text(p.title,52,174,66,1090)
    const stride=372/rows.length
    rows.forEach(([key,value],i)=>{
      const y=218+stride*i
      body+=rect(52,y,1096,2,color)+note('0'+(i+1),52,y+stride*.65,26,66)
        +text(key,148,y+stride*.65,42,450)+text(value,638,y+stride*.65,44,505,color)
    })
    body+=rect(52,590,1096,2,color)+note('FrankX / '+p.sectionTitle,52,642,24,1096)
  } else if(tube) {
    // Keep the bottom right free for the player's duration badge.
    if(kind==='monthly-gap') {
      const {max,pro}=p.feature.pricing
      body+=rect(0,0,1200,h,ink)+mark(50,45,75)
        +note('USD / month',150,103,44,540,paper)
        +text('Pro $'+pro,50,311,128,440,paper)+text('Max $'+max,563,311,128,588,'#ffce79')
        +rect(50,370,1096,3,paper)+text(p.title,47,575,146,1010,'#ffce79')
    } else if(kind==='label-proof') {
      body+=proof(0,0,1200,480)+rect(0,480,1200,195,color)
        +text(p.title,48,609,129,927,paper)+mark(1080,26,70)
    } else if(p.feature.discovery) {
      // The subject occupies its own aperture. Keep duration badges off the hook.
      const rows=p.feature.discovery
      if(!art || rows.length!==3 || rows.join(' ')!==p.title) throw Error('Discovery copy drift')
      const width=s=>[...s].reduce((n,k)=>n+display.chars[k][0],0)/display.em
      const size=Math.min(158,626/Math.max(...rows.map(width)))
      if(size<110) throw Error('Shorten discovery hook')
      body+=rect(0,0,1200,h,ink)+scene(702,0,498,h)+mark(46,34,72)
      rows.forEach((s,i)=>{body+=text(s,40,273+159*i,size,630,i===2?'#ffda8f':paper)})
    } else if(!art) {
      const advance=s=>[...s].reduce((n,k)=>n+display.chars[k][0],0)
      const unit=Math.min(133/display.em,1096/advance('Send it, um, today.'))
      body+=rect(0,0,1200,h,color)+mark(50,45,75)
        +text('Send it, um, today.',52,323,133,1096,paper)
        +rect(52+advance('Send it, ')*unit,293,advance('um,')*unit,11,'#ffb492')
        +text(p.title,55,575,168,980,'#fff0a8')
    } else {
      body+=rect(0,0,1200,h,ink)
        +scene(0,0,1200,487)+mark(28,26,72)
        +rect(0,487,1200,188,color)
        +text(p.title,42,632,150,993,paper)
    }
  } else if(social) {
    body+=mark(58,54,94)+text('FrankX',173,151,134,600)
      +note(p.section,742,143,31,398)+rect(58,192,1084,4,color)
      +text(p.title,52,352,128,1096)+scene(58,407,1084,727)
      +note(p.feature.kicker,58,1215,38,1084)
      +text(p.feature.line,54,1335,90,1092)
      +rect(58,1382,1084,2,color)+note(p.feature.advice,58,1449,31,1084)
  } else if(p.character) {
    body+=rect(0,0,1200,h,'#f1e0c7')+scene(0,0,1200,h-158)
      +rect(0,h-158,1200,158,paper)+mark(55,h-107,58)
      +text(p.title,154,h-43,103,990)
  } else {
    body+=mast+note(p.section,52,145,27,472)+rect(52,169,465,2,color)
      +title(49,218,474,94,12,ink)
      +text(p.thesis,52,h-55,31,474,color)
      +scene(558,0,642,h)
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+p.width+'" height="'+p.height+
    '" viewBox="0 0 1200 '+h+'" role="img"><title>'+escape(p.title)+'</title><desc>'+
    escape(p.alt)+'</desc>'+body+'</svg>'
}
