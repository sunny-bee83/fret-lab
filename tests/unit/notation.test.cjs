const { assert, lib, player, quarterCode, rhythm, extract, v25Plan } = require('../fixtures/sources.cjs')

// V25: the actual default player completes every four-beat measure.
new Function('assert',lib+player+`
const inputs={backing:{selectedIndex:0},echo:{checked:false},cycle:{selectedIndex:0},zone:{selectedIndex:0},drill:{selectedIndex:0},mode:{selectedIndex:9},order:{selectedIndex:0},click:{value:'0'}}
const $=id=>inputs[id];let events=[]
function tone(n,id,duration){events.push({n,id,duration})}
function render(){}function highlight(){}
scales=true;tonic=0
for(const mode of [9,10,11])for(let drill=0;drill<6;drill++)for(let order=0;order<3;order++){
 lesson=mode===11?5:4
 inputs.mode.selectedIndex=mode;inputs.drill.selectedIndex=drill;inputs.order.selectedIndex=order
 beginScale()
 const notes=run(),measures=Math.ceil(notes.length/4)
 for(let i=0;i<measures*4*2;i++){
  events=[];scaleTick(.5)
  const index=i%(measures*4),expected=quarterPlan(notes,Math.floor(index/4))[index%4]
  assert.equal(beat,index%4);assert.equal(bar,Math.floor(index/4))
  assert.deepEqual(events.filter(e=>e.id==='bass').map(e=>e.n),expected.n?[expected.n.m]:[])
  assert.deepEqual(events.filter(e=>e.id==='click').map(e=>e.n),[index%4?84:91])
 }
}
console.log('V25: every pentatonic/blues pattern repeats on beat one, with actual silent trailing beats.')
`)(assert)

// Compare scheduled melody attacks against engraved fragments across all presets,
// swing, rests, note holds, subdivisions, short ii–V–I and walking bars.
new Function('assert',v25Plan+quarterCode+`
let settings={rhythm:1,carry:0},hold=true,size=4,scales=false,walk=false,quick=false,bar=0,beat=0,beatAt=0,stage='demo',studying=false
const idx=id=>settings[id]
const $=id=>({checked:hold,value:String(size)})
const walking=()=>walk,quickCadence=()=>quick
const fixture=n=>Array.from({length:n},(_,i)=>({m:40+i,name:'C',y:64+i*6,string:0,f:i}))
let ns=fixture(4),attacks=[]
const phraseNotes=()=>ns,ctx={currentTime:0},setTimeout=()=>0,clearTimeout=()=>{},highlight=()=>{},onAudioTime=()=>{}
function tone(m,id,duration,kind,time){if(id==='bass')attacks.push({m,duration,time})}
function show(){return false}
const paint=()=>['#111']
let checked=0
for(const scenario of ['circle','scale','quick','walk']){
 scales=scenario==='scale';quick=scenario==='quick';walk=scenario==='walk';studying=quick||walk
 for(const count of scales?[6,7,8,15]:walk?[8]:[4]){
 ns=fixture(count)
 for(let r=1;r<=CUSTOM;r++)for(const sustain of [true,false])for(const grid of [2,4]){
  settings.rhythm=r;hold=sustain;size=grid;custom=[0,3,5,8,10,14]
  for(bar=0;bar<(scales?Math.ceil(ns.length/hits().length):walk?2:1);bar++){
   const plan=rhythmPlan(ns,bar),parts=writtenBar(plan)
   assert.equal(parts.reduce((sum,f)=>sum+f.len,0),16)
   let t=0
   for(const f of parts){assert.equal(f.t,t);assert.ok(durationName[f.len]);t+=f.len}
   const written=parts.filter(f=>f.n&&!f.tied)
   const played=plan.filter(e=>e.n)
   assert.deepEqual(written.map(f=>[f.t,f.n.m]),played.map(e=>[e.t,e.n.m]))
   for(const e of played){
    const tied=parts.filter(f=>f.n&&f.t>=e.t&&f.t<e.t+e.length)
    assert.equal(tied.reduce((sum,f)=>sum+f.len,0),e.length)
    assert.equal(tied[0].tied,false);assert.equal(tied.at(-1).toNext,false)
    for(let i=1;i<tied.length;i++){assert.equal(tied[i].tied,true);assert.equal(tied[i-1].toNext,true)}
   }
   attacks=[]
   for(beat=0;beat<4;beat++){beatAt=beat*.5;scheduleRhythm(.5)}
   assert.equal(attacks.length,written.length)
   for(let i=0;i<played.length;i++){
    const e=played[i],a=attacks[i]
    assert.equal(a.m,e.n.m)
    assert.ok(Math.abs(a.time-swung(e.t)*.5/4)<1e-9)
    assert.ok(Math.abs(a.duration-(swung(e.t+e.length)-swung(e.t))*.5/4*.98)<1e-9)
   }
   checked++
  }
 }
 }
}
const six=writtenBar(quarterPlan(fixture(6),1)),seven=writtenBar(quarterPlan(fixture(7),1))
assert.deepEqual(six.map(f=>[f.len,!!f.n]),[[4,true],[4,true],[8,false]])
assert.deepEqual(seven.map(f=>[f.len,!!f.n]),[[4,true],[4,true],[4,true],[4,false]])
const notes=fixture(4)
const dotted=writtenBar([{t:0,length:6,n:notes[0]},{t:6,length:2,n:notes[1]},{t:8,length:8,n:notes[2]}])
assert.deepEqual(dotted.map(f=>f.len),[6,2,8]);assert.match(scoreNote(dotted[0],new Map(),null),/<circle cx="11"/)
const offbeat=writtenBar([{t:2,length:4,n:notes[0]}])
assert.deepEqual(offbeat.filter(f=>f.n).map(f=>[f.len,f.tied,f.toNext]),[[2,false,true],[2,true,false]])
const eighths=writtenBar(Array.from({length:8},(_,i)=>({t:2*i,length:2,n:notes[i%4]})))
const beams=beamGroups(eighths)
assert.deepEqual(beams.map(b=>b.next),[true,false,true,false,true,false,true,false])
const mixed=writtenBar([{t:0,length:3,n:notes[0]},{t:3,length:1,n:notes[1]}])
assert.equal(beamGroups(mixed)[1].hook,'left')
console.log('V25: '+checked+' scheduled measures match note attacks, durations, rests and ties; dotted rhythms and beat beams passed.')
`)(assert)

