const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8'),script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const portableIcons='))
assert.ok(script,'main script found')
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new Function(m[1])
new Function(script)
const {music,patterns,pitch,intervals,scaleRun,tuning,setGuitar}=new Function(script.slice(script.indexOf('const keys='),script.indexOf('patterns.forEach'))+script.slice(script.indexOf('const idx='),script.indexOf('function wheel')).replace("views=[...$('views').children]","views=[]")+'; return {music,patterns,pitch,intervals,scaleRun,tuning,setGuitar:v=>guitar=v}')()
let n=0
for(let i=0;i<12;i++)for(let q=0;q<7;q++)for(let e=0;e<patterns.length;e++)for(let s=0;s<(e===12?3:1);s++){
 const notes=music(i,q,e,s)
 for(const x of notes){
 assert.equal([43,38,33,28][x.string]+x.f,x.m)
 assert.ok(x.f>=0&&x.f<=15)
 const pc=[0,2,4,5,7,9,11]['CDEFGAB'.indexOf(x.name[0])]+(x.name.includes('♭')?-1:1)*(x.name.length-1)
 assert.equal((pc+12)%12,x.m%12)
 n++
 }
}
assert.deepEqual(music(9,1,12,2).map(x=>x.name),['G','C','E♭','G'])
console.log(n,'fingerings and note spellings checked')
assert.deepEqual(music(0,5,0,0).map(x=>x.name),['B','D','F','B'])
assert.deepEqual(music(0,0,0,0).map(x=>x.y),[82,70,58,40])
assert.deepEqual(music(0,6,14,0).map(x=>x.name),['B','D','F','A'])
for(let i=0;i<12;i++)for(let q=0;q<7;q++){
 const notes=music(i,q,[2,3,4,6].includes(q)?14:0,0)
 assert.equal(notes[0].m%12,pitch(i,q))
 assert.deepEqual(notes.slice(0,intervals(q).length).map(x=>x.m-notes[0].m),intervals(q))
}
let cases=0
for (const g of [false,true,"bass5"]){
 setGuitar(g===true)
 tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(let i=0;i<12;i++)for(let mode=0;mode<9;mode++)for(let order=0;order<3;order++){
 const line=scaleRun(i,mode,order)
 assert.equal(line.length,order===2?16:8)
 assert.equal(line[0].m%12,i)
 assert.equal(line[7].m-line[0].m,order===1?-12:12)
 if(order===2)assert.deepEqual(line.slice(8),line.slice(0,8).reverse())
 for(const x of line){
 assert.equal(tuning[x.string]+x.f,x.m)
 assert.ok(x.color)
 assert.ok(x.y>=0&&x.y<160)
 }
 cases++
 }
 for(let i=0;i<12;i++)for(let q=0;q<7;q++)for(let e=0;e<patterns.length;e++)for(const x of music(i,q,e,0))assert.equal(tuning[x.string]+x.f,x.m)
}
assert.deepEqual(scaleRun(2,1,0).map(n=>n.name),['D','E','F','G','A','B','C','D'])
assert.equal(scaleRun(0,3,0)[3].degree,'♯4')
console.log(cases,'scale runs verified')
const lib=script.slice(script.indexOf('const keys='),script.indexOf('patterns.forEach'))+script.slice(script.indexOf('const idx='),script.indexOf('function wheel')).replace("views=[...$('views').children]","views=[]")
const verify=new Function('assert',lib+`
let count=0
for(const g of [false,true,"bass5"]){
 guitar=g===true;tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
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
`)
verify(assert)
const player=script.slice(script.indexOf('function nextMode('),script.indexOf('function tick()'))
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
const bassShape=new Function('tuning','notes',script.slice(script.indexOf('function compactShape'),script.indexOf('function sequence'))+';return compactShape(notes)')
setGuitar(false)
tuning.splice(0,tuning.length,43,38,33,28)
const cBass=bassShape(tuning,scaleRun(0,0,0))
assert.deepEqual(cBass.map(x=>x.f),[3,5,2,3,5,2,4,5])
assert.ok(!html.includes('Starting key'))
console.log('C major compact fingering and key selection checks passed')
const {paint,palette,luminance}=new Function(fs.readFileSync('src/palette.js','utf8')+';return {paint,palette,luminance}')()
const light=hex=>luminance(hex.slice(1).match(/../g).map(v=>parseInt(v,16)))
let minimum=Infinity
for(const key of 'CDEFGAB'){
 assert.equal(paint(key)[0],palette[key])
 let last=-1
 for(const acc of ['♯♯','♯','','♭','♭♭']){
 const [fill,fg]=paint(key+acc)
 assert.ok(light(fill)>last)
 last=light(fill)
 const contrast=(.05+Math.max(light(fill),light(fg)))/(.05+Math.min(light(fill),light(fg)))
 assert.ok(contrast>=4.5)
 minimum=Math.min(minimum,contrast)
 assert.deepEqual(paint(key+acc,true),paint('C',true))
 }
}
assert.notEqual(paint('C♯')[0],paint('D♭')[0])
assert.deepEqual(music(0,0,0,0)[1].color,music(4,0,0,0)[0].color)
console.log('35 note colours verified, minimum contrast',minimum)

