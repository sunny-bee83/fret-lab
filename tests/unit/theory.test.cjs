const { assert, html, script } = require('../fixtures/sources.cjs')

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
const bassShape=new Function('tuning','notes',script.slice(script.indexOf('function compactShape'),script.indexOf('function sequence'))+';return compactShape(notes)')
setGuitar(false)
tuning.splice(0,tuning.length,43,38,33,28)
const cBass=bassShape(tuning,scaleRun(0,0,0))
assert.deepEqual(cBass.map(x=>x.f),[3,5,2,3,5,2,4,5])
assert.ok(!html.includes('Starting key'))
console.log('C major compact fingering and key selection checks passed')
