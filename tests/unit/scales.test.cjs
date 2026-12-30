const { assert, lib, player } = require('../fixtures/sources.cjs')

const { createMusic } = require('../fixtures/music.cjs')
const { tuning, relative, sequence, modeSteps, degrees, scaleKeys, major, lineFor, patternFor, setGuitar } = createMusic()
let count=0
for(const g of [false,true,"bass5"]){
 setGuitar(g===true);tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(let key=0;key<12;key++)for(let m=0;m<12;m++){
 if(m<7){
 const rr=relative(key,m)
 assert.deepEqual(sequence(rr.pc,rr.label,modeSteps[m],degrees).map(n=>n.name).sort(),sequence(key,scaleKeys[key],major,degrees).map(n=>n.name).sort())
 }
 for(let z=0;z<=3;z++)for(let drill=0;drill<6;drill++)for(let order=0;order<3;order++){
 const line=lineFor(key,scaleKeys[key],m,patternFor(m,drill,order),z);
 if(m<9)assert.equal(line.length%4,0)
 for(const n of line){
 assert.equal(n.m,tuning[n.string]+n.f)
 assert.ok(n.y>=0&&n.y<=148,'staff: '+n.y)
 }
 count++
 }
 }
}
console.log(count,'mode, direction, exercise, instrument and fret area combinations passed')

const simulate=new Function('assert',lib+player+`
const inputs={backing:{selectedIndex:1},echo:{checked:true},cycle:{selectedIndex:1},zone:{selectedIndex:0},drill:{selectedIndex:0},mode:{selectedIndex:0},order:{selectedIndex:0},click:{value:'0'}}
const $=id=>inputs[id];let sound=[],toneLog=[]
function tone(n,id){toneLog.push([n,id]);if(id!=='click'&&id!=='manual')sound.push(id)}
function highlight(){}
function render(){tonic=rootFor(idx('mode')).pc}
scales=true;beginScale()
const playN=n=>{sound=[];for(let i=0;i<n;i++)scaleTick(.75);return sound}
assert.deepEqual(playN(4),Array(4).fill('piano'))
assert.deepEqual(playN(8),Array(8).fill('bass'))
assert.deepEqual(playN(8),[])
assert.equal(stage,'turn')
assert.deepEqual(playN(1),Array(4).fill('piano'))
assert.equal(tonic,2)
inputs.backing.selectedIndex=0;inputs.echo.checked=false;beginScale()
assert.deepEqual(playN(8),Array(8).fill('bass'))
inputs.backing.selectedIndex=3;beginScale()
assert.equal(playN(8).filter(id=>id==='piano').length,8)
inputs.backing.selectedIndex=0
for(let key=0;key<12;key++){
 lesson=0;parentKey=key;inputs.mode.selectedIndex=0;inputs.cycle.selectedIndex=1;beginScale();render()
 for(let m=0;m<=7;m++){
 assert.deepEqual(playN(8),Array(8).fill('bass'))
 assert.equal(inputs.mode.selectedIndex,m%7)
 assert.equal(tonic,(key+major[m%7])%12)
 assert.equal(parentKey,key)
 }
 inputs.cycle.selectedIndex=0
 playN(16)
 assert.equal(inputs.mode.selectedIndex,0)
}
lesson=1;tonic=0;inputs.mode.selectedIndex=3;inputs.cycle.selectedIndex=1;beginScale()
for(const m of [...bright,bright[0]]){
 playN(8);assert.equal(inputs.mode.selectedIndex,m);assert.equal(tonic,0)
}
// The Quick Start uses the existing 16-beat up/down scale and click engine.
lesson=0;parentKey=0;tonic=0;modeRange=[0];inputs.mode.selectedIndex=0
inputs.order.selectedIndex=2;inputs.cycle.selectedIndex=1;beginScale();toneLog=[]
playN(32)
const expected=[0,2,4,5,7,9,11,0,0,11,9,7,5,4,2,0]
assert.deepEqual(toneLog.filter(x=>x[1]==='bass').map(x=>x[0]%12),expected.concat(expected))
assert.deepEqual(toneLog.filter(x=>x[1]==='click').map(x=>x[0]),Array(8).fill([91,84,84,84]).flat())
assert.equal(idx('mode'),0);assert.equal(parentKey,0)
console.log('Quick Start: C major up/down repeat and accented click every four beats passed.')
console.log('Seven-mode loops, all twelve major keys, repeat and parallel modes passed')
console.log('Chord cue, demonstration, answer, progression and accompaniment sequences passed')
`)
simulate(assert)
