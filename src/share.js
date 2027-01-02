// Versioned, allowlisted exercise snapshots. These identifiers are URL API values,
// not UI labels or localStorage fields; do not reorder them without a new version.
const shareIds={
 family:['relative','parallel',null,'minor','pentatonic','blues'],
 mode:['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian','harmonic-minor','melodic-minor','major-pentatonic','minor-pentatonic','blues'],
 drill:['full-scale','triad','seventh','colour-tones','thirds','groups-of-4'],
 order:['up','down','up-down'],cycle:['single','repeat','up-fifth','down-fifth'],
 quality:['major','minor','maj7','m7','7','diminished','half-diminished','augmented','four-triads'],
 direction:['descending','ascending'],timing:['roots','full-bars','walk'],
 song:['jazz-ii-v-i','minor-ii-v-i','turnaround','circle-progression','jazz-blues','i-iv-v','autumn-leaves-first-8','12-bar-blues','custom'],
 walk:['roots','fifth','chord-tones','from-below','from-above'],
 rhythm:['as-written','whole','half','quarters','eighths','swing','syncopated','offbeats','funk','bossa','custom','sixteenths','triplets'],
 backing:['scale-only','chord-first','root-drone','chords-throughout'],groove:['piano','jazz-swing','straight-eighths'],
 inversion:['up','down','up-down']
}
const shareFields=['v','exercise','bpm','rhythm','grid','hits','rhythmBars','hold','carry','groove','count','once','family','key','mode','pattern','direction','cycle','loop','natural','backing','echo','quality','inversion','bars','song','chords','edits','timing','walk','start','phrase','instrument']
const shareMaxQuery=6000
const shareHome='https://www.triadloop.com/'
const shareFail=()=>{throw Error('Invalid exercise link')}
const shareNumber=(v,min,max)=>{if(typeof v!=='string'||!/^\d+$/.test(v))shareFail();const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)shareFail();return n}
const shareChoice=(list,v)=>{const n=list.indexOf(v);if(n<0||list[n]==null)shareFail();return n}
const shareBool=v=>shareNumber(v,0,1)===1
const shareBpm=v=>{if(typeof v!=='string'||!/^\d+(?:\.\d+)?$/.test(v)||!Number.isFinite(+v)||+v<30||+v>200)shareFail();return +v}
const shareList=(v,allowed,map=s=>shareChoice(allowed,s))=>{
 if(typeof v!=='string')shareFail()
 if(!v)return []
 const items=v.split(',').map(map)
 if(new Set(items).size!==items.length)shareFail()
 return items
}
function shareModeList(family){return family<2?[0,1,2,3,4,5,6]:families[family]||[]}
function shareRing(quality){return rings[ring(quality===8?0:quality)]}
function sharePatternAllowed(k){return typeof k==='string'&&(k==='Chords only'||Object.hasOwn(figures,k))}
function encodeSharedExercise(s){
 const p=new URLSearchParams()
 const add=(k,v)=>p.set(k,String(v))
 const choice=(k,ids,i)=>add(k,ids[i])
 const flag=(k,v)=>add(k,v?1:0)
 add('v',s.rhythmBars?2:1);add('exercise',s.type);add('bpm',s.bpm)
 if(s.type==='phrase'){add('phrase',phraseLibrary[s.phrase]?.id);choice('key',scaleKeys,s.key);return p}
 choice('rhythm',shareIds.rhythm,s.rhythm);add('grid',s.grid);flag('hold',s.hold);flag('carry',s.carry)
 choice('groove',shareIds.groove,s.groove);flag('count',s.count);flag('once',s.once)
 if(s.rhythm===CUSTOM){
  add('hits',s.hits.join(','))
  if(s.rhythmBars){if(!validRhythmBars(s.rhythmBars))shareFail();add('rhythmBars',s.rhythmBars.map(b=>b.map(p=>p.join('')).join('.')).join('/'))}
 }
 if(s.type==='scale'){
  choice('family',shareIds.family,s.family);choice('key',scaleKeys,s.key);choice('mode',shareIds.mode,s.mode)
  choice('pattern',shareIds.drill,s.pattern);choice('direction',shareIds.order,s.direction);choice('cycle',shareIds.cycle,s.cycle)
  add('loop',s.loop.map(i=>shareIds.mode[i]).join(','));flag('natural',s.natural)
  choice('backing',shareIds.backing,s.backing);flag('echo',s.echo)
 }else if(s.type==='circle'){
  choice('quality',shareIds.quality,s.quality);choice('key',shareRing(s.quality),s.key);add('pattern',s.pattern)
  choice('direction',shareIds.direction,s.direction);choice('inversion',shareIds.inversion,s.inversion)
  add('bars',s.bars);add('loop',s.loop.map(i=>shareRing(s.quality)[i]).join(','))
 }else if(s.type==='progression'){
  choice('song',shareIds.song,s.song);choice('key',scaleKeys,s.key);add('chords',s.chords);add('pattern',s.pattern)
  if(s.edits.some(Boolean))add('edits',JSON.stringify(s.edits))
  choice('timing',shareIds.timing,s.timing);choice('walk',shareIds.walk,s.walk);choice('inversion',shareIds.inversion,s.inversion)
  add('bars',s.bars);add('start',s.start);add('loop',s.loop.join(','))
 }else shareFail()
 if(p.toString().length>shareMaxQuery)shareFail()
 return p
}
function decodeSharedExercise(search){
 if(typeof search!=='string'||search.length>shareMaxQuery+1)shareFail()
 const p=new URLSearchParams(search)
 const get=k=>{if(p.getAll(k).length!==1)shareFail();return p.get(k)}
 const opt=(k,fallback)=>p.has(k)?get(k):fallback
 const version=get('v');if(!['1','2'].includes(version)||version==='2'&&!p.has('rhythmBars')||version==='1'&&p.has('rhythmBars'))shareFail()
 const type=get('exercise')
 if(type==='phrase'){if(version!=='1')shareFail();const phrase=phraseLibrary.findIndex(x=>x.id===get('phrase'));if(phrase<0)shareFail();return {type,phrase,key:shareChoice(scaleKeys,get('key')),bpm:shareBpm(get('bpm'))}}
 if(!['scale','circle','progression'].includes(type))shareFail()
 const number=(k,a,b)=>shareNumber(get(k),a,b),choice=(k,ids)=>shareChoice(ids,get(k)),flag=k=>shareBool(get(k))
 const s={type,bpm:shareBpm(get('bpm')),rhythm:choice('rhythm',shareIds.rhythm),grid:number('grid',1,2),
  hold:flag('hold'),carry:flag('carry'),groove:choice('groove',shareIds.groove),count:flag('count'),once:flag('once')}
 if(s.rhythm===CUSTOM){
  s.hits=shareList(get('hits'),[],v=>shareNumber(v,0,15))
  if(!s.hits.length||s.hits.some((v,i)=>v%s.grid!==0||i&&v<=s.hits[i-1]))shareFail()
  if(p.has('rhythmBars')){
   const raw=get('rhythmBars')
   if(raw.length>320||!/^[01./]+$/.test(raw))shareFail()
   const bars=raw.split('/').map(b=>b.split('.').map(beat=>beat.split('').map(Number)))
   if(!validRhythmBars(bars))shareFail()
   s.rhythmBars=bars
  }
 }else{if(p.has('rhythmBars'))shareFail();s.hits=[0,4,8,12]}
 if(type==='scale'){
  Object.assign(s,{family:choice('family',shareIds.family),key:choice('key',scaleKeys),mode:choice('mode',shareIds.mode),
   pattern:choice('pattern',shareIds.drill),direction:choice('direction',shareIds.order),cycle:choice('cycle',shareIds.cycle),
   loop:shareList(get('loop'),shareIds.mode),natural:flag('natural'),backing:choice('backing',shareIds.backing),echo:flag('echo')})
  const allowed=shareModeList(s.family)
  if(!allowed.includes(s.mode)||!s.loop.every(i=>allowed.includes(i))||s.loop.length&&s.mode!==s.loop[0]||
   s.natural&&s.loop.some((v,i)=>i&&v<s.loop[i-1]))shareFail()
 }else if(type==='circle'){
  s.quality=choice('quality',shareIds.quality)
  const ringKeys=shareRing(s.quality)
  Object.assign(s,{key:choice('key',ringKeys),pattern:get('pattern'),direction:choice('direction',shareIds.direction),inversion:choice('inversion',shareIds.inversion),
   bars:number('bars',1,4),loop:shareList(get('loop'),ringKeys)})
  if(![1,2,4].includes(s.bars)||!sharePatternAllowed(s.pattern)||
   !patternKeys.includes(s.pattern)&&!['Walk scale','Walk','Walk from above','Voice leading'].includes(s.pattern)||
   s.loop.length&&s.key!==s.loop[0])shareFail()
 }else{
  const raw=get('chords'),pattern=get('pattern'),editsText=opt('edits','[]')
  if(raw.length>160||editsText.length>1200||!sharePatternAllowed(pattern))shareFail()
  let edits;try{edits=JSON.parse(editsText)}catch{shareFail()}
  if(!validLine({chords:raw,figure:pattern,edits}))shareFail()
  const bars=parseChart(raw)
  Object.assign(s,{song:choice('song',shareIds.song),key:choice('key',scaleKeys),chords:bars.map(c=>c.symbol).join(' '),pattern,edits,
   timing:choice('timing',shareIds.timing),walk:choice('walk',shareIds.walk),inversion:choice('inversion',shareIds.inversion),
   bars:number('bars',1,4),start:number('start',0,bars.length-1),loop:shareList(get('loop'),[],v=>shareNumber(v,0,bars.length-1))})
  const cadence=s.song<2&&bars.length===4
  if(![1,2,4].includes(s.bars)||s.timing!==1&&(!cadence||s.loop.length)||
   s.loop.some((v,i)=>i&&v!==s.loop[i-1]+1)||s.loop.length&&s.start!==s.loop[0])shareFail()
  // Short cadence timing requires the original four-bar ii–V–I shape.
  if(s.timing!==1){
   const expected=transposeChart(parseChart(songs[s.song][1]),s.key,'C',scaleKeys[s.key]).map(c=>c.symbol).join(' ')
   if(s.chords!==expected)shareFail()
  }
 }
 return s
}
function sharedExerciseURL(s){
 const params=encodeSharedExercise(s)
 // Validate our own snapshot before handing out any link.
 decodeSharedExercise(params.toString())
 const url=new URL(shareHome);url.search=params.toString();url.hash=s.type==='phrase'?'phrases':s.type==='scale'?'scales':s.type==='progression'?'progressions':'circle'
 return url.href
}
let sharePlayOrigin=null,shareRouteSeen=false
function rememberShareOrigin(){sharePlayOrigin={scales,studying,lesson,mode:idx('mode'),parentKey,tonic,pos,cursor}}
function captureSharedExercise(){
 if(typeof phrasing!=='undefined'&&phrasing)return {type:'phrase',phrase:phraseIndex,key:phraseKey,bpm:tempo()}
 const origin=running&&sharePlayOrigin&&sharePlayOrigin.scales===scales&&sharePlayOrigin.studying===studying&&sharePlayOrigin.lesson===lesson?sharePlayOrigin:null
 const s={type:scales?'scale':studying?'progression':'circle',bpm:tempo(),rhythm:rhythmIndex(),grid:stepSize(),hits:custom.slice(),
  hold:$('sustain').checked,carry:!!idx('carry'),groove:idx('groove'),count:$('count').checked,once}
 if(s.rhythm===CUSTOM&&validRhythmBars(customBars))s.rhythmBars=cloneRhythm(customBars)
 if(scales){
  Object.assign(s,{family:lesson,key:lesson===0?(origin?.parentKey??parentKey):(origin?.tonic??tonic),
   mode:modeRange[0]??origin?.mode??idx('mode'),pattern:idx('drill'),direction:idx('order'),cycle:idx('cycle'),loop:modeRange.slice(),
   natural:naturalOrder,backing:idx('backing'),echo:$('echo').checked})
 }else if(studying){
  const line=lineData()
  Object.assign(s,{song:idx('song'),key:idx('keyOf'),chords:line.chords,pattern:line.figure,edits:line.edits,
   timing:cadence()?idx('timing'):1,walk:idx('walkStyle'),inversion:line.figure==='Alternate'?extraDirection(line.figure):prefs.inversionDirection||0,
   bars:+$('bars').value,start:range[0]??origin?.cursor??cursor,loop:range.slice()})
 }else{
  Object.assign(s,{quality:idx('quality'),key:arc[0]??origin?.pos??pos,pattern:patternValue(),direction:idx('direction'),
   inversion:prefs.inversionDirection||0,bars:+$('bars').value,loop:arc.slice()})
 }
 return s
}
function shareStripURL(){
 try{const url=new URL(location.href);for(const k of shareFields)url.searchParams.delete(k);history.replaceState(null,'',url)}catch{}
}
function readSharedRoute(){
 const p=new URLSearchParams(location.search),first=!shareRouteSeen;shareRouteSeen=true
 if(!p.has('exercise'))return null
 try{
  const s=decodeSharedExercise(location.search),hash=s.type==='phrase'?'#phrases':s.type==='scale'?'#scales':s.type==='progression'?'#progressions':'#circle'
  // A manual switch of tabs must not restore the old shared exercise again.
  if(s.type==='phrase'){shareStripURL();return null}
  if(!first&&location.hash!==hash){shareStripURL();return null}
  if(!sharedOriginalPrefs){sharedOriginalPrefs=prefs; prefs=JSON.parse(JSON.stringify(prefs))}
  // Only override the temporary exercise. Keep the visitor's saved instrument.
  if(p.getAll('instrument').length===1&&['guitar','bass'].includes(p.get('instrument')))s.instrument=p.get('instrument')
  $('sharedExerciseStatus').hidden=false
  return s
 }catch{
  shareStripURL()
  $('notice').textContent='This exercise link could not be loaded. Your own settings are unchanged.'
  return null
 }
}
function applySharedExercise(s){
 const select=(id,i)=>{$(id).selectedIndex=i}
 $('bpm').value=s.bpm
 once=s.once
 select('rhythm',s.rhythm);committedPreset=s.rhythm;customBars=validRhythmBars(s.rhythmBars)?cloneRhythm(s.rhythmBars):null;$('division').value=s.grid===1?'4':'2';custom=s.hits.slice()
 $('sustain').checked=s.hold;select('carry',s.carry?1:0);select('groove',s.groove);$('count').checked=s.count
 closeRhythmEditor()
 if(s.type==='scale'){
  setLesson(s.family);parentKey=s.key;tonic=s.key
  select('mode',s.mode);select('drill',s.pattern);select('order',s.direction);select('cycle',s.cycle);select('backing',s.backing)
  $('echo').checked=s.echo;modeRange=s.loop.slice();modeClicks=s.loop.slice();naturalOrder=s.natural
  previous=s.mode===0?3:bright[(bright.indexOf(s.mode)+6)%7]
 }else if(s.type==='circle'){
  select('quality',s.quality);select('direction',s.direction);pos=s.key;arc=s.loop.slice();triadIndex=0
  const i=patternKeys.indexOf(s.pattern);select('exercise',Math.max(0,i));circleExtra=i<0?s.pattern:''
  $('bars').value=String(s.bars);prefs.inversionDirection=s.inversion
 }else{
  select('song',s.song);select('keyOf',s.key);select('timing',s.timing);select('walkStyle',s.walk)
  chart=parseChart(s.chords);edits=JSON.parse(JSON.stringify(s.edits));$('figure').value=s.pattern
  $('bars').value=String(s.bars);range=s.loop.slice();cursor=s.start
  if(s.pattern==='Alternate'){
   prefs.materialDirections??={}
   prefs.materialDirections.Alternate=s.inversion
   materialPass=0
  }else prefs.inversionDirection=s.inversion
 }
 beat=-1;bar=shape=leadBeat=carryOffset=0;stage='demo';resetPass();resetClock()
}
function sharedExerciseSummary(s){
 if(s.type==='phrase')return phraseLibrary[s.phrase].title+' · '+scaleKeys[s.key]
 if(s.type==='scale'){
  const root=s.family===0?relative(s.key,s.mode).label:scaleKeys[s.key]
  return root+' '+modes[s.mode]+' · '+['Full scale','Triads',s.mode===9?'Sixth arpeggio':'Seventh arpeggio','Colour tones','Thirds','Groups of 4'][s.pattern]
 }
 if(s.type==='circle')return shareRing(s.quality)[s.key]+' · '+shareIds.quality[s.quality]+' · '+(figureNames[s.pattern]||s.pattern)
 return songs[s.song][0]+' · '+s.chords
}
// Quick Start is a temporary exercise, just like a shared snapshot.
let quickStartActive=false
const beginnerExercise=()=>({type:'scale',bpm:60,family:0,key:0,mode:0,pattern:0,direction:2,cycle:1,loop:[0],natural:false,backing:0,echo:false,rhythm:0,grid:2,hits:[0,4,8,12],hold:true,carry:false,groove:0,count:true,once:false})
function launchQuickStart(){
 if(running||sharedOriginalPrefs)return
 savePrefs()
 sharedOriginalPrefs=prefs;prefs=JSON.parse(JSON.stringify(prefs));quickStartActive=true
 $('temporaryExerciseLabel').textContent='Demo · C Ionian'
 $('sharedExerciseStatus').hidden=false
 // Use the current route and existing snapshot restore, rather than a second player.
 history.replaceState(null,'','#scales')
 route()
 applySharedExercise(beginnerExercise())
 $('click').value=String(Math.max(35,+$('click').value||45))
 $('demo').setAttribute('aria-pressed','true')
 if(!+$('bass').value)$('bass').value='70'
 render();savePrefs()
 // Called synchronously from the user's tap, including on mobile Safari.
 start();$('play').focus({preventScroll:true})
 if(running&&typeof analyticsTrack==='function'){analyticsTrack('quick_start');analyticsTrack('practice_start')}
}
function initSharing(){
 const dialog=$('shareDialog'),input=$('shareURL'),status=$('shareStatus')
 let payload=null
 const open=()=>{
  status.textContent='';payload=null
  try{
   const s=captureSharedExercise(),url=sharedExerciseURL(s)
   const summary=sharedExerciseSummary(s)
   $('shareSummary').textContent=summary;$('shareTempo').textContent=s.bpm+' BPM'
   input.value=url;payload={title:summary+' · TriadLoop',text:'Practise '+summary+' at '+s.bpm+' BPM.',url}
   $('copyExercise').disabled=false
   $('nativeShareExercise').hidden=typeof navigator.share!=='function';$('nativeShareExercise').disabled=false
  }catch{
   $('shareSummary').textContent='This exercise could not be shared.';$('shareTempo').textContent=''
   input.value='';$('copyExercise').disabled=true;$('nativeShareExercise').hidden=true
   status.textContent='Check the exercise settings and try again.'
  }
  if(!dialog.open)dialog.showModal()
 }
 $('shareExercise').onclick=open
 $('startBeginner').onclick=launchQuickStart
 function manualCopy(){input.focus();input.select();status.textContent='Select and copy the link.'}
 $('copyExercise').onclick=async()=>{
  if(!payload)return
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(input.value);status.textContent='Exercise link copied.';if(typeof analyticsTrack==='function')analyticsTrack('share_exercise',{method:'copy'});return}catch{}}
  manualCopy()
 }
 $('nativeShareExercise').onclick=async()=>{
  if(!payload||typeof navigator.share!=='function')return
  try{if(navigator.canShare&&!navigator.canShare(payload)){manualCopy();return}await navigator.share(payload);if(typeof analyticsTrack==='function')analyticsTrack('share_exercise',{method:'native'})}
  catch(e){if(e?.name!=='AbortError')manualCopy()}
 }
 $('exitSharedExercise').onclick=()=>{
  if(!sharedOriginalPrefs)return
  pause();if(!quickStartActive)clearPracticeTimer();quickStartActive=false;prefs=sharedOriginalPrefs;sharedOriginalPrefs=null
  $('temporaryExerciseLabel').textContent='Shared exercise'
  $('sharedExerciseStatus').hidden=true
  $('timerKeepAwake').checked=prefs.timerKeepAwake!==false;$('timerChime').checked=prefs.timerChime!==false
  const url=new URL(location.href);for(const k of shareFields)url.searchParams.delete(k)
  url.hash=(pref()?.tab||'scales')==='scales'?'scales':'circle'
  history.replaceState(null,'',url);route()
 }
}