// Check the renderer itself using a minimal DOM double, including complete bars and 4/4.
const rendererSrc=extract('function rhythmScore','// Follow the horizontal')
new Function('assert',quarterCode+extract('const durationName=','function rhythmScore')+rendererSrc+`
class Element{
 constructor(){this.children=[];this.style={};this.dataset={};this.innerHTML='';this.hidden=false;this._query={}}
 querySelector(s){return this._query[s]??=new Element()}
 append(e){this.children.push(e)}
 replaceChildren(){this.children=[]}
 insertAdjacentHTML(where,text){this.innerHTML+=text}
}
const area=new Element(),doc={createElement:()=>new Element()},document=doc,$=id=>id==='systems'?area:new Element()
const show=()=>true,staffNote=n=>n,paint=()=>['#111'],style=()=>'',stringLabel=()=> 'E',tuning=[40],notationOnly=false
const setScoreClef=(frame,notes,context)=>{frame.context=context}
let bar=0,scales=true,phrasing=false;const walking=()=>false,rhythmic=()=>false
const notes=Array.from({length:6},(_,i)=>({name:'C',y:76,m:40+i,string:0,f:i}))
rhythmScore(notes)
const frames=area.children[0].children
assert.equal(frames.length,2)
assert.match(area.children[0].className,/continuousScore/)
assert.equal(frames[1].querySelector('.clefName').textContent,'Bar 2')
assert.equal(frames[1].querySelector('.tabs h2').textContent,'')
rhythmScore(notes)
assert.equal(area.children.length,1)
assert.equal(area.children[0].children.length,2)
assert.deepEqual(frames.map(f=>f.dataset.measure),[0,1])
assert.match(frames[1].querySelector('.score').innerHTML,/Four four time/)
assert.match(frames[1].querySelector('.staff').innerHTML,/Bar 2, Rest, half/)
assert.match(frames[1].querySelector('.tab').innerHTML,/data-time="8" data-until="16"/)
assert.ok(frames[1].querySelector('.tab').innerHTML.includes('<div class="tabString"><b>E</b><div class="tabNotes">'))
assert.match(frames[1].querySelector('.tab').innerHTML,/width:50%" data-time="8" data-until="16"/)
assert.equal(frames[1].querySelector('.staff').style.gridTemplateColumns,'minmax(0,4fr) minmax(0,4fr) minmax(0,8fr)')
`)(assert)
console.log('V25: generated score and TAB use complete 4/4 bar grids with visible rests.')