new Function('assert',lib+`
const prefs={guideVoice:0}
assert.throws(()=>parseChart('Cm9'))
assert.throws(()=>parseChart('C '.repeat(17)))
const jazz=parseChart('Dm7 | G7 Cmaj7')
assert.deepEqual(lessonBar(jazz,0,'Sevenths').notes.map(n=>n.name),['D','F','A','C'])
assert.match(lessonBar(jazz,1,'Guide tones').reason,/F moves down a semitone to E/)
assert.deepEqual(transposeChart(jazz,2).map(c=>c.symbol),['Em7','A7','Dmaj7'])
for(const instrument of [false,true,"bass5"]){
 guitar=instrument===true
 tuning.splice(0,tuning.length,...(guitar?[64,59,55,50,45,40]:instrument==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(const l of songs)parseChart(l[1]).forEach((c,i,a)=>assert.equal(lessonBar(a,i,"Walk").notes.length,4))
 for(const root of new Set([...flats,...sharps]))for(const q of Object.keys(chordsDB)){
 const changes=parseChart(root+q+' E')
 for(const area of [0,1,2])for(const pattern of [...Object.keys(figures),[8,5,3,1]]){
 const result=lessonBar(changes,0,pattern,area)
 assert.equal(result.notes.length,4)
 for(const n of result.notes){
 assert.equal(tuning[n.string]+n.f,n.m)
 assert.ok(n.f>=0&&n.f<=15)
 assert.equal((naturalPC[n.name[0]]+(n.name.includes('♭')?-1:1)*(n.name.length-1)+12)%12,n.m%12)
 }
 }
 }
}
`)(assert)
new Function('assert',lib+`
for(const g of [false,true,"bass5"]){
 guitar=g===true;tuning.splice(0,tuning.length,...(g===true?[64,59,55,50,45,40]:g==="bass5"?[43,38,33,28,23]:[43,38,33,28]))
 for(let i=0;i<12;i++){
 for(const q of triads)assert.equal(pitch(i,q),pitch(i,0))
 for(const q of [7,8])for(let e=0;e<patterns.length;e++)for(const n of music(i,q,e,0))assert.equal(tuning[n.string]+n.f,n.m)
 }
 assert.deepEqual(lineFor(0,'C',11,patternFor(11,0,0),0).map(n=>n.name),['C','E♭','F','G♭','G','B♭','C'])
}
assert(validLine({chords:'Dm7 G7 Cmaj7',figure:'Walk',edits:[null,[1,3,5,7]]}))
assert(!validLine({chords:'C',figure:'Walk',edits:[[1,3,5,7]]}))
`)(assert)
console.log('Progressions, inversions, blues, parallel triads and saved lines passed.')
new Function('assert',lib+`
const prefs={guideVoice:0}
assert.deepEqual(transposeChart(parseChart('Dm7 G7 Cmaj7'),4,'C','E').map(c=>c.symbol),['F♯m7','B7','Emaj7'])
assert.equal(songs[5][1],'C F G G')
for(const [name,symbols] of songs)for(const [k,key] of scaleKeys.entries()){
 const chart=transposeChart(parseChart(symbols),k,'C',key)
 for(let j=0;j<chart.length;j++)for(const figure in figures){
 const line=lessonBar(chart,j,figure)
 assert.equal(line.notes.length,4)
 for(const n of line.notes)assert.equal(tuning[n.string]+n.f,n.m)
 }
}
`)(assert)
assert(!/getUserMedia|Plan practice|Ear training|Check answer/.test(html))
console.log('All progressions and keys passed. No planner, quiz or microphone code in the build.')
const ui=fs.readFileSync('src/essential.js','utf8')
const roots='let materialPass=0;'+ui.slice(ui.indexOf('let studying'),ui.indexOf('const symbols='))
const quarterCode=script.slice(script.indexOf('function quarterPlan('),script.indexOf('function scaleTick('))
const tick=quarterCode+ui.slice(ui.indexOf('function studyTick'),ui.indexOf('function editBar'))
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
const rhythm=fs.readFileSync('src/rhythm.js','utf8')
const extract=(a,b)=>rhythm.slice(rhythm.indexOf(a),b?rhythm.indexOf(b,rhythm.indexOf(a)):undefined)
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
const loopSrc=fs.readFileSync('src/loops.js','utf8')
new Function('assert',loopSrc.slice(0,loopSrc.indexOf('function finishPass'))+`
const modeRange=[],remaining=0,countdown=0,beat=3,bar=1,scales=true,lesson=0,stage='demo'
const idx=()=>6,run=()=>Array(8),rhythmic=()=>false,$=()=>({checked:false})
assert.equal(atPassEnd(),false)
once=true
assert.equal(atPassEnd(),true)
`)(assert)
console.log('Loop and play-once boundaries passed')

const picker=fs.readFileSync('src/mode-picker.js','utf8')
const helpers=picker.slice(picker.indexOf('function orderedModes'),picker.indexOf('function restoreModes'))
new Function('assert',lib+player+helpers+`
const inputs={mode:{selectedIndex:0},cycle:{selectedIndex:1}}
const $=id=>inputs[id]
scales=true
assert(!validModes([1,1]))
assert(!validModes([7]))
assert(!validModes([0.5]))
const jazz=[1,4,0]
assert.deepEqual(orderedModes(jazz,true),[0,1,4])
assert.deepEqual(orderedModes(jazz,false),[1,4,0])
let checked=0
function checkOrder(items){
 if(items.length){
 assert(validModes(items))
 modeRange=orderedModes(items,false)
 inputs.mode.selectedIndex=items[0]
 for(const i of items){assert.equal(idx('mode'),i);move(1,true)}
 assert.equal(idx('mode'),items[0])
 move(-1);assert.equal(idx('mode'),items.at(-1))
 checked++
 }
 for(let m=0;m<7;m++)if(!items.includes(m))checkOrder([...items,m])
}
for(const group of [0,1]){lesson=group;checkOrder([])}
assert.equal(checked,27398)
console.log('All 13,699 unique mode sequences passed in each mode group')
`)(assert)

// The controls reuse the original chord patterns and apply direction after voicing.
const simple=fs.readFileSync('src/simple.js','utf8')
new Function('assert',simple.slice(simple.indexOf('const triadKeys'),simple.indexOf('function selectTriad'))+`
const prefs={inversionDirection:0},values=[3,5,8,10]
for(const k of inversionKeys.slice(1)){
 for(const [direction,expected] of [[0,values],[1,[10,8,5,3]],[2,[3,5,8,5]]]){
 prefs.inversionDirection=direction
 assert.deepEqual(orientInversion(values,k),expected)
 }
}
assert.equal(basePattern('Seventh down'),'Sevenths')
assert.equal(basePattern('Second inversion'),'Triad')
assert.deepEqual(values,[3,5,8,10])
`)(assert)
new Function('assert',lib+player+helpers+`
const inputs={mode:{selectedIndex:0},cycle:{selectedIndex:1}},$=id=>inputs[id]
scales=true
for(const l of [3,4,5]){
 lesson=l
 for(const sequence of [families[l], [...families[l]].reverse(), [families[l][0]]]){
 modeRange=sequence
 assert(validModes(sequence,families[l]))
 inputs.mode.selectedIndex=sequence[0]
 tonic=0
 for(const m of sequence){assert.equal(idx('mode'),m);move(1,true)}
 assert.equal(idx('mode'),sequence[0])
 }
}
`)(assert)
console.log('Inversion direction, minor, pentatonic and blues playback order passed.')

for(const marker of ['class="trace"','id="traceOption"','cuePath','noteAhead(', 'traceCheck', 'Connect notes on fretboard']){
 assert(!html.includes(marker),marker)
}
assert(html.includes('class="strip" id="notes"'))
assert(html.includes('id="cueNext"'))
assert(html.includes('id="credit"'))
console.log('Clean playback, note strip, next cue and credit verified.')

const displayCode=fs.readFileSync('src/display.js','utf8')
const staffPosition=new Function('guitar','staffClef','n',displayCode.slice(displayCode.indexOf('function staffNote('),displayCode.indexOf('function setScoreClef('))+'return staffNote(n)')
for(const [guitar,original] of [[false,40],[true,112]]){
 const middleC=Object.freeze({m:48,y:original,name:'C'})
 for(const clef of ['bass','treble']){
  assert.deepEqual(staffPosition(guitar,clef,middleC),{...middleC,y:clef==='bass'?40:112})
 }
}

