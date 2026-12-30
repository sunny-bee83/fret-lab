const { assert, html, practiceTimerCode } = require('../fixtures/sources.cjs')

// Timer progress: precise elapsed/remaining values, bounds, accessibility and visibility.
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
