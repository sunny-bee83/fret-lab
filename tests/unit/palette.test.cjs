const assert = require('node:assert/strict')
const { createMusic } = require('../fixtures/music.cjs')
const { music, paint, palette, luminance } = createMusic()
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