// Timer progress: precise elapsed/remaining values, bounds, accessibility and visibility.
const practiceTimerCode=fs.readFileSync('src/essential.js','utf8')
const progressCode=practiceTimerCode.slice(practiceTimerCode.indexOf('function formatPracticeTime('),practiceTimerCode.indexOf('function hidePracticeComplete('))
new Function('assert',progressCode+`
let endTime=1,practiceMinutes=10
const nodes=new Map()
const $=id=>{
 if(!nodes.has(id))nodes.set(id,{hidden:true,textContent:'',attrs:{},styles:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=String(v)},style:{setProperty(k,v){nodes.get(id).styles[k]=v}}})
 return nodes.get(id)
}
for(const [remaining,elapsed,left,fraction] of [[600000,0,600,0],[420000,180,420,.3],[419750,180,420,180250/600000],[0,600,0,1],[-1000,600,0,1],[700000,0,600,0]]){
 const p=practiceProgressState(600000,remaining)
 assert.equal(p.elapsed,elapsed);assert.equal(p.left,left)
 assert.equal(p.elapsed+p.left,p.totalSeconds)
 assert.ok(Math.abs(p.fraction-fraction)<1e-10)
}
assert.equal(formatPracticeTime(65),'1:05')
assert.equal(formatPracticeTime(7200),'120:00')
updatePracticeClock(420,420000)
assert.equal($('practiceProgress').hidden,false)
assert.equal($('practiceElapsed').textContent,'3:00 practised')
assert.equal($('practiceRemaining').textContent,'7:00 left')
assert.equal($('clockReadout').textContent,'7:00')
assert.equal($('practiceProgressTrack').attrs['aria-valuenow'],'180')
assert.equal($('practiceProgressTrack').attrs['aria-valuemax'],'600')
assert.equal($('practiceProgressTrack').attrs['aria-valuetext'],'3:00 practised, 7:00 left')
updatePracticeClock(0,0)
assert.equal($('practiceProgressFill').styles['--practice-fraction'],1)
assert.equal($('practiceRemaining').textContent,'0:00 left')
endTime=0;updatePracticeClock(0)
assert.equal($('practiceProgress').hidden,true)
assert.equal($('practiceProgressFill').styles['--practice-fraction'],0)
assert.equal($('clockReadout').textContent,'Timer')
endTime=1;practiceMinutes=5;updatePracticeClock(300,300000)
assert.equal($('practiceProgress').hidden,false)
assert.equal($('practiceElapsed').textContent,'0:00 practised')
assert.equal($('practiceRemaining').textContent,'5:00 left')
`)(assert)
assert.ok(html.includes('</nav></header>\n<div id="practiceProgress" hidden>'))
assert.ok(html.includes('id="practiceProgressTrack" role="progressbar"'))
assert.ok(html.includes('#practiceProgress[hidden]{display:none}'))
assert.ok(!html.includes('timerPreviewDemo'))
console.log('Timer progress: elapsed, remaining, restart, clear, bounds and accessibility passed.')

