const { assert, html, lib } = require('../fixtures/sources.cjs')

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
