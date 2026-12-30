const { assert, html, quarterCode, tick, rhythm, extract, v25Plan } = require('../fixtures/sources.cjs')
const rendererSrc=extract('function rhythmScore','// Follow the horizontal')

// Custom mixed rhythms: exact 12-tick beat grids, silent beats and bars, continuous
// note order, full-phrase duration, and audio attack times at multiple tempos.
new Function('assert',v25Plan+quarterCode+`
const idx=id=>id==='rhythm'?CUSTOM:0
const $=id=>({checked:false,value:'4'})
let scales=false,walk=false,quick=false,bar=0,beat=0,beatAt=0,stage='demo',studying=false
const walking=()=>walk,quickCadence=()=>quick
const notes=Array.from({length:7},(_,i)=>({m:40+i,name:'C',y:76,string:0,f:i}))
let ns=notes,attacks=[],visual=[]
const phraseNotes=()=>ns,ctx={currentTime:0},clearTimeout=()=>{},setTimeout=fn=>{fn();return 0},highlight=()=>visual.push([pulse,noteIndex]),onAudioTime=(t,fn)=>fn()
function tone(m,id,duration,kind,time){if(id==='bass')attacks.push({m,duration,time})}
const show=()=>false,paint=()=>['#111']
customBars=[[[1,0,1,1],[1,0],[1,1,0],[1]],[[0],[0,0],[0,0,0],[0,0,0,0]],[[1,0,1],[0,1,0,0],[1,1],[1]]]
assert(validRhythmBars(customBars))
assert.equal(practiceBars(),3)
assert.equal(attacksBefore(0),0)
assert.equal(attacksBefore(1),7)
assert.equal(attacksBefore(2),7)
assert.equal(attacksBefore(3),13)
assert.equal(attacksBefore(4),20)
assert.equal(scaleRhythmBars(notes),3)
assert.equal(scaleRhythmBars(Array(30)),9)
assert.deepEqual(mixedRhythmPlan(notes,1),[])
assert.deepEqual(mixedRhythmPlan(notes,2).map(e=>e.i),[0,1,2,3,4,5])
for(const bpm of [30,60,80,140,200]){
 const sec=60/bpm
 for(bar=0;bar<6;bar++){
  const slots=mixedSlots(bar),plan=rhythmPlan(ns,bar)
  assert.equal(slots[0].ticks,0);assert.equal(slots.at(-1).end,48)
  slots.forEach((s,i)=>{assert.equal(s.ticks%1,0);assert.equal(s.end%1,0);if(i)assert.equal(s.ticks,slots[i-1].end)})
  attacks=[];visual=[]
  for(beat=0;beat<4;beat++){beatAt=beat*sec;scheduleRhythm(sec)}
  assert.equal(attacks.length,plan.length)
  assert.equal(visual.length,slots.length)
  assert.deepEqual(visual.map(x=>x[1]),slots.map(s=>plan.find(e=>e.ticks===s.ticks)?.i??-1))
  for(const [i,e] of plan.entries()){
   assert.equal(attacks[i].m,e.n.m)
   assert.ok(Math.abs(attacks[i].time-e.ticks*sec/12)<1e-9)
   assert.ok(Math.abs(attacks[i].duration-(e.end-e.ticks)*sec/12*.98)<1e-9)
  }
 }
}
// Exhaust all 30 possible note/rest patterns for quarter, eighth, triplet and sixteenth beats.
let count=0
for(let d=1;d<=4;d++)for(let mask=0;mask<(1<<d);mask++){
 const p=Array.from({length:d},(_,i)=>(mask>>i)&1)
 customBars=[[[1,0,1,1],p,[1,0,1],[0]]];bar=0
 const slots=mixedSlots(0).filter(s=>s.beat===1)
 assert.equal(slots.length,d);assert.equal(slots[0].ticks,12);assert.equal(slots.at(-1).end,24)
 assert.deepEqual(slots.map(s=>Number(s.on)),p)
 assert.equal(rhythmPlan(notes,0).filter(s=>s.beat===1).length,p.filter(Boolean).length)
 count++
}
assert.equal(count,30)
customBars=[[[0],[0],[0],[0]]]
assert.equal(scaleRhythmBars(notes),1)
assert.equal(rhythmPlan(notes,0).length,0)
assert(!validRhythmBars([[[1],[1],[1],[1,1,1,1,1]]]))
assert(!validRhythmBars(Array(17).fill([[1],[1],[1],[1]])))
assert(!validRhythmBars([[[true],[1],[1],[1]]]))
assert.match(scoreNote({n:notes[0],len:4/3,tuplet:true},new Map(),null),/q13/)
`)(assert)
console.log('Mixed rhythm: all 30 beat patterns, exact triplet timings at five tempos, silent bars, continuous note order, full-phrase loops and playback highlights passed.')
// Render a mixed bar and a fully silent bar through the actual notation/TAB renderer.
new Function('assert',extract('const rhythms=','function resetClock')+extract('function rhythmPlan','function phraseNotes')+extract('const durationName=','function rhythmScore')+rendererSrc+`
class Element{
 constructor(){this.children=[];this.style={};this.dataset={};this.innerHTML='';this.hidden=false;this._query={}}
 querySelector(s){return this._query[s]??=new Element()}
 append(e){this.children.push(e)}
 replaceChildren(){this.children=[]}
 insertAdjacentHTML(where,text){this.innerHTML+=text}
}
const area=new Element(),document={createElement:()=>new Element()},$=id=>id==='systems'?area:new Element()
const show=()=>true,staffNote=n=>n,paint=()=>['#111'],style=()=>'',stringLabel=()=> 'E',tuning=[40],notationOnly=false,setScoreClef=()=>{}
let bar=0,scales=false,phrasing=false
const walking=()=>false,quickCadence=()=>false,idx=id=>id==='rhythm'?CUSTOM:0
const notes=Array.from({length:4},(_,i)=>({name:'C',y:76,m:40+i,string:0,f:i}))
customBars=[[[1,0,1,1],[1,0],[1,1,0],[1]],[[0],[0,0],[0,0,0],[0,0,0,0]]]
rhythmScore(notes)
const frames=area.children[0].children
assert.equal(frames.length,2)
assert.deepEqual(frames.map(f=>f.dataset.measure),[0,1])
for(const [i,f] of frames.entries()){
 const staff=f.querySelector('.staff').innerHTML,tab=f.querySelector('.tab').innerHTML
 const times=html=>[...html.matchAll(/data-time="([^"]+)" data-until="([^"]+)"/g)].map(m=>m.slice(1).map(Number))
 assert.deepEqual(times(staff),times(tab))
 assert.deepEqual(times(staff),mixedSlots(i).map(s=>[s.t,s.end/3]))
 assert.match(staff,/eighth-note triplet/)
 assert.match(staff,/tupletMark/)
 assert.equal((staff.match(/class="writtenSlot"/g)||[]).length,mixedSlots(i).length)
 assert.equal((tab.match(/<i style=/g)||[]).length,mixedSlots(i).filter(s=>s.on).length)
}
assert.match(frames[1].querySelector('.staff').innerHTML,/Rest, eighth-note triplet/)
`)(assert)
console.log('Mixed rhythm score: full measures, marked triplets, silent bar, and exact shared TAB/notation slot boundaries passed.')