// Exercise URLs: test the actual encoder, decoder, capture and restore functions.
const shareSource=fs.readFileSync('src/share.js','utf8')
const saveSource=practiceTimerCode.slice(practiceTimerCode.indexOf('const save=(',),practiceTimerCode.indexOf('function addLines('))
const routeCode=script.slice(script.indexOf('function route(){'),script.indexOf('// The timeline controls position.'))
new Function('assert',lib+shareSource+saveSource+routeCode+`
const CUSTOM=10,storageKey='test',writes=[]
const localStorage={setItem(k,v){writes.push(JSON.parse(v))}}
const controls=new Map()
function $(id){
 if(!controls.has(id))controls.set(id,{value:'',selectedIndex:0,checked:false,hidden:false,defaultValue:'50',parentNode:{},options:[],attrs:{},setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},toggleAttribute(){},focus(){},replaceChildren(...items){this.options=items},classList:{toggle(){}}})
 return controls.get(id)
}
function Option(text){this.text=text;this.value=text}
views.push(...Array.from({length:6},(_,i)=>$('view'+i)))
let studying=false,chart=[],cursor=0,edits=[],range=[],arc=[],circleExtra='',custom=[0,4,8,12],carryOffset=0,once=false
let customBars=null,committedPreset=0
const rhythmIndex=()=>idx('rhythm')
const cloneRhythm=bars=>bars.map(b=>b.map(p=>p.slice()))
const validRhythmBars=bars=>Array.isArray(bars)&&bars.length>=1&&bars.length<=16&&bars.every(b=>Array.isArray(b)&&b.length===4&&b.every(p=>Array.isArray(p)&&p.length>=1&&p.length<=4&&p.every(n=>n===0||n===1)))
function closeRhythmEditor(){$('pulseEditor').hidden=true;$('editPulse').setAttribute('aria-expanded','false')}
let prefs={practice:{tab:'scales',bpm:80},visual:'guitar',voice:'piano',levels:{bass:'15'},bass:{lines:[]},guitar:{lines:[]}},sharedOriginalPrefs=null
const pref=()=>prefs.practice,legacyView='bass',tempo=()=>Number($('bpm').value)||80
const stepSize=()=>+$('division').value===4?1:2
const cadence=()=>studying&&idx('song')<2&&chart.length===4
const quickCadence=()=>cadence()&&idx('timing')===0,walking=()=>cadence()&&idx('timing')===2
const lineData=()=>({chords:chart.map(c=>c.symbol).join(' '),figure:$('figure').value,edits:JSON.parse(JSON.stringify(edits))})
const patternValue=()=>circleExtra||patternKeys[ex()]
let resetCount=0,materialPass=0
function phraseRoute(){}
function resetClock(){resetCount++}
function resetPass(){}
function clearRange(){range=[]}
function restoreSettings(){}
function endDraft(){}
function setFocus(){}
function pause(){running=false}
function applyView(){}
function demoName(){}
function restore(){modeRange=[];arc=[];range=[];$('bpm').value=pref().bpm}
function render(){if(scales)tonic=rootFor(idx('mode')).pc}
function savePrefs(){prefs.practice.bpm=tempo();save()}
const document={body:{classList:{toggle(){}}},querySelector:()=>$('grid')},window={scrollTo(){}}
let location=new URL('https://www.triadloop.com/#scales')
const history={replaceState(a,b,url){location=new URL(url,location)}}
const base={bpm:90,rhythm:CUSTOM,grid:1,hits:[0,3,6,7,15],hold:false,carry:true,groove:1,count:true,once:true}
const scale={...base,type:'scale',family:0,key:0,mode:1,pattern:1,direction:2,cycle:1,loop:[1,4,0],natural:false,backing:3,echo:true}
const circle={...base,type:'circle',quality:6,key:1,pattern:'First inversion',direction:1,inversion:2,bars:2,loop:[1,4,0]}
const progression={...base,type:'progression',song:7,key:6,chords:'F♯m7 B7 Emaj7 Emaj7',pattern:'Sevenths',edits:[[1,3,5,7],null,'Guide tones',null],timing:1,walk:4,inversion:1,bars:4,start:1,loop:[1,2,3]}
const round=s=>{
 const url=new URL(sharedExerciseURL(s))
 assert.equal(url.origin,'https://www.triadloop.com')
 assert.equal(url.hash,s.type==='scale'?'#scales':s.type==='progression'?'#progressions':'#circle')
 const decoded=decodeSharedExercise(url.search)
 assert.deepEqual(decoded,s)
 return url
}
for(const s of [scale,circle,progression,{...scale,bpm:80.5}])round(s)
const mixedBars=[[[1,0,1,1],[1,0],[0,1,1],[1]],[[0],[0,0],[0,0,0],[0,0,0,0]]]
const mixedCircle={...circle,rhythmBars:mixedBars}
assert.equal(round(mixedCircle).searchParams.get('v'),'2')
assert.equal(round(circle).searchParams.get('v'),'1')
round({...scale,rhythmBars:Array(16).fill(mixedBars[0])})
for(const invalid of ['1.11.111.11111','1.11.111','2.11.111.1111','1..111.1111',Array(17).fill('1.11.111.1111').join('/')]){
 const url=round(mixedCircle);url.searchParams.set('rhythmBars',invalid);assert.throws(()=>decodeSharedExercise(url.search))
}
for(const family of [0,1,3,4,5])for(let key=0;key<12;key++)for(const mode of shareModeList(family)){
 round({...scale,family,key,mode,loop:[mode]})
}
for(let quality=0;quality<9;quality++)for(let key=0;key<12;key++)round({...circle,quality,key,loop:[key,(key+1)%12]})
for(let song=0;song<7;song++)for(let key=0;key<12;key++){
 const chords=transposeChart(parseChart(songs[song][1]),key,'C',scaleKeys[key]).map(c=>c.symbol).join(' ')
 round({...progression,song,key,chords,edits:[],timing:1,start:0,loop:[]})
 if(song<2)for(const timing of [0,2])round({...progression,song,key,chords,edits:[],timing,start:0,loop:[]})
}
const longChart=Array(16).fill('F♯m7').join(' ')
const longURL=round({...progression,chords:longChart,edits:Array(16).fill([1,3,5,7]),start:0,loop:Array.from({length:16},(_,i)=>i)})
assert.ok(longURL.href.length<2000,'full 16-bar exercise fits a practical URL')
for(const [k,v] of [['v','99'],['bpm','0'],['bpm','999'],['mode','not-a-mode'],['family','not-a-family'],['loop','dorian,dorian'],['loop','ionian,dorian'],['hits','3,1'],['hits','16'],['hold','yes'],['grid','7']]){
 const url=new URL(sharedExerciseURL(scale));url.searchParams.set(k,v)
 assert.throws(()=>decodeSharedExercise(url.search),k)
}
for(const [k,v] of [['chords','<script>alert(1)</script>'],['edits','{"x":1}'],['edits','[[1,3,5,99]]'],['loop','1,3'],['start','99'],['timing','walk']]){
 const url=new URL(sharedExerciseURL(progression));url.searchParams.set(k,v)
 assert.throws(()=>decodeSharedExercise(url.search),k)
}
const duplicate=round(scale);duplicate.searchParams.append('bpm','40');assert.throws(()=>decodeSharedExercise(duplicate.search))
assert.throws(()=>decodeSharedExercise('x'.repeat(7000)))
// Full route integration (DOM controls mocked): data reaches the real exercise
// restore function, playback stays paused and sender preferences are not imported.
let starts=0,timerClears=0
function start(){running=true;starts++}
function clearPracticeTimer(){timerClears++}
const own=prefs
for(const s of [scale,circle,progression,mixedCircle]){
 location=round(s);route()
 assert.equal(running,false);assert.equal(tempo(),s.bpm)
 assert.equal(scales,s.type==='scale');assert.equal(studying,s.type==='progression')
 assert.equal(prefs.visual,'guitar');assert.equal(prefs.voice,'piano');assert.equal(prefs.levels.bass,'15')
 assert.equal(own.practice.bpm,80);assert.equal(writes.length,0)
 assert.equal(once,s.once);assert.deepEqual(custom,s.hits)
 if(s.type==='scale'){assert.deepEqual(modeRange,s.loop);assert.equal(parentKey,s.key);assert.equal(idx('mode'),s.mode)}
 if(s.type==='circle'){assert.deepEqual(arc,s.loop);assert.equal(pos,s.key);assert.equal(idx('quality'),s.quality);assert.equal(patternValue(),s.pattern)}
 if(s.type==='progression'){assert.deepEqual(range,s.loop);assert.equal(cursor,s.start);assert.equal(lineData().chords,s.chords);assert.deepEqual(edits,s.edits)}
 assert.deepEqual(captureSharedExercise(),s)
 assert.equal(location.searchParams.get('exercise'),s.type)
}
// Save a shared chord line explicitly without overwriting the personal practice.
prefs.bass.lines.push({chords:progression.chords,figure:progression.pattern,edits:progression.edits});save(true)
assert.equal(writes[0].practice.bpm,80);assert.equal(writes[0].bass.lines.length,1)
location=new URL('https://www.triadloop.com/?v=1&exercise=scale&bpm=bad#scales');route()
assert.match($('notice').textContent,/could not be loaded/)
assert.equal(location.searchParams.has('exercise'),false)
assert.equal(own.practice.bpm,80)
// A manual tab switch strips the obsolete snapshot rather than reapplying it.
location=round(scale);route();location.hash='circle';route()
assert.equal(location.searchParams.has('exercise'),false)
console.log('Share links: all 3 modes, 16-bar chart, validation, round-trip, paused restore and preference isolation passed.')
// Quick Start from a returning user's non-default practice, even with muted audio.
prefs=own;sharedOriginalPrefs=null;location=new URL('https://www.triadloop.com/#circle')
prefs.practice.tab='circle';prefs.practice.bpm=87;prefs.levels.click='0';prefs.levels.bass='0'
route();const before=JSON.stringify(prefs)
initSharing();$('startBeginner').onclick()
assert.equal(starts,1);assert.equal(running,true);assert.equal(tempo(),60)
assert.equal(scales,true);assert.equal(studying,false);assert.equal(parentKey,0)
assert.equal(idx('mode'),0);assert.equal(idx('drill'),0);assert.equal(idx('order'),2)
assert.deepEqual(modeRange,[0]);assert.equal(idx('cycle'),1);assert.equal(idx('rhythm'),0)
assert.equal($('count').checked,true);assert.equal($('echo').checked,false);assert.equal(once,false)
assert.equal($('click').value,'45');assert.equal($('bass').value,'70')
assert.equal($('demo').getAttribute('aria-pressed'),'true')
assert.equal(prefs.visual,'guitar');assert.equal(prefs.voice,'piano')
assert.equal(JSON.stringify(own),before)
assert.deepEqual(captureSharedExercise(),beginnerExercise())
round(beginnerExercise())
$('startBeginner').onclick();assert.equal(starts,1)
$('exitSharedExercise').onclick()
assert.equal(running,false);assert.equal(tempo(),87);assert.equal(scales,false)
assert.equal($('click').value,'0');assert.equal($('bass').value,'0')
assert.equal(timerClears,0);assert.equal(sharedOriginalPrefs,null)
assert.equal($('sharedExerciseStatus').hidden,true)
console.log('Quick Start: one-tap preset, repeat guard, personal audio and practice restoration, active timer preserved.')

`)(assert)
assert.ok(html.includes('id="shareExercise"'))
assert.ok(html.includes('id="shareDialog"'))
assert.ok(html.includes('/* SHARE */')===false)
assert.ok(html.includes('initSharing()'))
assert.match(fs.readFileSync('src/mobile.js','utf8'),/'exerciseControls',chartTools/)
assert.match(fs.readFileSync('src/mobile.js','utf8'),/chartTools,'shareExercise'/)
// Share dialog interactions: native share supported/unsupported/cancelled and manual copy fallback.
const shareUiCode=shareSource.slice(shareSource.indexOf('let quickStartActive='))
const uiTest=new Function('assert',shareUiCode+`
const nodes=new Map()
function $(id){
 if(!nodes.has(id))nodes.set(id,{open:false,hidden:false,textContent:'',value:'',focused:false,selected:false,showModal(){this.open=true},focus(){this.focused=true},select(){this.selected=true}})
 return nodes.get(id)
}
const sample={bpm:90},captureSharedExercise=()=>sample,sharedExerciseSummary=()=>'C major · Triads',sharedExerciseURL=()=>'https://www.triadloop.com/?v=1&exercise=scale'
let copied='',nativePayload=null
const navigator={clipboard:{writeText:async v=>{copied=v}},share:async p=>{nativePayload=p},canShare:()=>true}
return (async()=>{
 initSharing();$('shareExercise').onclick()
 assert.equal($('shareDialog').open,true)
 assert.equal($('shareSummary').textContent,'C major · Triads')
 assert.equal($('nativeShareExercise').hidden,false)
 await $('copyExercise').onclick();assert.equal(copied,$('shareURL').value)
 assert.equal($('shareStatus').textContent,'Exercise link copied.')
 await $('nativeShareExercise').onclick();assert.equal(nativePayload.url,copied)
 navigator.share=async()=>{throw Object.assign(new Error('cancel'),{name:'AbortError'})}
 $('shareStatus').textContent='';await $('nativeShareExercise').onclick();assert.equal($('shareStatus').textContent,'')
 navigator.clipboard.writeText=async()=>{throw Error('denied')}
 await $('copyExercise').onclick();assert.equal($('shareURL').selected,true)
 assert.equal($('shareStatus').textContent,'Select and copy the link.')
 navigator.share=undefined;$('shareExercise').onclick();assert.equal($('nativeShareExercise').hidden,true)
 console.log('Share dialog: native share, cancellation, clipboard and manual copy fallback passed (mocked APIs).')
})()
`)(assert)
uiTest.catch(error=>{console.error(error);process.exitCode=1})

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
assert.match(fs.readFileSync('src/rhythm.js','utf8'),/stringLabel\(s\)/)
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

