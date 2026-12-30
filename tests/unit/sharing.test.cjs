const { assert, fs, html, script, lib, rhythm } = require('../fixtures/sources.cjs')

// Exercise URLs: test the actual encoder, decoder, capture and restore functions.
const shareSource=fs.readFileSync('src/share.js','utf8')
const preferences=fs.readFileSync('src/preferences.js','utf8')
const saveSource=preferences.slice(preferences.indexOf('const save=(',),preferences.indexOf('function addLines('))
const routeCode=script.slice(script.indexOf('function route(){'),script.indexOf('// The timeline controls position.'))
new Function('assert',lib+fs.readFileSync('src/scale-view.js','utf8')+shareSource+saveSource+routeCode+`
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
