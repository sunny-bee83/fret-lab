const { assert, fs, lib, roots, tick } = require('../fixtures/sources.cjs')

new Function('assert',lib+roots+tick+`
const settings={song:0,timing:0,area:0}
const $=id=>({selectedIndex:settings[id]})
const render=()=>{},highlight=()=>{}
let events=[]
const tone=(m,id,duration)=>events.push({m,id,duration})
studying=true
for(const g of [true,false,"bass5"]){
 guitar=g===true;tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(const song of [0,1])for(const [k,key] of scaleKeys.entries()){
 settings.song=song
 chart=transposeChart(parseChart(songs[song][1]),k,'C',key)
 beat=-1;cursor=0
 for(const i of [0,1,2,3,0]){
 events=[];studyTick(.5)
 assert.equal(beat,i)
 assert.equal(cursor,i)
 const bass=events.filter(e=>e.id==='bass'),piano=events.filter(e=>e.id==='piano')
 assert.equal(events.filter(e=>e.id==='click').length,1)
 assert.equal(piano.length,chart[cursor].tones.length)
 assert.equal(bass.length,1)
 assert.equal(bass[0].m%12,chart[cursor].pc)
 assert.equal(piano[0].duration,.5)
 }
 }
}
`)(assert)
console.log('One-bar major and minor ii–V–I playback passed on all three tunings in 12 keys.')
new Function('assert',lib+roots+tick+`
const settings={song:0,timing:2,area:0,walkStyle:0}
const $=id=>({selectedIndex:settings[id]})
const render=()=>{},highlight=()=>{}
let events=[]
const tone=(m,id,duration)=>events.push({m,id,duration})
studying=true
for(const g of [true,false,"bass5"]){
 guitar=g===true;tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(const song of [0,1])for(const [k,key] of scaleKeys.entries()){
 settings.song=song
 chart=transposeChart(parseChart(songs[song][1]),k,'C',key)
 for(const style of [0,1,2,3,4])for(const area of [0,1,2]){
 settings.walkStyle=style;settings.area=area
 const notes=item().notes
 assert.equal(notes.length,8)
 for(const [j,n] of notes.entries()){
 assert.equal(n.m,tuning[n.string]+n.f)
 assert.ok(n.f>=0&&n.f<=15)
 const acc=n.name.includes('♯')?1:-1
 assert.equal(n.m%12,(naturalPC[n.name[0]]+acc*(n.name.length-1)+12)%12)
 if(style>=3&&[1,3,7].includes(j)){
 assert.equal(notes[(j+1)%8].m-n.m,style===3?1:-1)
 assert.equal(n.goal.m,notes[(j+1)%8].m)
 }
 }
 cursor=0;beat=-1
 for(let j=0;j<=8;j++){
 events=[];studyTick(.5)
 assert.equal(bar*4+beat,j%8)
 assert.equal(cursor,[0,0,1,1,2,2,3,3][j%8])
 assert.deepEqual(events.filter(e=>e.id==='bass').map(e=>e.m),[notes[j%8].m])
 const keys=events.filter(e=>e.id==='piano')
 assert.equal(keys.length,[0,2,4,6].includes(j%8)?chart[cursor].tones.length:0)
 if(keys.length){
 assert.equal(keys[0].duration,1)
 if(j!==6)assert.equal(notes[j%8].m%12,chart[cursor].pc)
 }
 }
 }
 }
}
`)(assert)
console.log('1080 walking combinations checked across all three tunings, including the loop boundary.')
const mergedSource=fs.readFileSync('src/progression.js','utf8')
new Function('assert',mergedSource.slice(0,mergedSource.indexOf('function fullBar'))+`
const chart=[0,1,2,3]
let cursor=2
range=[1,2]
assert.equal(chartNext(),1)
cursor=1
assert.equal(chartNext(-1),2)
clearRange()
assert.equal(chartNext(-1),0)
`)(assert)
console.log('Combined navigation and timeline loop passed.')
new Function('assert',lib+roots+tick+`
const settings={song:0,timing:1,area:0}
const $=id=>id==='bars'?{value:'1'}:id==='figure'?{value:'Triad'}:{selectedIndex:settings[id]}
const rhythmic=()=>false,render=()=>{},highlight=()=>{},chartNext=()=>(cursor+1)%chart.length
const fullBar=()=>lessonBar(chart,cursor,'Triad')
let attacks=[]
function tone(n,id,duration){if(id==='piano')attacks.push(duration)}
studying=true
for(const song of [0,1,2]){
 settings.song=song
 chart=parseChart(songs[song][1])
 assert.equal(chart.length,4)
 if(song<2)assert.equal(chart[2].symbol,chart[3].symbol)
 for(const bpm of [60,80,140]){
 cursor=0;beat=-1;bar=0
 for(let j=0;j<24;j++){
 attacks=[];studyTick(60/bpm)
 assert.equal(cursor,Math.floor(j/4)%chart.length)
 assert.equal(attacks.length,j%4?0:chart[cursor].tones.length)
 if(attacks.length)assert.equal(attacks[0],240/bpm)
 }
 }
}
`)(assert)
console.log('Full-bar jazz cadences and turnaround match at 60, 80 and 140 BPM.')

// Accompaniment keeps the meter but must clear all note tiles.
{
 const source=require('node:fs').readFileSync('src/practice-view.js','utf8')
 const strip={style:{setProperty(){}},innerHTML:'previous'}
 const renderStrip=new Function('ns','$','show','scales',source.slice(
   source.indexOf('const count=ns.length;'),source.indexOf("$('fret').hidden",source.indexOf('const count=ns.length;'))))
 renderStrip([],()=>strip,()=>false,false)
 assert.equal(strip.innerHTML,'')
 renderStrip([{m:60}],()=>strip,()=>false,false)
 assert.match(strip.innerHTML,/data-note="60"/)
 assert.match(strip.innerHTML,/background:transparent/)
}

// Exercise the actual selector handler and note generator without a browser.
const simpleSource=fs.readFileSync('src/simple.js','utf8')
new Function('assert',lib+roots+mergedSource+
 simpleSource.slice(0,simpleSource.indexOf('const arrows')).replace('let materialPass=0;','')+
 simpleSource.slice(simpleSource.indexOf('function triadDirection'),simpleSource.indexOf('function selectTriad'))+`
const controls={},$=id=>controls[id]??={selectedIndex:0,options:[],add(o){this.options.push(o)},append(){},onchange(){}}
const document={createElement:()=>({append(){}})},prefs={seventhInversion:1}
function Option(text,value){this.text=text;this.value=value}
function resetPass(){} function schedulePracticeLayout(){} function savePrefs(){} function pause(){} function render(){}
function restart(fn){fn()}
let once=false,carryOffset=0,picking=false,anchor=null,arc=[]
initProgressions()
const select=i=>{$('progression').selectedIndex=i;$('progression').onchange()}
$('exercise').selectedIndex=10
$('rhythm').selectedIndex=4
select(1)
assert.equal(patternValue(),'First inversion')
assert.deepEqual(item().notes.map(n=>n.name),['F','A','D','F'])
choosePattern('Sevenths')
assert.deepEqual(item().notes.map(n=>n.name),['F','A','C','D'])
select(3)
assert.equal(patternValue(),'Sevenths')
assert.deepEqual(item().notes.map(n=>n.name),['E','G','B','C'])
select(0)
assert.equal(studying,false)
assert.equal(patternValue(),'Sevenths')
assert.equal($('rhythm').selectedIndex,4)
`)(assert)