// V23: UI labels and progressive disclosure keep the underlying controls.
assert.match(html,/id="familyLabel"><span class="visuallyHidden">Scale type/)
assert.match(html,/id="shapeView" aria-pressed="false">Played shape/)
assert.match(html,/aria-labelledby="exerciseEdit exerciseName"/)
assert.match(html,/id="editModes" hidden/)
assert.match(html,/<section id="rhythmDetails" aria-label="Rhythm">/)
assert.match(html,/id="rhythmSummary" role="status" hidden>Quarter notes/)
assert.match(html,/id="pulseEditor" hidden/)
assert.ok(!fs.readFileSync('src/settings.css','utf8').includes('main #rhythmDetails,main #neckTools'))
assert.match(html,/<div id="practiceToolbar" role="group" aria-label="Exercise options" data-layout="chords">/)
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('.panel>#rhythmDetails,#coach'))
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('#scaleNav,#rhythmDetails,#scaleFields,#unified,#study'))
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('header{display:none}'))
assert.ok(!fs.readFileSync('src/display.css','utf8').includes('header{display:none}'))
console.log('V23: explicit edit controls, single loop entry, visible rhythm selector, collapsed custom editor and playback timer visibility checked.')

// Repeat and loop-all after Play once must never select an invalid scale cycle.
const chooseLoopCode=fs.readFileSync('src/loops.js','utf8').split('function chooseLoop(')[1].split('function showLoopOptions(')[0]
new Function('assert','function chooseLoop('+chooseLoopCode+`
let scales=true,studying=false,once=true,modeRange=[],modeClicks=[],naturalOrder=false,previous=0,running=false,beat=-1,bar=0,leadBeat=0,shape=0,carryOffset=0,stage='demo',solo=false
const controls={cycle:{selectedIndex:0},shift:{selectedIndex:3},mode:{selectedIndex:2},loops:{close(){}}}
function $(id){return controls[id]}function idx(id){return $(id).selectedIndex}
function endDraft(){}function pause(){}function resetPass(){}function clearSelection(){modeRange=[]}function render(){}function savePrefs(){}function start(){}function singleScale(){return solo}
chooseLoop('all');assert.equal(controls.cycle.selectedIndex,1);assert.equal(once,false)
chooseLoop('part',[2]);assert.deepEqual(modeRange,[2]);assert.equal(controls.cycle.selectedIndex,1)
chooseLoop('once',[2]);assert.equal(once,true);assert.equal(controls.cycle.selectedIndex,1)
solo=true;chooseLoop('all');assert.equal(controls.cycle.selectedIndex,0)
`)(assert)

