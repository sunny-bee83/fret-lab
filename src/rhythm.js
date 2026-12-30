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
 ['Quarter notes', [0,4,8,12]],['Whole notes',[0]],['Half notes',[0,8]],['Quarter notes',[0,4,8,12]],
 ['Eighth notes',[0,2,4,6,8,10,12,14]],['Swing eighths',[0,2,4,6,8,10,12,14]],
 ['Syncopated',[0,6,8,14]],['Offbeats',[2,6,10,14]],['Funk · 16ths',[0,3,6,7,10,12,15]],
 ['Bossa nova',[0,6,8,14]],['Custom',[]],['Sixteenth notes',Array.from({length:16},(_,i)=>i)],['Triplets',Array.from({length:12},(_,i)=>i*4/3)]
]
// Keep published preset IDs stable. Preset 3 is the legacy quarter override.
const CUSTOM=10,TRIPLETS=12
const tripletBars=[Array.from({length:4},()=>[1,1,1])]
let custom=[0,4,8,12],pulse=-1,noteIndex=-1,carryOffset=0,subTimers=[]
// A custom phrase contains 1–16 bars, each with four independent beat grids.
// Integer ticks (12 per quarter) represent quarters, eighths, triplets and
// sixteenths exactly. Convert to the existing score's sixteenth units only at its boundary.
let customBars=null,rhythmDraft=null,draftPreset=0,committedPreset=0
const MAX_RHYTHM_BARS=16
const cloneRhythm=bars=>bars.map(b=>b.map(p=>p.slice()))
const validRhythmBars=bars=>Array.isArray(bars)&&bars.length>=1&&bars.length<=MAX_RHYTHM_BARS&&bars.every(b=>Array.isArray(b)&&b.length===4&&b.every(p=>Array.isArray(p)&&p.length>=1&&p.length<=4&&p.every(n=>n===0||n===1)))
const rhythmIndex=()=>rhythmDraft?draftPreset:idx('rhythm')
const rhythmic=()=>rhythmIndex()>0
const customActive=()=>rhythmIndex()===CUSTOM&&validRhythmBars(customBars)
const activeBars=()=>rhythmIndex()===TRIPLETS?tripletBars:customBars
const mixedRhythm=()=>rhythmIndex()===TRIPLETS||customActive()
const hits=()=>rhythmIndex()===CUSTOM?custom:rhythms[rhythmIndex()][1]
const mixedBar=(measure,bars=activeBars())=>bars[((measure%bars.length)+bars.length)%bars.length]
function mixedSlots(measure,bars=activeBars()){
 return mixedBar(measure,bars).flatMap((pattern,b)=>pattern.map((on,j)=>{
  const ticks=12/pattern.length,start=b*12+j*ticks
  return {ticks:start,end:start+ticks,t:start/3,length:ticks/3,on:!!on,beat:b,sub:j,div:pattern.length,tuplet:pattern.length===3}
 }))
}
const rhythmAttackCount=(measure)=>mixedRhythm()?mixedSlots(measure).filter(s=>s.on).length:hits().length
function attacksBefore(measure){
 if(!mixedRhythm())return measure*hits().length
 const counts=activeBars().map(b=>b.flat().filter(Boolean).length)
 return Math.floor(measure/counts.length)*counts.reduce((a,b)=>a+b,0)+counts.slice(0,measure%counts.length).reduce((a,b)=>a+b,0)
}
function scaleRhythmBars(ns){
 if(!mixedRhythm())return Math.ceil(ns.length/hits().length)
 const attacks=attacksBefore(activeBars().length)
 return activeBars().length*(attacks?Math.max(1,Math.ceil(ns.length/attacks)):1)
}
const practiceBars=()=>customActive()?customBars.length:+$('bars').value
function legacyToBars(list){
 return [Array.from({length:4},(_,b)=>{
  const positions=list.filter(t=>t>=b*4&&t<(b+1)*4)
  const div=positions.some(t=>t%2)?4:positions.some(t=>t%4)?2:1
  return Array.from({length:div},(_,j)=>Number(positions.includes(b*4+j*4/div)))
 })]
}
function mixedRhythmPlan(ns,measure){
 const slots=mixedSlots(measure),offset=attacksBefore(measure)
 let next=offset
 return slots.filter(s=>s.on).map(s=>{
  let i=ns.length?next++%ns.length:-1
  if(scales&&rhythmIndex()===TRIPLETS&&next>ns.length)i=-1
  if(quickCadence())i=s.beat
  if(walking()){
   const first=measure===1?0:s.beat<2?0:2
   const count=measure===1?4:2
   const k=slots.filter(x=>x.on&&x.beat>=first&&x.t<s.t).length
   i=measure*4+first+k%count
  }
  return {...s,i,n:ns[i]}
 })
}

