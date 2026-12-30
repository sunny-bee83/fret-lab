const { assert, fs, html, script, lib, rhythm, displayCode } = require('../fixtures/sources.cjs')

const staffPosition=new Function('guitar','staffClef','n',displayCode.slice(displayCode.indexOf('function staffNote('),displayCode.indexOf('function setScoreClef('))+'return staffNote(n)')
for(const [guitar,original] of [[false,40],[true,112]]){
 const middleC=Object.freeze({m:48,y:original,name:'C'})
 for(const clef of ['bass','treble']){
  assert.deepEqual(staffPosition(guitar,clef,middleC),{...middleC,y:clef==='bass'?40:112})
 }
}

// Actual instrument switch, labels, low-B pitch and bass clef.
const applyInstrument=script.slice(script.indexOf('function applyView(){'),script.indexOf('function demoName(){'))
const defaultClefSource=displayCode.slice(displayCode.indexOf('const instrument='),displayCode.indexOf('function saveDisplay('))
new Function('assert',lib+applyInstrument+defaultClefSource+`
const control={value:'bass'},$=()=>control
for(const [view,notes,clef,labels] of [
 ['bass',[43,38,33,28],'bass','GDAE'],
 ['bass5',[43,38,33,28,23],'bass','GDAEB'],
 ['guitar',[64,59,55,50,45,40],'treble','eBGDAE'],
 ['bass',[43,38,33,28],'bass','GDAE']
]){
 control.value=view;applyView()
 assert.deepEqual(tuning,notes);assert.equal(defaultClef(),clef)
 assert.equal(tuning.map((_,i)=>stringLabel(i)).join(''),labels)
 assert.equal(guitar,view==='guitar')
}
control.value='bass5';applyView()
const low=sequence(11,'B',major,[1])[0]
assert.equal(low.m,23);assert.equal(low.string,4);assert.equal(low.f,0)
assert.equal(low.y,130)
console.log('Four/five-string bass switching, open B0, labels and bass clef passed.')
`)(assert)
assert.match(html,/href="mailto:support@triadloop.com">support@triadloop.com<\/a>/)
assert.match(fs.readFileSync('src/notation.js','utf8'),/stringLabel\(s\)/)
assert.match(fs.readFileSync('src/fretboard.js','utf8'),/stringLabel\(r\)/)

// Low B practice keeps the exact pitch, order and note spelling, while
// favoring a natural compact five-string position.
new Function('assert',lib+`
const prefs={guideVoice:0}
tuning.splice(0,tuning.length,43,38,33,28,23)
let total=0,automatic=0,lowB=0,alternative=0
const span=ns=>Math.max(...ns.map(n=>n.f))-Math.min(...ns.map(n=>n.f))
const check=ns=>ns.forEach(n=>{assert.equal(tuning[n.string]+n.f,n.m);assert.ok(n.f>=0&&n.f<=15)})
const pitches=ns=>ns.map(n=>[n.name,n.m,n.y,n.degree])
for(let k=0;k<12;k++)for(let m=0;m<12;m++)for(let d=0;d<6;d++)for(let o=0;o<3;o++){
 const p=patternFor(m,d,o),a=lineFor(k,scaleKeys[k],m,p,0),b=lineFor(k,scaleKeys[k],m,p,4)
 check(a);check(b);assert.deepEqual(pitches(a),pitches(b))
 assert.ok(span(b)<=Math.max(5,span(a)+1))
 total++;automatic+=a.some(n=>n.string===4);lowB+=b.some(n=>n.string===4)
 alternative+=a.some((n,i)=>n.string!==b[i].string||n.f!==b[i].f)
}
assert.ok(automatic/total>.95);assert.ok(lowB>=automatic-3);assert.ok(alternative>0)
for(let k=0;k<12;k++){
 const notes=lineFor(k,scaleKeys[k],0,patternFor(0,0,2),4)
 assert.equal(notes[0].string,4)
 assert.equal(notes[0].f,(k-11+12)%12)
 for(let q=0;q<7;q++)for(let e=0;e<patterns.length;e++)for(let s=0;s<(e===12?3:1);s++){
  const a=music(k,q,e,s),b=music(k,q,e,s,3)
  check(a);check(b);assert.deepEqual(pitches(a),pitches(b))
 }
 for(const song of [0,1]){
  const chart=transposeChart(parseChart(songs[song][1]),k,'C',scaleKeys[k])
  for(let i=0;i<chart.length;i++)for(const f of Object.keys(figures)){
   const a=lessonBar(chart,i,f,0).notes,b=lessonBar(chart,i,f,3).notes
   check(b);assert.deepEqual(pitches(a),pitches(b))
  }
  for(let style=0;style<5;style++){
   const a=walkingPhrase(chart,style,0),b=walkingPhrase(chart,style,3)
   check(b);assert.deepEqual(pitches(a),pitches(b))
  }
 }
}
console.log('Low B coverage:',automatic+'/'+total,'automatic,',lowB+'/'+total,'dedicated;',alternative,'different practice fingerings. Circle, progression and walking pitch preservation passed.')
tuning.splice(0,tuning.length,43,38,33,28)
assert.deepEqual(lineFor(0,'C',0,patternFor(0,0,2),4),lineFor(0,'C',0,patternFor(0,0,2),0))
`)(assert)
// Both selectors expose the new choice only with five strings.
const lowBUI=script.slice(script.indexOf('function syncLowBPositions(){'),script.indexOf('function render(){'))
new Function('assert',lowBUI+`
const tuning=[43,38,33,28,23]
const controls={zone:{selectedIndex:4,options:Array.from({length:5},()=>({}))},area:{selectedIndex:3,options:Array.from({length:4},()=>({}))}}
const $=id=>controls[id]
syncLowBPositions()
assert.equal(controls.zone.options[4].disabled,false)
assert.equal(controls.area.options[3].hidden,false)
tuning.pop();syncLowBPositions()
assert.equal(controls.zone.selectedIndex,0);assert.equal(controls.area.selectedIndex,0)
assert.equal(controls.zone.options[4].hidden,true);assert.equal(controls.area.options[3].disabled,true)
`)(assert)
