const { assert, fs, html, script, lib, player } = require('../fixtures/sources.cjs')

const motionSource=fs.readFileSync('src/motion.js','utf8')
const previewCue=new Function('cursor','beat','quick','countdown',`
const scales=false,studying=true,quickCadence=()=>quick,walking=()=>false,bar=0,
 $=id=>({checked:false,value:id==='bars'?1:'Roots'}),
 chart=['Dm7','G7','Cmaj7','Cmaj7'].map(symbol=>({symbol})),chartNext=()=>(cursor+1)%4
 ${motionSource.slice(motionSource.indexOf('function meterBeat'),motionSource.indexOf('function drawGuidance'))}
 return [meterBeat(),cueInfo()]
`)
for(let i=0;i<4;i++){
 const [position,cue]=previewCue(i,i,true,0)
 assert.equal(position,i)
 assert.equal(cue.next,['G7','Cmaj7','Cmaj7','Dm7'][i])
 assert.equal(cue.ready,true)
 assert.equal(previewCue(0,i,false,0)[1].ready,i===3)
 assert.equal(previewCue(0,-1,false,4-i)[0],i)
}
console.log('Beat and chord cues passed')

assert(!html.includes('id="home"'))
assert(html.includes('id="visual"')&&html.includes('id="voice"'))
const voices=new Function('assert',script.slice(script.indexOf('function tone('),script.indexOf('function silence('))+`
let notationOnly=false,running=false,voice='bass',freq,levels
const $=id=>({value:voice}),buses={},rhythmic=()=>false
const ctx={currentTime:0,createOscillator(){return {frequency:{set value(v){freq??=v}},connect(){},start(){},stop(){}}},
createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(a){levels.push(a)},exponentialRampToValueAtTime(){}},connect(){}}}}
for(notationOnly of [false,true])for(voice of ['bass','guitar','piano']){
 levels=[];freq=undefined;tone(57,'bass',.5)
 assert.equal(freq,notationOnly?440:220)
 assert.equal(levels.length,{bass:4,guitar:6,piano:5}[voice])
 levels=[];freq=undefined;tone(57,'piano',1)
 assert.equal(freq,220);assert.equal(levels.length,5)
}
`)
voices(assert)
console.log('Demo sound, notation pitch and backing independence passed')

new Function('assert',lib+player+`
const inputs={mode:{selectedIndex:1},cycle:{selectedIndex:1}}
const $=id=>inputs[id]
scales=true
for(const group of [0,1]){
 lesson=group
 const list=lesson===0?[0,1,2,3,4,5,6]:bright
 for(let start=0;start<7;start++)for(let end=start;end<7;end++){
 modeRange=list.slice(start,end+1)
 inputs.mode.selectedIndex=modeRange[0]
 for(const m of [...modeRange,...modeRange]){
 assert.equal(idx('mode'),m)
 move(1,true)
 }
 move(-1)
 assert.equal(idx('mode'),modeRange.at(-1))
 }
}
`)(assert)
console.log('All 56 relative and parallel ranges wrap correctly')
// The metronome uses the same volume control and retains the last audible level.
const metronomeSrc=script.slice(script.indexOf('function syncMetronome(){'),script.indexOf('const focused='))
new Function('assert',`
const prefs={},nodes={click:{value:'0'},metronomeToggle:{setAttribute(k,v){this[k]=v}}}
function $(id){return nodes[id]}
let mixes=0;function mix(){mixes++}
`+metronomeSrc+`
syncMetronome();assert.equal(nodes.metronomeToggle['aria-pressed'],'false')
nodes.metronomeToggle.onclick();assert.equal(+nodes.click.value,45);assert.equal(nodes.metronomeToggle['aria-pressed'],'true')
nodes.click.value='73';nodes.click.oninput();assert.equal(prefs.metronomeLevel,73)
nodes.metronomeToggle.onclick();assert.equal(+nodes.click.value,0);assert.equal(nodes.metronomeToggle['aria-pressed'],'false')
nodes.metronomeToggle.onclick();assert.equal(+nodes.click.value,73);assert.equal(mixes,4)
console.log('Metronome: toggle, mixer sync, accessible state and remembered volume passed.')
`)(assert)
assert.ok(html.includes('id="metronomeToggle"'))
assert.ok(html.includes('id="startBeginner"'))
