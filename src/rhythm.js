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
