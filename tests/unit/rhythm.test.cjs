const { assert, fs, html, rhythm, extract, v25Plan } = require('../fixtures/sources.cjs')

new Function('assert',extract('function arcRange','function circleNext')+
 extract('const rhythms=', 'function resetClock')+
 extract('function rhythmPlan','function phraseNotes')+
 extract('function writtenBar','function rhythmScore')+`
 const settings={rhythm:0,carry:0}
 const idx=id=>settings[id],$=id=>({checked:true,value:'4'})
 let scales=false,bar=0
 const quickCadence=()=>false,walking=()=>false
 const ns=[1,2,3,4]
 for(const d of [-1,1])for(let a=0;a<12;a++)for(let b=0;b<12;b++){
 const path=arcRange(a,b,d)
 assert.equal(path[0],a);assert.equal(path.at(-1),b)
 assert.equal(path.length,new Set(path).size)
 assert.deepEqual(path.slice().reverse(),arcRange(b,a,-d))
 }
 assert.deepEqual(arcRange(10,1,1),[10,11,0,1])
 for(let r=1;r<=CUSTOM;r++){
 settings.rhythm=r
 const plan=rhythmPlan(ns),parts=writtenBar(plan)
 assert.equal(parts.reduce((n,f)=>n+f.len,0),16)
 assert.equal(parts.filter(f=>f.n&&!f.tied).length,plan.length)
 assert(plan.every(e=>e.t+e.length<=16&&e.length>0))
 }
 settings.rhythm=5;assert.equal(swung(2)/4,2/3);assert.equal(swung(4),4)
 settings.rhythm=6;assert.deepEqual(rhythmPlan(ns).map(e=>e.t),[0,6,8,14])
 assert.deepEqual(writtenBar(rhythmPlan(ns)).map(f=>f.len),[6,2,6,2])
 settings.rhythm=7;assert.equal(writtenBar(rhythmPlan(ns))[0].n,undefined)
 settings.rhythm=CUSTOM;custom=[0,3,5,8,10,14];carryOffset=2
 assert.equal(rhythmPlan(ns)[0].i,0)
 settings.carry=1;assert.equal(rhythmPlan(ns)[0].i,2)
 scales=true;bar=1;assert.deepEqual(rhythmPlan([...ns,...ns]).map(e=>e.i),[6,7,-1,-1,-1,-1])
`)(assert)
console.log('Circle ranges, rhythm presets, swing, ties, rests and pattern continuation passed.')
for(const ext of ['png','ico','svg']){
 assert(html.includes('href="./favicon.'+ext+'?v=1020"'))
 assert(fs.statSync('favicon.'+ext).size>0)
}
assert(html.includes('<img alt="TriadLoop"')&&html.includes(fs.readFileSync("src/wordmark.png").toString("base64")))
assert.equal((fs.readFileSync("favicon.svg","utf8").match(/<circle /g)||[]).length,4)
console.log('Logo and three linked icons verified.')
assert(!html.includes('id="studyLink"'))
assert(html.includes('id="progression"'))
new Function('assert',v25Plan+`
let r=0,bar=0,scales=false
const idx=id=>id==='rhythm'?r:0,$=id=>({checked:true,value:'4'}),quickCadence=()=>false,walking=()=>false
const notes=[1,2,3,4]
assert.equal(rhythms[0][0],'Quarter notes')
assert.deepEqual(hits(),[0,4,8,12])
for(const [preset,n] of [[4,8],[11,16],[12,12]]){
 r=preset
 const plan=rhythmPlan(notes)
 assert.equal(plan.length,n)
 assert.ok(plan.every((e,i)=>Math.abs(e.t-i*16/n)<1e-8))
}
assert.ok(mixedSlots(0).every(e=>e.tuplet))
scales=true
assert.equal(rhythmPlan(notes).filter(e=>e.n).length,4)
`)(assert)
console.log('Quarter, eighth, sixteenth and triplet preset checks passed.')
const pulseSource=fs.readFileSync('src/rhythm-editor.js','utf8')
new Function('assert',pulseSource.slice(pulseSource.indexOf('function syncExercisePulse'),pulseSource.indexOf('function rhythmUI'))+`
let scales=false
const menu={selectedIndex:0,options:[{},{},{},{}]},$=()=>menu,quickCadence=()=>false,walking=()=>false
syncExercisePulse([1,3,5,8]);assert.equal(menu.options[0].text,'Quarter notes');assert.ok(menu.options[3].hidden)
syncExercisePulse([]);assert.equal(menu.options[0].text,'Whole notes');assert.ok(menu.options[1].hidden&&!menu.options[3].hidden)
syncExercisePulse([1,3,5,8]);assert.equal(menu.options[0].text,'Quarter notes')
for(const i of [1,3,4,10,11,12]){
 menu.selectedIndex=i
 for(const notes of [[],[1,3,5,8]]){
 syncExercisePulse(notes);assert.equal(menu.selectedIndex,i);assert.ok(menu.options[0].hidden&&!menu.options[1].hidden&&!menu.options[3].hidden)
 }
}
`)(assert)
console.log('Chords only, triads, and explicit rhythm choices passed.')
