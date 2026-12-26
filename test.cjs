const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8'),script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'))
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
for (const g of [false,true]){
 setGuitar(g)
 tuning.splice(0,tuning.length,...(g?[64,59,55,50,45,40]:[43,38,33,28]))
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
for(const g of [false,true]){
 guitar=g;tuning.splice(0,tuning.length,...(g?[64,59,55,50,45,40]:[43,38,33,28]))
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
const $=id=>inputs[id];let sound=[]
function tone(n,id){if(id!=='click'&&id!=='manual')sound.push(id)}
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
assert.throws(()=>parseChart('Cm9'))
assert.throws(()=>parseChart('C '.repeat(17)))
const jazz=parseChart('Dm7 | G7 Cmaj7')
assert.deepEqual(lessonBar(jazz,0,'Sevenths').notes.map(n=>n.name),['D','F','A','C'])
assert.match(lessonBar(jazz,1,'Guide tones').reason,/F moves down a semitone to E/)
assert.deepEqual(transposeChart(jazz,2).map(c=>c.symbol),['Em7','A7','Dmaj7'])
for(const instrument of [false,true]){
 guitar=instrument
 tuning.splice(0,tuning.length,...(guitar?[64,59,55,50,45,40]:[43,38,33,28]))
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
for(const g of [false,true]){
 guitar=g;tuning.splice(0,tuning.length,...(g?[64,59,55,50,45,40]:[43,38,33,28]))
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
const roots=ui.slice(ui.indexOf('let studying'),ui.indexOf('const symbols='))
const tick=ui.slice(ui.indexOf('function studyTick'),ui.indexOf('function editBar'))
new Function('assert',lib+roots+tick+`
const settings={song:0,timing:0,area:0}
const $=id=>({selectedIndex:settings[id]})
const render=()=>{},highlight=()=>{}
let events=[]
const tone=(m,id,duration)=>events.push({m,id,duration})
studying=true
for(const g of [true,false]){
 guitar=g;tuning.splice(0,tuning.length,...(g?[64,59,55,50,45,40]:[43,38,33,28]))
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
console.log('One-bar major and minor ii–V–I playback passed on both instruments in 12 keys.')
new Function('assert',lib+roots+tick+`
const settings={song:0,timing:2,area:0,walkStyle:0}
const $=id=>({selectedIndex:settings[id]})
const render=()=>{},highlight=()=>{}
let events=[]
const tone=(m,id,duration)=>events.push({m,id,duration})
studying=true
for(const g of [true,false]){
 guitar=g;tuning.splice(0,tuning.length,...(g?[64,59,55,50,45,40]:[43,38,33,28]))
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
console.log('720 walking combinations checked across both instruments, including the loop boundary.')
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
 assert.equal(writtenBar(rhythmPlan(ns)).filter(f=>f.tied).length,2)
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