// V23.1: mode chooser, timer placement, loop labels and shift state.
const mobileSource=fs.readFileSync('src/mobile.js','utf8')
assert.match(mobileSource,/reference.textContent=scales\?'Choose mode'/)
assert.match(mobileSource,/reference.hidden=scales&&lesson===2/)
const toggleRef=mobileSource.slice(mobileSource.indexOf('function revealReference('),mobileSource.indexOf('function restoreSettings('))
new Function('assert',`
const element={expanded:'false',getAttribute(){return this.expanded},setAttribute(k,v){this.expanded=v}}
const reference=element;let expanded=false
const $=()=>({classList:{toggle(k,v){expanded=v}}})
`+toggleRef+`
reference.onclick();assert.equal(expanded,true);assert.equal(reference.expanded,'true')
reference.onclick();assert.equal(expanded,false);assert.equal(reference.expanded,'false')
`)(assert)
const loopSrc231=fs.readFileSync('src/loops.js','utf8')
const shiftCode=loopSrc231.slice(loopSrc231.indexOf('function loopShiftIndex('),loopSrc231.indexOf('function syncLoop('))
new Function('assert',shiftCode+`
for(const single of [true,false])for(let shift=0;shift<3;shift++){
 assert.equal(loopShiftIndex(true,single,false,shift+(single?0:1)),shift)
 assert.equal(loopShiftIndex(true,single,true,shift+(single?0:1)),3)
}
assert.equal(loopShiftIndex(false,false,true,1),0)
`)(assert)
assert.match(loopSrc231,/loopOne'\).setAttribute\('aria-pressed',!once&&/)
assert.match(html,/<header><nav>[\s\S]*?id="clockReadout"[\s\S]*?<\/nav><\/header>/)
assert.match(html,/id="rootTitle" class="visuallyHidden">Major key/)
assert.match(html,/#practiceProgress\{top:48px\}/)
assert.match(html,/grid-area:1\/1\/3\/2;width:48px;min-width:0;height:44px/)
console.log('V23.1: mode chooser toggle, timer layout, 44px tempo target, and loop shift/once state checked.')

// V24: production hostname gate + explicit consent + sanitized events.
const analyticsFactory=fs.readFileSync('src/analytics.js','utf8').split('const analytics=createAnalytics(')[0]
const makeAnalytics=new Function(analyticsFactory+';return createAnalytics')()
function fakeAnalytics(host='www.triadloop.com',protocol='https:',stored=null){
 const commands=[],tags=[],cookies=[]
 const storage=new Map(stored?[['triadloop.analytics.v1',stored]]:[])
 const win={location:{hostname:host,protocol,origin:protocol+'//'+host,href:protocol+'//'+host+'/?exercise=PRIVATE_CHORD#scales'},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},dataLayer:{push(args){commands.push(Array.from(args))}}}
 const doc={referrer:'https://example.com/private?foo=secret',head:{append(s){tags.push(s)}},createElement(){return{}},get cookie(){return '_ga=abc; _ga_5RTH9BEZ3C=def; unrelated=keep'},set cookie(v){cookies.push(v)}}
 let time=1000,mode='scales',instrument='bass5'
 const service=makeAnalytics(win,doc,()=>({mode,instrument}),()=>time)
 return {service,win,commands,tags,cookies,storage,setTime:t=>time=t,setMode:m=>mode=m}
}
{
 const t=fakeAnalytics(),a=t.service
 assert.equal(a.active,false);assert.equal(a.choice,null)
 a.track('practice_start');a.page();a.playback(true);assert.equal(t.commands.length,0);assert.equal(t.tags.length,0)
 a.setChoice('deny');assert.equal(t.tags.length,0);assert.equal(t.commands.length,0)
 a.setChoice('allow');assert.equal(t.tags.length,1);assert.equal(a.active,true)
 assert.equal(t.tags[0].src,'https://www.googletagmanager.com/gtag/js?id=G-5RTH9BEZ3C')
 assert.deepEqual(t.commands[0].slice(0,2),['consent','default']);assert.equal(t.commands[0][2].analytics_storage,'denied')
 assert.equal(t.commands[1][2].analytics_storage,'granted');assert.equal(t.commands[1][2].ad_storage,'denied')
 assert.equal(t.commands.find(c=>c[0]==='config')[2].send_page_view,false)
 a.page();assert.equal(t.commands.filter(c=>c[1]==='page_view').length,1)
 t.setMode('progression');a.page();assert.equal(t.commands.filter(c=>c[1]==='page_view').length,2)
 a.track('practice_start',{custom_chords:'PRIVATE_CHORD'})
 a.track('share_exercise',{method:'copy',url:'PRIVATE_CHORD'})
 a.track('timer_complete',{timer_minutes:5})
 a.playback(true);t.setTime(6000);a.playback(false)
 assert.equal(t.commands.find(c=>c[1]==='practice_duration')[2].duration_seconds,5)
 assert.equal(t.commands.find(c=>c[1]==='timer_complete')[2].timer_minutes,5)
 assert.equal(t.commands.find(c=>c[1]==='share_exercise')[2].method,'copy')
 assert.ok(!JSON.stringify(t.commands).includes('PRIVATE_CHORD'))
 assert.ok(!JSON.stringify(t.commands).includes('foo=secret'))
 a.setChoice('deny');assert.equal(a.active,false);assert.equal(t.win['ga-disable-G-5RTH9BEZ3C'],true)
 assert.ok(t.cookies.some(c=>c.startsWith('_ga_5RTH9BEZ3C=')))
 assert.ok(!t.cookies.some(c=>c.startsWith('unrelated=')))
 const count=t.commands.length;a.track('practice_start');a.page();assert.equal(t.commands.length,count)
 a.setChoice('allow');assert.equal(t.tags.length,1)
}
for(const [host,protocol] of [['localhost','http:'],['preview.example.com','https:'],['www.triadloop.com','http:'],['','file:']]){
 const t=fakeAnalytics(host,protocol,'allow');t.service.enable();t.service.setChoice('allow')
 assert.equal(t.service.active,false);assert.equal(t.tags.length,0)
}
assert.match(html,/id="analyticsBanner" hidden/)
assert.match(html,/id="analyticsSettings" type="button" hidden/)
assert.match(fs.readFileSync('src/boot.js','utf8'),/initEssential\(\)/)
assert.doesNotMatch(fs.readFileSync('src/boot.js','utf8'),/initAnalytics\(\)/) // current release deliberately disables analytics
assert.ok(!html.includes('<script async src="https://www.googletagmanager.com'))
console.log('V24: opt-in, offline/preview exclusion, routing, event allowlist, sanitized payloads, duration and revocation passed (mocked Google tag).')

// V24.1: concise first-person copy, neutral equally prominent choices.
const privacyBanner=html.match(/<aside id="analyticsBanner"[\s\S]*?<\/aside>/)[0]
assert.match(privacyBanner,/help me understand how TriadLoop is used/)
assert.match(privacyBanner,/All features remain available without analytics/)
assert.match(privacyBanner,/id="analyticsDecline">Decline analytics<\/button>/)
assert.match(privacyBanner,/id="analyticsAllow">Allow analytics<\/button>/)
assert.ok(!privacyBanner.includes('Sana'))
assert.match(html,/I use optional Google Analytics/)
assert.match(html,/Site operator: Sana Ben Driss/)
assert.ok(!html.includes('helps Sana'))
assert.match(html,/\.analyticsActions button\{[^}]*flex:1 1 0/)
console.log('V24.1: analytics copy, equally styled options and operator details passed.')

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
const v25Plan=extract('const rhythms=','function resetClock')+
 extract('function rhythmPlan','function phraseNotes')+
 extract('function scheduleRhythm','function rhythmHighlight')+
 extract('const durationName=','function rhythmScore')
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
assert.deepEqual(frames.map(f=>f.dataset.measure),[0,1])
assert.match(frames[1].querySelector('.score').innerHTML,/Four four time/)
assert.match(frames[1].querySelector('.staff').innerHTML,/Bar 2, Rest, half/)
assert.match(frames[1].querySelector('.tab').innerHTML,/data-time="8" data-until="16"/)
assert.ok(frames[1].querySelector('.tab').innerHTML.includes('<div class="tabString"><b>E</b><div class="tabNotes">'))
assert.match(frames[1].querySelector('.tab').innerHTML,/width:50%" data-time="8" data-until="16"/)
assert.equal(frames[1].querySelector('.staff').style.gridTemplateColumns,'minmax(0,4fr) minmax(0,4fr) minmax(0,8fr)')
`)(assert)
console.log('V25: generated score and TAB use complete 4/4 bar grids with visible rests.')

// The current release retains the phrase library even while its unfinished tab is hidden.
// Validate the provided material across all supported keys/instruments, not just the tab label.
const phraseCode=fs.readFileSync('src/phrases.js','utf8');
new Function('assert',lib+phraseCode.slice(0,phraseCode.indexOf('function phraseSelect('))+shareSource.slice(0,shareSource.indexOf('let sharePlayOrigin='))+`
assert.equal(phraseLibrary.length,4);
let checked=0;
for(const [label,strings] of [
 ['bass',[43,38,33,28]],['bass5',[43,38,33,28,23]],['guitar',[64,59,55,50,45,40]]
]){
 guitar=label==='guitar';tuning.splice(0,tuning.length,...strings);
 for(let i=0;i<phraseLibrary.length;i++)for(let key=0;key<12;key++){
  const p=phraseLibrary[i];
  phraseIndex=i;phraseKey=key;
  const material=phraseParts();
  assert.equal(material.bars.length,p.bars.length);
  assert.equal(material.notes.length,p.bars.flat().length);
  for(const [barIndex,bar] of material.bars.entries()){
   let end=0;
   for(const event of bar){
    assert.ok(event.t>=end && event.t+event.length<=p.beats*4);
    end=event.t+event.length;
    assert.equal(strings[event.n.string]+event.n.f,event.n.m);
    assert.ok(event.n.f>=0&&event.n.f<=15);
   }
   const harmony=phraseHarmony(p,key,barIndex);
   assert.equal(harmony.reduce((n,c)=>n+c.length,0),p.beats);
  }
  const shared={type:'phrase',phrase:i,key,bpm:p.bpm};
  const url=new URL(sharedExerciseURL(shared));
  assert.equal(url.hash,'#phrases');
  assert.deepEqual(decodeSharedExercise(url.search),shared);
  checked++;
 }
}
assert.deepEqual([0,3,4,7,8,11].map(phrasePageStart),[0,0,4,4,8,8]);
console.log('Phrases: '+checked+' key/instrument combinations, measure timing, playable fingerings, harmony, pagination and URL encoding passed.');
`)(assert)
assert.match(html,/id="phraseLink" hidden aria-hidden="true"/);
assert.ok(html.includes('id="phrasePage"'));
assert.ok(html.includes('id="globalSoundOpen"'));
assert.ok(html.includes('id="globalHelpOpen"'));
assert.ok(html.includes('id="progressionLink" href="#progressions"'));
assert.match(html,/id="ux-v3-polish"/);
assert.match(html,/id="darkTheme294"/);

// Minimal visual labels with meaningful accessible names, preserving circular order.
assert.doesNotMatch(html,/Up fifths|Down fifths|Choose chord|id="keyHint"/);
assert.match(html,/<select id="quality" aria-label="Chord type"/);
assert.doesNotMatch(fs.readFileSync('src/simple.js','utf8'),/appendControlLabel\((scaleButton|b),/);
const circleControls=fs.readFileSync('src/rhythm.js','utf8');
new Function('assert',circleControls.slice(0,circleControls.indexOf('function selectArc('))+
 simple.slice(simple.indexOf('function svgPath('),simple.indexOf('function appendControlLabel('))+`
const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}},setAttribute(k,v){this[k]=v},querySelectorAll(){return []},insertAdjacentHTML(where,html){this.arcMarkup=html}});return nodes.get(id)};
let direction=1,pos=0,scales=false,studying=false;
const dir=()=>direction,ring=()=>0,qual=()=>0,symbol=i=>['C','G','D'][i];
loopUI();
assert.equal(circleNext(),1);
assert.match($('arcDir').innerHTML,/<svg/);
assert.doesNotMatch($('arcDir').innerHTML,/<span/);
assert.equal($('arcDir')['aria-label'],'Clockwise. Switch to counterclockwise');
direction=-1;
loopUI();
assert.equal(circleNext(),11);
assert.equal($('arcDir')['aria-label'],'Counterclockwise. Switch to clockwise');
assert.equal($('arcHint').textContent,'');
picking=true;anchor=null;loopUI();
assert.equal($('arcHint').textContent,'Tap first chord');
anchor=0;loopUI();
assert.equal($('arcHint').textContent,'Tap last chord');
picking=false;anchor=null;direction=1;arc=[0,1,2];loopUI();
assert.equal($('arcHint').textContent,'');
assert.equal(circleNext(),1);
assert.match($('circle').arcMarkup,/<path/);
pos=2;assert.equal(circleNext(),0);
console.log('Circle direction: icon only, accessible direction names, correct chord order and contextual instructions passed.');
`)(assert)


// No extra current-chord readout in the circle: selected sectors retain their labels.
const wheelCode=fs.readFileSync('src/fretboard.js','utf8').split('function style(n)')[0];
new Function('assert',wheelCode+`
const node={innerHTML:'',setAttribute(){}},$=()=>node;
const roots='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),rings=[roots,roots,roots];
const ring=()=>0,qual=()=>0,four=()=>false,circleNext=()=>1,show=()=>true,paint=()=>['#fedcba','#111'],pos=0;
const symbol=(i,q)=>roots[i]+(q===1?'m':q===5?'°':'');
wheel();
assert.equal((node.innerHTML.match(/role="button"/g)||[]).length,36);
assert.match(node.innerHTML,/aria-pressed="true" aria-label="C"/);
assert.doesNotMatch(node.innerHTML,/<g text-anchor="middle">/);
console.log('Circle: all selectable chord cells preserved, no duplicate central readout.');
`)(assert)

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

// Value-only toolbar preserves the underlying musical selection and custom rhythm state.
const toolbarSource=fs.readFileSync('src/simple.js','utf8').split('function chordOptionLabel')[1].split("glyph($('editPulse')")[0]
const chordTheory=fs.readFileSync('src/theory.js','utf8').split('const rings=')[1].split('const seventh=')[0]
new Function('assert','const keys="C G D A E B F♯ D♭ A♭ E♭ B♭ F".split(" ");const rings='+chordTheory+'function chordOptionLabel'+toolbarSource+`
let scales=false,studying=false,lesson=0,pos=0,customBars=null
const CUSTOM=10
const select=(names,index=0)=>({options:names.map(text=>({text,value:text})),selectedIndex:index,get selectedOptions(){return [this.options[this.selectedIndex]]},style:{setProperty(key,value){this[key]=value}}})
const controls={practiceToolbar:{dataset:{}},timingLabel:{hidden:true},quality:select(['Major','Minor','maj7','m7','7','Diminished','ø7','Augmented','Four triad sounds'],2),
rhythm:select(Array.from({length:11},(_,i)=>i===10?'Custom':i===4?'Straight eighths':'Preset '+i),10)}
for(const id of ['qualityField','patternField','modeLabel','drillField'])controls[id]={hidden:false}
for(const id of ['playPattern','mode','drill','timing','family','scaleKey','progression'])controls[id]=select(['Triads'])
const $=id=>controls[id]
const validRhythmBars=bars=>Array.isArray(bars)&&bars.length>0
const oldValues=controls.quality.options.map(o=>o.value)
syncPracticeToolbar()
assert.equal(controls.quality.selectedOptions[0].text,'Cmaj7')
assert.equal(controls.quality.options[1].text,'A minor')
assert.equal(controls.quality.options[6].text,'Bø7')
assert.deepEqual(controls.quality.options.map(o=>o.value),oldValues)
assert.equal(controls.quality.selectedIndex,2)
assert.equal(controls.qualityField.hidden,false)
assert.equal(controls.modeLabel.hidden,true)
assert.equal(controls.practiceToolbar.dataset.layout,'chords')
assert.equal(controls.rhythm.options[4].text,'Straight 8ths')
assert.equal(controls.rhythm.options[4].value,'Straight eighths')
for(pos=0;pos<12;pos++)for(let q=0;q<9;q++){assert.ok(chordOptionLabel(pos,q));if(q!==8)assert.ok(chordOptionLabel(pos,q).startsWith(rings[ring(q)][pos]))}
pos=1;customBars=[[],[]];syncPracticeToolbar()
assert.equal(controls.quality.selectedOptions[0].text,'Gmaj7')
assert.equal(controls.rhythm.selectedOptions[0].text,'Custom · 2 bars')
assert.equal(controls.rhythm.selectedOptions[0].value,'Custom')
assert.equal(controls.rhythm.selectedIndex,CUSTOM)
studying=true;syncPracticeToolbar()
assert.equal(controls.qualityField.hidden,true);assert.equal(controls.patternField.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'progression')
controls.timingLabel.hidden=false;syncPracticeToolbar();assert.equal(controls.practiceToolbar.dataset.layout,'cadence')
controls.timingLabel.hidden=true
studying=false;scales=true;syncPracticeToolbar()
assert.equal(controls.patternField.hidden,true);assert.equal(controls.drillField.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'scale')
lesson=2;syncPracticeToolbar();assert.equal(controls.modeLabel.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'mode')
`)(assert)
const toolbarCss=fs.readFileSync('src/ux-polish.css','utf8')
assert.ok(!toolbarCss.includes('--control-width'))
assert.ok(!toolbarSource.includes('style.setProperty'))
assert.match(toolbarCss,/container:practice \/ inline-size/)
assert.match(toolbarCss,/grid-template-areas:"quality pattern rhythm"/)
assert.match(toolbarCss,/grid-template-areas:"quality pattern" "rhythm rhythm"/)
assert.match(toolbarCss,/grid-template-columns:44px 44px/)
assert.match(toolbarCss,/@container practice \(max-width:279px\)/)
assert.match(toolbarCss,/@container practice \(min-width:550px\)/)
console.log('Stable grid toolbar: five practice contexts, fixed-width action tracks, responsive grid areas, option identifiers and custom rhythm selection passed.')

// Compact instrument panel: grouped outline, fixed-size secondary controls, no dead action slot.
assert.match(toolbarCss,/border:1px solid var\(--control-line\);border-radius:3px/)
assert.match(toolbarCss,/grid-template-columns:repeat\(3,44px\)/)
assert.match(toolbarCss,/grid-template-columns:repeat\(4,48px\)/)
assert.match(toolbarCss,/html\[data-theme=dark\] #exerciseControls\{--control-line:/)
assert.match(html,/id="editPulse" type="button" aria-label="Customize rhythm"/)
assert.ok(!fs.readFileSync('src/rhythm.js','utf8').includes("hidden=r!==CUSTOM&&!rhythmDraft"))
console.log('Grouped control strip: visible outline in both themes, compact controls, custom rhythm shortcut and fixed grid preserved.')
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
const pulseSource=fs.readFileSync('src/rhythm.js','utf8')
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

const progressionRender=fs.readFileSync('src/progression.js','utf8').split('function progressionWheel(){')[1].split('\n}')[0]
new Function('assert',fs.readFileSync('src/palette.js','utf8')+wheelCode+'function progressionWheel(){'+progressionRender+'\n}\n'+`
const node={setAttribute(k,v){this[k]=v}},$=()=>node,show=()=>true
const keys='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),scaleKeys=keys,range=[],idx=()=>0
`+ 'const rings='+chordTheory+`
const qual=()=>0,four=()=>false,circleNext=()=>1,pos=0
const chart=[{pc:2,q:'m7',root:'D',symbol:'Dm7'},{pc:7,q:'7',root:'G',symbol:'G7'},{pc:0,q:'maj7',root:'C',symbol:'Cmaj7'}]
wheel()
const view=node.viewBox
let cursor
for(cursor=0;cursor<3;cursor++){
 progressionWheel()
 assert.equal(node.viewBox,view)
 assert.equal(node.innerHTML.split('role="button"').length-1,36)
 assert.equal(node.innerHTML.split('stroke-width="5"').length-1,36)
 assert.equal(node.innerHTML.split('aria-pressed="true"').length-1,1)
 assert.ok(node.innerHTML.includes('--pitch:'+paint(chart[cursor].root)[0]))
}
wheel();assert.equal(node.viewBox,view)
`)(assert)
console.log('Both wheels: matching viewBox, pitch rims and 36 sectors passed.')
