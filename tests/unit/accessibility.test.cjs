const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const source = name => readFileSync(join(__dirname,'../../src',name + '.js'),'utf8')

test('Wheel arrows wrap around each ring and stay inside radial bounds',()=>{
 const move=new Function(source('keyboard')+';return wheelDestination')()
 for(let row=0;row<3;row++){
  assert.deepEqual(move(row,11,'ArrowRight'),[row,0])
  assert.deepEqual(move(row,0,'ArrowLeft'),[row,11])
  assert.equal(move(row,4,'Tab'),null)
 }
 assert.deepEqual(move(0,5,'ArrowUp'),[0,5])
 assert.deepEqual(move(2,5,'ArrowDown'),[2,5])
 assert.deepEqual(move(1,5,'ArrowDown'),[2,5])
})

test('Playback indexes once per score, clears old bars and handles redraws',()=>{
 let reads=0,writes=0
 function node(dataset){
  const classes=new Set()
  return {dataset,classes,classList:{
   add(name){writes++;classes.add(name)},remove(name){writes++;classes.delete(name)}
  }}
 }
 const frames=[0,0,1].map(measure=>{
  const cells=[node({time:0,until:4}),node({time:4,until:8})]
  return {...node({measure}),cells,querySelectorAll(){reads++;return cells}}
 })
 const area={firstElementChild:{},querySelectorAll(){reads++;return frames}}
 const update=new Function('$','followWrittenRhythm',source('rhythm-display')+`
 let running=true,beat=0,countdown=0,bar=0,pulse=0
 return (b,p,r=true)=>{bar=b;pulse=p;running=r;rhythmHighlight()}
 `)(()=>area,()=>{})
 update(0,0)
 assert.equal(reads,4)
 const initial=writes
 for(let i=0;i<100;i++)update(0,0)
 assert.equal(reads,4)
 assert.equal(writes,initial)
 assert.ok(frames.slice(0,2).every(f=>f.cells[0].classes.has('hit')))
 update(1,4)
 assert.ok(frames.slice(0,2).every(f=>!f.cells[0].classes.has('hit')))
 assert.ok(frames[2].cells[1].classes.has('hit'))
 update(1,4,false)
 assert.ok(frames.every(f=>!f.classes.size&&f.cells.every(c=>!c.classes.size)))
 area.firstElementChild={}
 update(0,0)
 assert.equal(reads,8)
})
