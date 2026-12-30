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
const rhythms=[
 ['As written', [0,4,8,12]],['Whole notes',[0]],['Half notes',[0,8]],['Straight quarters',[0,4,8,12]],
 ['Straight eighths',[0,2,4,6,8,10,12,14]],['Swing eighths',[0,2,4,6,8,10,12,14]],
 ['Syncopated',[0,6,8,14]],['Offbeats',[2,6,10,14]],['Funk · 16ths',[0,3,6,7,10,12,15]],
 ['Bossa nova',[0,6,8,14]],['Custom',[]]
]
const CUSTOM=rhythms.length-1
let custom=[0,4,8,12],pulse=-1,noteIndex=-1,carryOffset=0,subTimers=[]
const rhythmic=()=>idx('rhythm')>0
const hits=()=>idx('rhythm')===CUSTOM?custom:rhythms[idx('rhythm')][1]
const stepSize=()=>+$('division').value===4?1:2
const swung=t=>idx('rhythm')===5&&t%4===2?t+2/3:t
function resetClock(){
 subTimers.forEach(clearTimeout);subTimers=[];pulse=noteIndex=-1
 if(beat<0)carryOffset=0
}
function rhythmPlan(ns,measure=bar){
 const list=hits(),hold=$('sustain').checked
 const offset=scales?measure*list.length:idx('carry')?carryOffset:0
 return list.map((t,k)=>{
 const limit=list[k+1]??16
 let i=ns.length?(offset+k)%ns.length:-1,end=16
 if(scales)i=offset+k<ns.length?offset+k:-1
 if(quickCadence()){i=Math.floor(t/4);end=(i+1)*4}
 if(walking()){
 const first=measure===1?0:t<8?0:8
 end=measure===1?16:first+8
 i=measure*4+first/4+(k-list.findIndex(v=>v>=first))%((end-first)/4)
 }
 const length=Math.min(limit,end,hold?16:t+stepSize())-t
 return {t,i,length,n:ns[i]}
 })
}
function phraseNotes(){return studying?item().notes:scales?run():current()}
function rhythmUI(ns){
 const active=rhythmic(),steps=hits(),size=stepSize()
 $('rhythmSummary').textContent=rhythms[idx('rhythm')][0]
 $('carryLabel').hidden=scales||walking()||quickCadence()
 $('pulseHelp').textContent=(active?steps.length+(steps.length===1?' attack · ':' attacks · '):'')+(idx('rhythm')===5?'Swing 2:1 · editing switches to straight time.':scales?'The scale continues across bars.':walking()||quickCadence()?'Notes stop at chord changes.':'Tap a dot to add or remove a note.')
 const grid=$('pulseGrid')
 grid.style.setProperty('--steps',16/size)
 const plan=rhythmPlan(ns)
 const focus=grid.contains(document.activeElement)?document.activeElement.dataset.t:null
 grid.replaceChildren()
 for(let t=0;t<16;t+=size){
 const e=plan.find(x=>x.t===t),b=document.createElement('button')
 const count=t%4?['','e','&','a'][t%4]:String(1+t/4)
 b.dataset.t=t;if(t%4===0)b.className='down';b.setAttribute('aria-pressed',!!e)
 b.setAttribute('aria-label','Beat '+(1+Math.floor(t/4))+(t%4?' '+count:'')+(e?.n?' '+e.n.name:''))
 b.innerHTML='<small>'+count+'</small><i></i>'
 if(e)b.style.setProperty('--dot',e.n?paint(e.n.name,!show(5))[0]:'var(--ink)')
 b.onclick=()=>{
 if(e&&steps.length===1){$('pulseHelp').textContent='Keep one attack. Add another before removing this one.';return}
 custom=e?steps.filter(x=>x!==t):[...steps,t].sort((a,b)=>a-b)
 $('rhythm').selectedIndex=CUSTOM;restart(()=>{if(quickCadence()||walking())cursor=0})
 $('pulseGrid').querySelector('[data-t="'+t+'"]')?.focus({preventScroll:true})
 }
 grid.append(b)
 if(focus===String(t))b.focus({preventScroll:true})
 }
}
function setPreset(){
 const r=idx('rhythm')
 $('division').value=hits().some(x=>x%2)?'4':'2'
 $('sustain').checked=![7,8].includes(r)
 $('pulseEditor').hidden=r!==CUSTOM
 $('editPulse').setAttribute('aria-expanded',!$('pulseEditor').hidden)
 restart(()=>{if(quickCadence()||walking())cursor=0})
}
rhythms.forEach(([label])=>$('rhythm').add(new Option(label)))
$('rhythm').onchange=setPreset
$('resetPulse').onclick=()=>{$('rhythm').selectedIndex=0;custom=[0,4,8,12];$('carry').selectedIndex=0;setPreset()}
$('editPulse').onclick=()=>{
 $('pulseEditor').hidden=!$('pulseEditor').hidden
 $('editPulse').setAttribute('aria-expanded',!$('pulseEditor').hidden)
 syncPatternUI()
}
$('division').onchange=()=>{
 if(stepSize()===2&&hits().some(x=>x%2)){
 custom=[...new Set(hits().map(x=>x-x%2))];$('rhythm').selectedIndex=CUSTOM
 }
 restart(()=>{if(quickCadence()||walking())cursor=0})
}
for(const id of ['carry','sustain'])$(id).onchange=()=>restart(()=>{
 if(quickCadence()||walking())cursor=0
 if(!rhythmic()||id==='sustain'&&idx('rhythm')!==5){custom=[...hits()];$('rhythm').selectedIndex=CUSTOM}
})
function rhythmScaleTick(sec){
 if(stage==='intro'){scaleTick(sec);return}
 if(++beat===4){
 beat=0
 if(++bar*hits().length>=run().length){
 bar=0
 if(stage==='demo'&&$('echo').checked)stage='turn'
 else{
 if(idx('cycle'))move(1,true)
 beginScale();render()
 if(stage==='intro'){scaleTick(sec);return}
 beat=0
 }
 }
 render()
 }
 if(idx('backing')===2)startDrone()
 if(idx('backing')===3&&!beat)[0,2,4,6].forEach(j=>tone(48+tonic+(idx('mode')===9&&j===6?9:modeSteps[idx('mode')][j]),'piano',sec*3.9))
 tone(beat?84:91,'click',.07,'click')
}
function scheduleRhythm(sec){
 const ns=phraseNotes(),plan=rhythmPlan(ns),from=beat*4,now=beatAt
 subTimers.forEach(clearTimeout);subTimers=[]
 const at=t=>(swung(t)-from)*sec/4
 for(const e of plan){
 if(e.t<from||e.t>=from+4||scales&&stage==='turn')continue
 const duration=at(e.t+e.length)-at(e.t)
 if(!e.n){
 if(!scales&&!ns.length)for(const n of studying?chart[cursor].tones:intervals(qual()))tone(48+(studying?chart[cursor].pc:pitch(pos,qual()))+n,'piano',duration*.98,'piano',now+at(e.t))
 continue
 }
 tone(e.n.m,'bass',duration*.98,'bass',now+at(e.t),idx('rhythm')===9&&e.t%4?.66:1,true)
 }
 for(let t=from;t<from+4;t+=stepSize()){
 const update=()=>{
 pulse=t;noteIndex=plan.find(e=>t>=e.t&&t<e.t+e.length)?.i??-1
 highlight()
 }
 if(t===from)update()
 else subTimers.push(setTimeout(()=>onAudioTime(now+at(t),update),Math.max(0,(now+at(t)-ctx.currentTime-.016)*1000)))
 }
}
function rhythmHighlight(){
 for(const b of $('pulseGrid').children)b.classList.toggle('playing',running&&+b.dataset.t===pulse)
 for(const frame of $('systems').querySelectorAll('.measureFrame')){
 const active=running&&!countdown&&beat>=0&&+frame.dataset.measure===bar
 frame.classList.toggle('activeMeasure',active)
 for(const b of frame.querySelectorAll('[data-time]'))b.classList.toggle('hit',active&&pulse>=+b.dataset.time&&pulse<+b.dataset.until)
 }
 followWrittenRhythm()
}
function saveRhythm(p){
 if(!studying&&!scales)p.arc=arc
 p.rhythms??={}
 p.rhythms[studying?'harmony':scales?'scales':'circle']={preset:idx('rhythm'),custom,size:stepSize(),hold:$('sustain').checked,carry:idx('carry')}
}
function restoreRhythm(p){
 const r=p.rhythms?.[studying?'harmony':scales?'scales':'circle']||{}
 arc=Array.isArray(p.arc)&&p.arc.every(i=>Number.isInteger(i)&&i>=0&&i<12)?p.arc.slice():[]
 if(arc.length&&!arc.includes(pos))pos=arc[0]
 anchor=null;picking=false;carryOffset=0;resetClock()
 $('rhythm').selectedIndex=rhythms[r.preset]?r.preset:0
 custom=r.custom?.length?r.custom:[0,4,8,12]
 $('division').value=r.size===1?'4':'2'
 $('sustain').checked=r.hold??true;$('carry').selectedIndex=r.carry||0
 $('pulseEditor').hidden=true;$('editPulse').setAttribute('aria-expanded','false')
}
// Written measures use the same sixteenth-slot event plans as playback.
// Complete every 4/4 bar. Use dots when grouping is clear; split offbeat sustains with ties.
const durationName={16:'whole',12:'dotted half',8:'half',6:'dotted quarter',4:'quarter',3:'dotted eighth',2:'eighth',1:'sixteenth'}
function writtenBar(plan,slots=16){
 const parts=[]
 for(let t=0;t<slots;){
  const event=plan.find(x=>x.n&&t>=x.t&&t<x.t+x.length)
  const end=event?event.t+event.length:plan.find(x=>x.n&&x.t>t)?.t??slots
  const len=[16,12,8,6,4,3,2,1].find(d=>t+d<=end&&(
   d===12?!!event&&t===0:d===6?!!event&&t%8===0:d===3?!!event&&t%4===0:t%d===0))
  parts.push({t,len,n:event?.n,i:event?.i,tied:!!event&&event.t<t,toNext:!!event&&t+len<end})
  t+=len
 }
 return parts
}
// Eighths and sixteenths are beamed only within a beat, without bridging rests.
function beamGroups(parts){
 const result=parts.map(()=>null)
 for(let i=0;i<parts.length;){
  const f=parts[i]
  if(!f.n||f.len>3){i++;continue}
  const beat=Math.floor(f.t/4);let j=i+1
  while(j<parts.length&&parts[j].n&&parts[j].len<=3&&Math.floor(parts[j].t/4)===beat&&parts[j].t+parts[j].len<=beat*4+4)j++
  if(j-i>=2){
   const group=parts.slice(i,j),ys=group.map(x=>x.n.y)
   const down=ys.reduce((a,b)=>a+b,0)/ys.length<=76
   const y=down?Math.max(...ys)+33:Math.min(...ys)-33
   for(let k=i;k<j;k++){
    const second=parts[k].len===1,next=k+1<j&&parts[k+1].len===1,prev=k>i&&parts[k-1].len===1
    result[k]={down,y,next:k+1<j,second:second&&next,hook:second&&!next&&!prev?(k+1<j?'right':'left'):''}
   }
  }
  i=j
 }
 return result
}
function scoreNote(f,seen,beam){
 const {n,len}=f,base=len===12?8:len===6?4:len===3?2:len,dotted=base!==len
 let ink=''
 if(n){
  const down=beam?beam.down:n.y<=76,x=down?-6:6,sign=n.name.slice(1),acc=(seen.get(n.y)||'')===sign?'':sign||'♮'
  seen.set(n.y,sign)
  for(let y=112;y<=n.y;y+=12)ink+='<path d="M-12 '+y+'h24"/>'
  for(let y=40;y>=n.y;y-=12)ink+='<path d="M-12 '+y+'h24"/>'
  if(acc)ink+='<text x="-10" y="'+(n.y+6)+'" text-anchor="end" font-size="18" stroke="none">'+acc+'</text>'
  // Filled/open noteheads and stems reflect the notated duration, not pitch colour.
  ink+='<ellipse rx="7" ry="5" transform="translate(0 '+n.y+') rotate(-20)" fill="'+(base>=8?'var(--paper)':paint(n.name,!show(5))[0])+'"/>'
  if(base<16){
   const stem=beam?beam.y:n.y+(down?33:-33)
   ink+='<path d="M'+x+' '+n.y+'V'+stem+'"/>'
   if(!beam)for(let j=0;j<(base===1?2:base===2?1:0);j++)ink+='<path fill="none" stroke-width="3" d="M'+x+' '+(stem+(down?-1:1)*j*7)+'q13 '+(down?-11:11)+' 8 '+(down?-19:19)+'"/>'
  }
  if(dotted)ink+='<circle cx="11" cy="'+(n.y%12===4?n.y-6:n.y)+'" r="2.2" stroke="none"/>'
 }else if(base>=8)ink='<rect x="-6" y="'+(base===16?64:70)+'" width="12" height="6"/>'
 else if(base===4)ink='<path stroke-width="3" fill="none" d="M-3 59l7 10-7 8 7 8q-13-7-6 8"/>'
 else ink='<path stroke-width="2" d="M5 67L-2 87M5 67Q-5 76-5 66"/><circle cx="-5" cy="66" r="3"/>'+(base===1?'<path d="M2 76Q-7 85-7 75"/><circle cx="-7" cy="75" r="3"/>':'')
 return ink
}
function rhythmScore(ns){
 const area=$('systems')
 area.hidden=!ns.length||(!show(3)&&!show(4));area.replaceChildren()
 if(area.hidden)return
 const activeRhythm=phrasing||rhythmic(),sequential=phrasing||scales||walking()
 const count=phrasing?activePhrase().bars.length:sequential?Math.ceil(ns.length/(activeRhythm&&scales?hits().length:4)):1
 const pages=document.createElement('div'),tabPages=phrasing&&show(3)&&!notationOnly?document.createElement('div'):null,widths=[]
 pages.className='measureSet'+(activeRhythm?' subdivided':'')
 if(tabPages)tabPages.className='measureSet phraseMeasureSet'
 if(phrasing)pages.classList.add('phraseMeasureSet')
 const activeBar=Math.max(0,bar)
 const first=activeRhythm&&count>4?Math.floor(activeBar/4)*4:0
 const end=activeRhythm&&count>4?Math.min(count,first+4):count
 for(let measure=first;measure<end;measure++){
  const index=sequential?measure:activeBar
  const plan=phrasing?phrasePlan(index):activeRhythm?rhythmPlan(ns,index):quarterPlan(ns,sequential?measure:0)
  const frame=document.createElement('div'),fragments=writtenBar(plan,phrasing?activePhrase().beats*4:16)
  frame.className='pulseScore measureFrame'
  frame.dataset.measure=index
  const width=Math.max(220,62+Math.max(...fragments.map(f=>16/f.len*34)))
  frame.style.minWidth=width+'px';widths.push(width)
  frame.innerHTML=$('musicTemplate').innerHTML
  frame.querySelector('.notation').hidden=!show(4);frame.querySelector('.tabs').hidden=!show(3)
  for(const f of fragments)if(f.n)f.n=staffNote(f.n)
  const meter=phrasing?activePhrase().beats:4
  const context=' · '+meter+'/4 · Bar '+(index+1)+(!phrasing&&activeRhythm&&idx('rhythm')===5?' · Swing 2:1':'')
  setScoreClef(frame,fragments.map(f=>f.n).filter(Boolean),context)
  const score=frame.querySelector('.staff'),tab=frame.querySelector('.tab')
  // Meter is outside the note grid. Each frame is one full measure, never a midpoint guess.
  frame.querySelector('.score').insertAdjacentHTML('beforeend','<span class="meter44" aria-label="'+(meter===4?'Four':'Two')+' four time"><b>'+meter+'</b><b>4</b></span>')
  const cols=fragments.map(f=>'minmax(0,'+f.len+'fr)').join(' ')
  score.style.gridTemplateColumns=cols
  const seen=new Map(),beams=beamGroups(fragments)
  const data=f=>'data-time="'+f.t+'" data-until="'+(f.t+f.len)+'"'
  score.innerHTML=fragments.map((f,i)=>{
   const {n,len}=f,b=beams[i],ink=scoreNote(f,seen,b)
   // All noteheads are 21px from their cell start. Link stems across cell widths.
   const stemLeft=b?.down?15:27
   const line=(y,cls='')=>'<span aria-hidden="true" class="beamLink '+cls+'" style="left:'+stemLeft+'px;top:'+y+'px"></span>'
   const secondary=b?b.y+(b.down?-7:7):0
   const tieAbove=n&&(b?b.down:n.y<=76)
   const links=b?(b.next?line(b.y):'')+(b.second?line(secondary):'')+(b.hook?line(secondary,'hook '+b.hook):''):''
   return '<div '+data(f)+' class="writtenSlot"><svg role="img" aria-label="Bar '+(index+1)+', '+(n?n.name:'Rest')+', '+durationName[len]+(f.tied?', tied from previous note':'')+(f.toNext?', tied to next note':'')+'" viewBox="-20 0 40 166" stroke="currentColor" stroke-width="1.5" fill="currentColor">'+ink+'</svg>'+links+(f.toNext?'<span aria-hidden="true" class="writtenTie'+(tieAbove?' above':'')+'" style="top:'+(n.y+(tieAbove?-15:6))+'px"></span>':'')+'</div>'
  }).join('')
  if(notationOnly)frame.querySelector('.tabs').remove()
  else {
   // Each string is a real row, not a run of auto-placed grid cells.
   // Percent widths keep attacks aligned to the staff's proportional slots.
   const total=fragments.reduce((sum,f)=>sum+f.len,0)
   tab.innerHTML=tuning.map((_,s)=>'<div class="tabString"><b>'+stringLabel(s)+'</b><div class="tabNotes">'+fragments.map(f=>'<div class="cell" style="--th:1px;width:'+(100*f.len/total)+'%" '+data(f)+'>'+(f.n?.string===s?'<i style="'+style(f.n)+'">'+(f.tied?'–':f.n.f)+'</i>':'')+'</div>').join('')+'</div></div>').join('')
  }
  if(phrasing){
   const label='Bar '+(index+1)+' · '+phraseChordLabel(index)
   if(show(4)){frame.querySelector('.clefName').textContent=(staffClef==='treble'?'Treble':'Bass')+' clef · '+meter+'/4 · '+label;pages.append(frame)}
   if(tabPages){
    const tabFrame=document.createElement('div'),tabs=frame.querySelector('.tabs')
    tabFrame.className='pulseScore measureFrame phraseTabFrame';tabFrame.dataset.measure=index;tabFrame.style.minWidth=width+'px'
    const title=tabs.querySelector('h2');title.textContent=label;title.className='phraseBarLabel';title.removeAttribute('style')
    tabFrame.append(tabs);tabPages.append(tabFrame)
   }
  }else pages.append(frame)
 }
 if(phrasing){
  const cols=widths.map(w=>'minmax('+w+'px,1fr)').join(' ')
  if(show(4)){pages.style.gridTemplateColumns=cols;area.append(pages)}
  if(tabPages){const heading=document.createElement('h2');heading.className='phraseTabHeading';heading.textContent='Tablature';tabPages.style.gridTemplateColumns=cols;area.append(heading,tabPages)}
 }else area.append(pages)
}
// Follow the horizontal playhead only, without pulling the page away from the player.
let lastWrittenPosition=''
function followWrittenRhythm(){
 const area=$('systems')
 if(!running||area.hidden){lastWrittenPosition='';return}
 const note=area.querySelector(show(4)?'.activeMeasure .staff .hit':'.activeMeasure .tab .hit')
 if(!note)return
 const key=bar+':'+pulse
 if(lastWrittenPosition===key)return
 lastWrittenPosition=key
 const bounds=area.getBoundingClientRect(),n=note.getBoundingClientRect()
 if(n.right>bounds.right-12)area.scrollLeft+=n.right-bounds.right+12
 else if(n.left<bounds.left+12)area.scrollLeft-=bounds.left+12-n.left
}