const stepSize=()=>+$('division').value===4?1:2
const swung=t=>rhythmIndex()===5&&t%4===2?t+2/3:t
function resetClock(){
 subTimers.forEach(clearTimeout);subTimers=[];pulse=noteIndex=-1
 if(beat<0)carryOffset=0
}
function rhythmPlan(ns,measure=bar){
 if(mixedRhythm())return mixedRhythmPlan(ns,measure)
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
// ID 0 preserves original exercise timing in saved exercises. Explicit choices
// retain their own IDs, including quarter notes (3) and whole notes (1).
function syncExercisePulse(ns){
 const whole=!scales&&!quickCadence()&&!walking()&&ns.length===0
 const menu=$('rhythm'),automatic=menu.selectedIndex===0
 const original=menu.options[0]
 original.text=whole?'Whole notes':'Quarter notes'
 original.value=original.text
 original.hidden=!automatic
 menu.options[1].hidden=automatic&&whole
 menu.options[3].hidden=automatic&&!whole
 menu.options[3].value='Quarter notes'
}
function rhythmUI(ns){
 syncExercisePulse(ns)
 const isMixed=customActive(),r=rhythmIndex()
 const clipped=isMixed&&(quickCadence()||walking())&&customBars.length>(walking()?2:1)
 $('rhythmSummary').hidden=!isMixed
 $('rhythmSummary').classList.toggle('rhythmWarning',clipped)
 $('rhythmSummary').textContent=isMixed?'Custom · '+customBars.length+(customBars.length===1?' bar':' bars'):rhythms[r][0]
 if(clipped)
  $('rhythmSummary').textContent+=' · short cadence'
 $('bars').parentNode.hidden=scales||quickCadence()||walking()||isMixed
 $('carryLabel').hidden=true
 $('pulseHelp').textContent=rhythmDraft?'Filled = note · empty = rest.': ''
 $('editPulse').hidden=false
}
function draftFrom(r){
 if(r===TRIPLETS)return cloneRhythm(tripletBars)
 if(validRhythmBars(customBars))return cloneRhythm(customBars)
 const shared=pref()?.lastCustomRhythm
 if(validRhythmBars(shared))return cloneRhythm(shared)
 return legacyToBars(r===CUSTOM?custom:rhythms[r===0&&$('rhythm').options[1].hidden?1:r][1])
}
function closeRhythmEditor(){
 rhythmDraft=null;$('pulseEditor').hidden=true;$('shareExercise').disabled=false
 $('editPulse').setAttribute('aria-expanded','false');$('editPulse').title='Edit rhythm'
 $('editPulse').setAttribute('aria-label','Edit rhythm')
}
function openRhythmEditor(){
 if(rhythmDraft)return
 pause();draftPreset=committedPreset
 rhythmDraft=draftFrom(draftPreset);$('shareExercise').disabled=true
 $('rhythm').selectedIndex=CUSTOM
 $('pulseEditor').hidden=false;$('editPulse').hidden=false
 $('editPulse').setAttribute('aria-expanded','true');$('editPulse').title='Cancel rhythm edit'
 $('editPulse').setAttribute('aria-label','Cancel rhythm edit')
 $('pulseHelp').textContent='Filled = note · empty = rest.'
 renderRhythmDraft();syncPracticeToolbar()
}
const subdivisionNames=['','Quarter','Eighths','Triplet','16ths']
function renderRhythmDraft(focusKey){
 const grid=$('pulseGrid')
 grid.replaceChildren()
 for(const [i,bar] of rhythmDraft.entries()){
  const block=document.createElement('section');block.className='rhythmBar'
  const header=document.createElement('div');header.className='rhythmBarHead'
  const heading=document.createElement('strong');heading.textContent='Bar '+(i+1);header.append(heading)
  for(const [name,icon,action] of [
   ['Duplicate','copy',()=>{rhythmDraft.splice(i+1,0,bar.map(p=>p.slice()));renderRhythmDraft('bar-'+(i+1)+'-beat-0')}],
   ['Remove','trash',()=>{rhythmDraft.splice(i,1);renderRhythmDraft('bar-'+Math.min(i,rhythmDraft.length-1)+'-beat-0')}]
  ]){
   const btn=document.createElement('button');btn.type='button';btn.className='rhythmIcon'
   btn.textContent=icon==='copy'?'⧉':'×';btn.title=name+' bar '+(i+1);btn.setAttribute('aria-label',btn.title)
   btn.disabled=icon==='copy'?rhythmDraft.length===MAX_RHYTHM_BARS:rhythmDraft.length===1
   btn.onclick=action;header.append(btn)
  }
  block.append(header)
  const beats=document.createElement('div');beats.className='rhythmBeats'
  for(const [j,pattern] of bar.entries()){
   const box=document.createElement('div');box.className='rhythmBeat'
   const label=document.createElement('label');label.textContent='Beat '+(j+1)
   const sel=document.createElement('select');sel.dataset.focus='bar-'+i+'-beat-'+j
   sel.setAttribute('aria-label','Bar '+(i+1)+', beat '+(j+1)+', subdivision')
   for(let d=1;d<=4;d++)sel.add(new Option(subdivisionNames[d],String(d)))
   sel.value=String(pattern.length)
   sel.onchange=()=>{const d=+sel.value;bar[j]=Array(d).fill(1);renderRhythmDraft(sel.dataset.focus)}
   label.append(sel);box.append(label)
   const steps=document.createElement('div');steps.className='rhythmCells';steps.style.setProperty('--subdivision',pattern.length)
   const counts=pattern.length===1?[j+1]:pattern.length===2?[j+1,'&']:pattern.length===3?[j+1,'tri','let']:[j+1,'e','&','a']
   for(const [k,on] of pattern.entries()){
    const cell=document.createElement('div');cell.className='rhythmCell'
    const btn=document.createElement('button');btn.type='button'
    const update=()=>{
     btn.setAttribute('aria-pressed',Boolean(pattern[k]));btn.textContent=pattern[k]?'●':''
     btn.setAttribute('aria-label','Bar '+(i+1)+', beat '+(j+1)+', subdivision '+(k+1)+': '+(pattern[k]?'note':'rest'))
    }
    update();btn.onclick=()=>{pattern[k]=1-pattern[k];update()}
    const count=document.createElement('small');count.textContent=counts[k]
    cell.append(btn,count);steps.append(cell)
   }
   box.append(steps);beats.append(box)
  }
  block.append(beats);grid.append(block)
 }
 $('addRhythmBar').disabled=rhythmDraft.length>=MAX_RHYTHM_BARS
 $('rhythmDraftHint').textContent=quickCadence()||walking()?'Short cadences use '+(walking()?'two bars':'one bar')+'. Choose full-bar timing to use the entire rhythm.':''
 if(focusKey)grid.querySelector('[data-focus="'+focusKey+'"]')?.focus({preventScroll:true})
}
function setPreset(){
 const r=idx('rhythm')
 if(r===CUSTOM){openRhythmEditor();return}
 closeRhythmEditor();committedPreset=r
 $('division').value=hits().some(x=>x%2)?'4':'2'
 $('sustain').checked=![7,8].includes(r)
 restart(()=>{if(quickCadence()||walking())cursor=0})
}
function addRhythmOptions(menu){
 rhythms.forEach(([label],i)=>{
  const option=new Option(label,i===3?'Straight quarters':label)
  option.hidden=menu.id==='sampleChoice'?i===0:i===3
  menu.add(option)
 })
}
addRhythmOptions($('rhythm'))
$('rhythm').onchange=setPreset
$('resetPulse').onclick=()=>{if(!rhythmDraft)return;rhythmDraft=legacyToBars([0,4,8,12]);renderRhythmDraft()}
$('editPulse').onclick=()=>{if(rhythmDraft)cancelRhythmDraft();else openRhythmEditor()}
function cancelRhythmDraft(){
 $('rhythm').selectedIndex=draftPreset;closeRhythmEditor();render();$('rhythm').focus({preventScroll:true})
}
$('cancelRhythm').onclick=cancelRhythmDraft
$('addRhythmBar').onclick=()=>{
 if(rhythmDraft.length>=MAX_RHYTHM_BARS)return
 rhythmDraft.push(Array.from({length:4},()=>[1,1,1,1]))
 renderRhythmDraft('bar-'+(rhythmDraft.length-1)+'-beat-0')
}
$('applyRhythm').onclick=()=>{
 if(!validRhythmBars(rhythmDraft))return
 customBars=cloneRhythm(rhythmDraft);if(pref())pref().lastCustomRhythm=cloneRhythm(customBars)
 custom=[0,4,8,12];closeRhythmEditor()
 committedPreset=CUSTOM;$('rhythm').selectedIndex=CUSTOM
 $('division').value='4';$('sustain').checked=false;$('carry').selectedIndex=1
 restart(()=>{if(quickCadence()||walking())cursor=0});savePrefs()
 $('rhythm').focus({preventScroll:true})
}
function rhythmScaleTick(sec){
 if(stage==='intro'){scaleTick(sec);return}
 if(++beat===4){
 beat=0
 if(++bar>=scaleRhythmBars(run())){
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
 const duration=at(e.end!==undefined?e.end/3:e.t+e.length)-at(e.t)
 if(!e.n){
 if(!scales&&!ns.length)for(const n of studying?chart[cursor].tones:intervals(qual()))tone(48+(studying?chart[cursor].pc:pitch(pos,qual()))+n,'piano',duration*.98,'piano',now+at(e.t))
 continue
 }
 tone(e.n.m,'bass',duration*.98,'bass',now+at(e.t),rhythmIndex()===9&&e.t%4?.66:1,true)
 }
 const subdivisions=mixedRhythm()?mixedSlots(bar).filter(s=>s.beat===beat).map(s=>s.t):Array.from({length:4/stepSize()},(_,k)=>from+k*stepSize())
 for(const t of subdivisions){
 const update=()=>{
 pulse=t;noteIndex=plan.find(e=>mixedRhythm()?e.t===t:t>=e.t&&t<e.t+e.length)?.i??-1
 highlight()
 }
 if(t===from)update()
 else subTimers.push(setTimeout(()=>onAudioTime(now+at(t),update),Math.max(0,(now+at(t)-ctx.currentTime-.016)*1000)))
 }
}
function rhythmHighlight(){
 for(const frame of $('systems').querySelectorAll('.measureFrame')){
 const active=running&&!countdown&&beat>=0&&+frame.dataset.measure===bar
 frame.classList.toggle('activeMeasure',active)
 for(const b of frame.querySelectorAll('[data-time]'))b.classList.toggle('hit',active&&pulse>=+b.dataset.time-1e-8&&pulse<+b.dataset.until-1e-8)
 }
 followWrittenRhythm()
}
function saveRhythm(p){
 if(!studying&&!scales)p.arc=arc
 p.rhythms??={}
 p.rhythms[studying?'harmony':scales?'scales':'circle']={preset:rhythmIndex(),custom,size:stepSize(),hold:$('sustain').checked,carry:idx('carry'),bars:customBars}
}
function restoreRhythm(p){
 const r=p.rhythms?.[studying?'harmony':scales?'scales':'circle']||{}
 arc=Array.isArray(p.arc)&&p.arc.every(i=>Number.isInteger(i)&&i>=0&&i<12)?p.arc.slice():[]
 if(arc.length&&!arc.includes(pos))pos=arc[0]
 anchor=null;picking=false;carryOffset=0;resetClock()
 $('rhythm').selectedIndex=rhythms[r.preset]?r.preset:0
 committedPreset=idx('rhythm');customBars=validRhythmBars(r.bars)?cloneRhythm(r.bars):null
 custom=r.custom?.length?r.custom:[0,4,8,12]
 $('division').value=r.size===1?'4':'2'
 $('sustain').checked=r.hold??true;$('carry').selectedIndex=r.carry||0
 closeRhythmEditor()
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
  while(j<parts.length&&parts[j].n&&parts[j].len<=3&&Math.floor(parts[j].t/4)===beat&&parts[j].t+parts[j].len<=beat*4+4+1e-8)j++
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
 const {n,len}=f,base=f.tuplet?2:len===12?8:len===6?4:len===3?2:len,dotted=!f.tuplet&&base!==len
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
 const mixed=!phrasing&&activeRhythm&&typeof mixedRhythm==='function'&&mixedRhythm()
 const count=phrasing?activePhrase().bars.length:mixed?(scales?scaleRhythmBars(ns):walking()?2:quickCadence()?1:practiceBars()):sequential?Math.ceil(ns.length/(activeRhythm&&scales?hits().length:4)):1
 const pages=document.createElement('div'),tabPages=phrasing&&show(3)&&!notationOnly?document.createElement('div'):null,widths=[]
 pages.className='measureSet'+(activeRhythm?' subdivided':'')
 if(tabPages)tabPages.className='measureSet phraseMeasureSet'
 if(phrasing)pages.classList.add('phraseMeasureSet')
 const activeBar=Math.max(0,bar)
 const first=activeRhythm&&count>4?Math.floor(activeBar/4)*4:0
 const end=activeRhythm&&count>4?Math.min(count,first+4):count
 for(let measure=first;measure<end;measure++){
  const index=sequential||mixed?measure:activeBar
  const plan=phrasing?phrasePlan(index):activeRhythm?rhythmPlan(ns,index):quarterPlan(ns,sequential?measure:0)
  const frame=document.createElement('div'),fragments=mixed?mixedSlots(index).map(slot=>{
   const hit=plan.find(e=>e.ticks===slot.ticks)
   return {...slot,len:slot.length,n:hit?.n,i:hit?.i,tied:false,toNext:false}
  }):writtenBar(plan,phrasing?activePhrase().beats*4:16)
  frame.className='pulseScore measureFrame'
  frame.dataset.measure=index
  const width=Math.max(220,62+Math.max(...fragments.map(f=>16/f.len*34)))
  frame.style.minWidth=width+'px';widths.push(width)
  frame.innerHTML=$('musicTemplate').innerHTML
  frame.querySelector('.notation').hidden=!show(4);frame.querySelector('.tabs').hidden=!show(3)
  for(const f of fragments)if(f.n)f.n=staffNote(f.n)
  const meter=phrasing?activePhrase().beats:4
  const context=' · '+meter+'/4 · Bar '+(index+1)+(!phrasing&&activeRhythm&&rhythmIndex()===5?' · Swing 2:1':'')
  setScoreClef(frame,fragments.map(f=>f.n).filter(Boolean),context)
  const score=frame.querySelector('.staff'),tab=frame.querySelector('.tab')
  // Meter is outside the note grid. Each frame is one full measure, never a midpoint guess.
  frame.querySelector('.score').insertAdjacentHTML('beforeend','<span class="meter44" aria-label="'+(meter===4?'Four':'Two')+' four time"><b>'+meter+'</b><b>4</b></span>')
  const cols=fragments.map(f=>'minmax(0,'+f.len+'fr)').join(' ')
  score.style.gridTemplateColumns=cols
  const seen=new Map(),beams=beamGroups(fragments)
  const data=f=>'data-time="'+f.t+'" data-until="'+(f.ticks!==undefined?f.end/3:f.t+f.len)+'"'
  score.innerHTML=fragments.map((f,i)=>{
   const {n,len}=f,b=beams[i],ink=scoreNote(f,seen,b)
   // All noteheads are 21px from their cell start. Link stems across cell widths.
   const stemLeft=b?.down?15:27
   const line=(y,cls='')=>'<span aria-hidden="true" class="beamLink '+cls+'" style="left:'+stemLeft+'px;top:'+y+'px"></span>'
   const secondary=b?b.y+(b.down?-7:7):0
   const tieAbove=n&&(b?b.down:n.y<=76)
   const links=b?(b.next?line(b.y):'')+(b.second?line(secondary):'')+(b.hook?line(secondary,'hook '+b.hook):''):''
   return '<div '+data(f)+' class="writtenSlot"><svg role="img" aria-label="Bar '+(index+1)+', '+(n?n.name:'Rest')+', '+(f.tuplet?'eighth-note triplet':durationName[len])+(f.tied?', tied from previous note':'')+(f.toNext?', tied to next note':'')+'" viewBox="-20 0 40 166" stroke="currentColor" stroke-width="1.5" fill="currentColor">'+ink+'</svg>'+links+(f.tuplet&&f.sub===0?'<span class="tupletMark" aria-hidden="true"><b>3</b></span>':'')+(f.toNext?'<span aria-hidden="true" class="writtenTie'+(tieAbove?' above':'')+'" style="top:'+(n.y+(tieAbove?-15:6))+'px"></span>':'')+'</div>'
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
 }else{
  if(widths.length>1){
   // One scrolling system. Keep measures separate for timing and highlighting.
   pages.className+=' continuousScore'
   pages.style.gridTemplateColumns=widths.map(w=>'minmax('+w+'px,1fr)').join(' ')
   const frames=Array.from(pages.children)
   const scores=frames.map(f=>f.querySelector('.score'))
   const top=Math.max(...scores.map(s=>parseFloat(s.style.marginTop)||0))
   const bottom=Math.max(...frames.map(f=>parseFloat(f.querySelector('.notation').style.paddingBottom)||0))
   frames.forEach((f,i)=>{
    scores[i].style.marginTop=top+'px'
    f.querySelector('.notation').style.paddingBottom=bottom+'px'
    if(!i)return
    const caption=f.querySelector('.clefName')
    caption.textContent='Bar '+(+f.dataset.measure+1)
    caption.disabled=true
    if(!notationOnly){
     const heading=f.querySelector('.tabs h2')
     heading.textContent=show(4)?'':'Bar '+(+f.dataset.measure+1)
     heading.className='continuationTitle'
    }
   })
  }
  area.append(pages)
 }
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
