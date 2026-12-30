// Circle selection uses the same twelve angular positions on all rings.
let arc=[],picking=false,anchor=null,dragStart=null,ignoreClick=false
function arcRange(a,b,d){
 const out=[a]
 while(out.at(-1)!==b&&out.length<12)out.push((out.at(-1)+d+12)%12)
 return out
}
function circleNext(n=1){
 if(arc.length)return arc[(arc.indexOf(pos)+n+arc.length)%arc.length]
 return (pos+n*dir()+12)%12
}
function loopUI(){
 $('arcTools').hidden=scales||studying
 $('arcPick').hidden=!picking
 $('arcPick').setAttribute('aria-pressed',picking)
 $('arcPick').textContent=picking?'Cancel':arc.length?'Edit loop':'↻ Loop'
 glyph($('arcDir'),dir()>0?'M20 10a8 8 0 1 0-1 7M20 4v6h-6':'M4 10a8 8 0 1 1 1 7M4 4v6h6',dir()>0?'Clockwise. Switch to counterclockwise':'Counterclockwise. Switch to clockwise')
 // Keep chord names in the practice cue and in the selected wheel cells.
 $('arcHint').textContent=picking?(anchor===null?'Tap first chord':'Tap last chord'):''
 $('circle').classList.toggle('selecting',picking)
 if(scales||studying)return
 const active=ring(qual()),selected=picking?(anchor===null?[]:[anchor]):arc
 if(!selected.length)return
 for(const g of $('circle').querySelectorAll('[data-i]')){
 const yes=selected.includes(+g.dataset.i)&&ring(+g.dataset.q)===active
 if(!yes)g.classList.add('outsideLoop')
 else{
 const path=g.querySelector('path')
 if(+g.dataset.i!==pos)path.setAttribute('fill',paint(rings[active][+g.dataset.i],!show(5))[0]+'44')
 }
 }
 // Only draw a continuous arc when adjacent fifths were selected.
 if(selected.some((key,i)=>i&&key!==(selected[i-1]+dir()+12)%12))return
 const r=[195,148,105][active],a=(selected[0]-dir()*.48)*Math.PI/6
 const span=(selected.length-.04)*Math.PI/6,b=a+span*dir()
 const xy=t=>r*Math.sin(t)+' '+(-r*Math.cos(t))
 $('circle').insertAdjacentHTML('beforeend','<path pointer-events="none" fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" d="M'+xy(a)+' A'+r+' '+r+' 0 '+(span>Math.PI?1:0)+' '+(dir()>0?1:0)+' '+xy(b)+'"/>')
}
function selectArc(g,end){
 const i=+g.dataset.i
 if(anchor===null){
 anchor=i
 if(!four()&&ring(+g.dataset.q)!==ring(qual())){
 $('quality').selectedIndex=+g.dataset.q
 if(ex()>=13&&ex()<=16&&!seventh(qual()))$('exercise').selectedIndex=0
 }
 if(end==null){render();$('circle').querySelector('[data-i="'+i+'"][data-q="'+(four()?0:qual())+'"]')?.focus({preventScroll:true});return}
 }
 once=false;arc=arcRange(anchor,end??i,dir());pos=anchor;anchor=null;picking=false
 triadIndex=0;restart(()=>{if(quickCadence()||walking())cursor=0});savePrefs()
}
$('arcPick').onclick=()=>{pause();anchor=null;picking=!picking;render()}
$('arcDir').onclick=()=>{$('direction').selectedIndex=1-idx('direction');$('direction').onchange()}
$('circle').addEventListener('pointerdown',e=>{
 const g=e.target.closest('[data-i]');ignoreClick=false
 if(!g||!picking)return
 dragStart=g;$('circle').setPointerCapture(e.pointerId)
})
$('circle').addEventListener('pointerup',e=>{
 if(!dragStart)return
 const g=document.elementFromPoint(e.clientX,e.clientY)?.closest('#circle [data-i]')
 const start=dragStart;dragStart=null;ignoreClick=true
 if(g)selectArc(start,+start.dataset.i===+g.dataset.i?null:+g.dataset.i)
})
$('circle').onpointercancel=()=>dragStart=null

// A bar has 16 written positions. Swing moves the second eighth to 2/3.
