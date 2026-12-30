const { assert, fs, html, lib, player, helpers } = require('../fixtures/sources.cjs')

const loopSrc=fs.readFileSync('src/loops.js','utf8')
new Function('assert',loopSrc.slice(0,loopSrc.indexOf('function finishPass'))+`
const modeRange=[],remaining=0,countdown=0,beat=3,bar=1,scales=true,lesson=0,stage='demo'
const idx=()=>6,run=()=>Array(8),rhythmic=()=>false,$=()=>({checked:false})
assert.equal(atPassEnd(),false)
once=true
assert.equal(atPassEnd(),true)
`)(assert)
console.log('Loop and play-once boundaries passed')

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
