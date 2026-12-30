let studying=false,chart=[],cursor=0,edits=[],resolved=[],endTime=0
const figureNames={'Walk scale':'Diatonic approach',Roots:'Roots',Octaves:'Root + octave',Fifths:'Root + fifth',Triad:'Triads','First inversion':'First inversion','Second inversion':'Second inversion',Sevenths:'Seventh arpeggios','Guide tones':'Guide tones','Voice leading':'Voice leading',Walk:'Walking · from below','Walk from above':'Walking · from above'}
Object.assign(figureNames,{'Walk descent':'Diatonic descent','Walk chromatic':'Chromatic approach','Walk ascent':'Chromatic ascent','Walk mixed':'Mixed walking patterns'})
for(const [j,k] of patternKeys.entries())figureNames[k]??=patterns[j][0]
const cadence=()=>studying&&idx('song')<2&&chart.length===4
const quickCadence=()=>cadence()&&idx('timing')===0
const walking=()=>cadence()&&idx('timing')===2
const walkStarts=[0,2,4,6]
function cadenceRoots(){
 const area=idx('area'),notes=chart.map((c,i)=>lessonBar(chart,i,'Roots',area).notes[0])
 return tuning.length===5&&(area===0||area===3)?handPositionShape(notes,area):notes
}
const item=()=>walking()?{
 notes:walkingPhrase(chart,idx('walkStyle'),idx('area')),pattern:'Two bars',
 reason:['Keep a steady pulse. Land on each root as the chord changes.','Alternate the root and fifth. Listen for the lowered fifth on half-diminished chords.','Outline each chord with its third. Notice how the third changes on the final chord in minor.','Lead into each root from one fret below. The last note leads back to ii.','Lead into each root from one fret above. The last note leads back to ii.'][idx('walkStyle')]
}:quickCadence()?{notes:cadenceRoots(),pattern:'Roots',reason:'Play one root per beat. Strike the tonic again on beat 4.'}:fullBar()
const symbols=()=>chart.map(c=>c.symbol).join(' ')
const lineData=()=>({chords:symbols(),figure:$('figure').value,edits:JSON.parse(JSON.stringify(edits))})
const basePath=location.pathname.replace(/index\.html$/,'')
const storageKey='fretlab.essential:'+basePath
const readLocal=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let prefs=readLocal(storageKey)||{bass:{lines:[]},guitar:{lines:[]}},sharedOriginalPrefs=null
const initialView=location.hash.slice(1).split('/')[0]
const legacyView=['bass','guitar'].includes(initialView)?initialView:prefs.last==='guitar'?'guitar':'bass'
const pref=()=>prefs.practice
const savedLines=()=>[...new Map([...prefs.bass.lines,...prefs.guitar.lines].map(l=>[JSON.stringify(l),l])).values()]
const lineBank=()=>prefs[$('visual').value==='guitar'?'guitar':'bass'].lines
const save=(explicitLines=false)=>{
 // A shared exercise is temporary. Only an explicit saved-line action writes to
 // the original preferences while the shared exercise is open.
 if(sharedOriginalPrefs&&!explicitLines)return
 if(sharedOriginalPrefs&&explicitLines)for(const id of ['bass','guitar'])sharedOriginalPrefs[id].lines=JSON.parse(JSON.stringify(prefs[id].lines))
 try{localStorage.setItem(storageKey,JSON.stringify(sharedOriginalPrefs||prefs))}catch{$('notice').textContent='Storage unavailable. Export your lines before leaving.'}
}
function addLines(data){
 let count=0
 for(const id of ['bass','guitar']){
 const lines=data[id]?.lines
 if(!Array.isArray(lines)||lines.length>500||!lines.every(validLine))throw Error()
 }
 for(const id of ['bass','guitar'])for(const l of data[id].lines){
 const entry={chords:l.chords,figure:l.figure,edits:l.edits}
 if(prefs[id].lines.length<500&&!prefs[id].lines.some(x=>JSON.stringify(x)===JSON.stringify(entry))){prefs[id].lines.push(entry);count++}
 }
 return count
}
function savePrefs(){
 if(phrasing){prefs.phrase={index:phraseIndex,key:phraseKey,mode:phraseMode,bpm:tempo()};save();return}
 if(!prefs.practice)return
 const p=pref()
 p.values=Object.fromEntries(['quality','exercise','direction','drill','mode','order','cycle','backing','groove','zone','area','song','keyOf','bars','timing','walkStyle'].map(id=>[id,$(id).selectedIndex]))
 Object.assign(p,{bpm:tempo(),lesson,tonic,parentKey,pos,triadIndex,views:[...views.map(pressed),true],demo:pressed($('demo')),shape:pressed($('shapeView')),line:lineData(),tab:studying?'progressions':scales?'scales':'circle'})
 p.timingVersion=1
 if(!scales){p.progressionOn=studying;p.extraCircle=circleExtra}
 if(scales&&lesson!==2){
 p.modeLoops??={}
 p.modeLoops[lesson]={items:modeClicks.slice(),natural:naturalOrder,cycle:idx("cycle")}
 }
 if(studying)p.chartLoop={chart:symbols(),items:range}
 saveRhythm(p)
 prefs.countIn=$('count').checked
 prefs.echo=$('echo').checked
 saveDisplay()
 prefs.visual=$('visual').value
 prefs.voice=$('voice').value
 prefs.levels=Object.fromEntries(['bass','piano','click','drums'].map(id=>[id,$(id).value]))
 save()
}
function restore(){
 const p=pref()
 for(const id of ['quality','exercise','direction','drill','mode','order','backing','groove','zone','area','song','keyOf','bars','timing','walkStyle'])$(id).selectedIndex=0
 $('walkStyle').selectedIndex=3; $('figure').value='Sevenths'
 $('bpm').value=p.bpm||80
 pos=p.pos||0;parentKey=p.parentKey||0;tonic=p.tonic||0;triadIndex=p.triadIndex||0
 $('mode').selectedIndex=p.values?.mode||0
 const oldSingle=p.lesson===2,legacyMode=idx('mode')
 lesson=oldSingle?(legacyMode<7?1:legacyMode<9?3:legacyMode<11?4:5):p.lesson??0
 setLesson(lesson)
 for(const [id,v] of Object.entries(p.values||{}))if(!['area','zone'].includes(id)&&$(id)?.options?.[v])$(id).selectedIndex=v
 // Earlier builds persisted a fast cadence even if the player never chose it.
 if(p.timingVersion!==1||idx('song')>1)$('timing').selectedIndex=1
 if(validLine(p.line)){chart=parseChart(p.line.chords);edits=JSON.parse(JSON.stringify(p.line.edits));$('figure').value=p.line.figure}
 else{chart=parseChart(songs[0][1]);edits=[]}
 if(p.values?.song===5&&p.progressionOn===undefined)$('song').selectedIndex=songs.length-1
 circleExtra=p.extraCircle||''
 // Expand only the built-in three-slot I–IV–V, preserving custom charts.
 if(idx('song')===5&&chart.length===3){
 const source=2
 chart.push({...chart[source]})
 if(edits[source])edits[3]=Array.isArray(edits[source])?[...edits[source]]:edits[source]
 }
 if(idx('song')<2&&chart.length===3){
 chart.push({...chart[2]})
 if(edits[2])edits[3]=Array.isArray(edits[2])?[...edits[2]]:edits[2]
 }
 cursor=0;restoreRhythm(p)
 restoreModes(p)
 if(oldSingle){
  $('mode').selectedIndex=legacyMode
  modeRange=modeClicks=[legacyMode];naturalOrder=false
  $('cycle').selectedIndex=1+(p.values?.cycle||0)
 }
 if(studying&&!shortChart()&&p.chartLoop?.chart===symbols()){
 const a=p.chartLoop.items
 if(Array.isArray(a)&&a.length&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<chart.length&&(!i||v===a[i-1]+1))){range=a.slice();cursor=a[0]}
 }
 restoreDisplay(p.views)
 $('count').checked=!!prefs.countIn
 $('echo').checked=!!prefs.echo
 $('demo').setAttribute('aria-pressed',p.demo??true)
 $('shapeView').setAttribute('aria-pressed',false);$('allView').setAttribute('aria-pressed',true)
}
function studyChange(fn){resetPass();shape=0;carryOffset=0;pause();beat=-1;bar=0;fn();render()}
function displayMusic(){
 let why=''
 resolved=[]
 const quick=quickCadence(),walk=walking()
 $('walkLabel').hidden=$('walkHint').hidden=!walk
 $('changes').classList.toggle('walking',walk)
 $('notes').classList.toggle('walking',walk)
 if(walk&&beat<0)$('walkHint').textContent=idx('walkStyle')>=3?'Tap an arrow to hear how the note leads into the next root.':'Tap a note to hear it and see its role.'
 $('timingLabel').hidden=!cadence()
 $('figure').parentNode.hidden=quick||walk
 $('bars').parentNode.hidden=scales||quick||walk
 $('changes').classList.toggle('cadence',quick)
 $('write').textContent=quick||walk?'Edit as full bars':'Edit chords'
 $('qualities').hidden=scales||studying||!four()
 if(studying){
 const c=chart[cursor],next=chart[chartNext()],line=item()
 $('barName').textContent=c.symbol
 $('barInfo').textContent='Next · '+next.symbol
 $('changes').replaceChildren(...chart.map((ch,i)=>{
 const b=document.createElement('button'),n=document.createElement('small')
 n.textContent=walk?['1–2','3–4'][i%2]:i+1;b.append(n,ch.symbol);b.setAttribute('aria-pressed',i===cursor)
 decorateStep(b,ch,i)
 b.onclick=()=>pickStep(i)
 return b
 }))
 $('figure').parentNode.firstChild.textContent=edits.some(Boolean)?'Default pattern':'Pattern'
 why=songs[idx('song')][2]+' '+line.reason
 if(!quick&&!walk&&edits[cursor])why='This bar uses '+line.pattern+'. '+why
 if(walk){
 const end=[1,3,5,7][cursor]
 resolved=[line.notes[end].m,line.notes[(end+1)%8].m]
 }else if(line.pattern.startsWith('Walk'))resolved=[line.notes[3].m,chordNotes(next,[1])[0].m]
 else{
 const pairs=c.tones.flatMap(v=>next.tones.map(w=>[60+c.pc+v,(next.pc+w-c.pc-v+30)%12-6]))
 const pair=pairs.find(x=>x[0]===60+c.pc+c.tones[3]&&x[1]===-1)||pairs.find(x=>x[1]===-1)||pairs.find(x=>x[1]===1)
 if(pair)resolved=[pair[0],pair[0]+pair[1]]
 }
 }else if(scales){
 const m=idx('mode'),r=rootFor(m)
 const notes=buildLine(patternFor(m,0,0))
 why=['A major scale. Listen for the half steps between 3 and 4, then 7 and 8.','A minor sound with a natural sixth. Compare it with Aeolian.','The flat second sits a half step above the root.','The raised fourth gives Lydian its characteristic sound.','A major scale with a flat seventh. Try it over a dominant seventh.','Natural minor lowers the third, sixth and seventh of major.','The flat fifth gives the tonic triad a diminished sound.','A raised seventh pulls toward the root of this minor scale.','Jazz melodic minor uses a natural sixth and seventh in both directions.','The major pentatonic leaves out the fourth and seventh.','The minor pentatonic uses 1, ♭3, 4, 5 and ♭7.','The blue note sits between the fourth and the fifth.'][m]
 why+=' '+r.label+' '+modes[m]+' · '+notes.map(n=>n.degree).join('  ')
 resolved=notes.map(n=>n.m)
 }else{
 $('barName').textContent=symbol(pos)
 $('barInfo').textContent='Next · '+(four()?symbol(pos,triads[(triadIndex+1)%4]):symbol(circleNext()))
 if(four())$('qualities').replaceChildren(...triads.map((q,k)=>{
 const b=document.createElement('button');b.textContent=symbol(pos,q);b.setAttribute('aria-pressed',k===triadIndex)
 b.onclick=()=>restart(()=>triadIndex=k);return b
 }))
 const q=qual(),steps=intervals(q),start=48+pitch(pos,q)
 why=symbol(pos)+' · '+['Major uses a major third and perfect fifth.','Minor lowers the third by a semitone.','The major seventh sits one semitone below the octave.','A minor triad plus a minor seventh.','A major third and flat seventh create tension.','The minor third and flat fifth divide the triad into two equal minor thirds.','A diminished triad with a minor seventh.','Raising the fifth divides this triad into two major thirds.','Lower the fifth of a minor chord by one semitone.','Lower the third of a major chord by one semitone.'][q]
 if(ex()===10||ex()===11||ex()===12)why+=' An inversion changes the lowest note while keeping the same chord tones.'
 if(ex()===6||ex()===4)why+=' The fifth is '+steps[2]+' semitones from the root.'
 resolved=steps.map(v=>start+v)
 if(circleExtra){
 const line=current()
 if(circleExtra.startsWith('Walk')){
 why=line[3].name+' leads into '+symbol(circleNext())+(circleExtra==='Walk scale'?' from the scale step below.':' by a half step.')
 resolved=[line[3].m,music(circleNext(),qual(),3,0)[0].m]
 }
 }
 }
 $('why').textContent=why;$('hearWhy').hidden=!resolved.length
 $('hearWhy').textContent=studying?'Hear the movement':scales?'Hear the scale':'Hear the chord tones'
}
function studyTick(sec){
 countdown=0
 if(walking()){
 const step=beat<0?walkStarts[cursor]:(bar*4+beat+1)%8
 bar=Math.floor(step/4);beat=step%4
 const i=Math.floor(step/2)
 if(i!==cursor){cursor=i;render()}
 const c=chart[i]
 if(step===walkStarts[i])c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec*2))
 const n=quarterPlan(item().notes,bar)[beat]?.n;if(n)tone(n.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
 }
 if(quickCadence()){
 // Cue a tapped chord at its actual position in the measure.
 beat=beat<0?cursor:(beat+1)%4
 const i=beat
 if(i!==cursor){cursor=i;render()}
 const c=chart[i]
 c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec))
 const n=quarterPlan(item().notes)[beat]?.n;if(n)tone(n.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
 }
 if(++beat===4){
 materialPass++;beat=0
 if(++bar>=(typeof practiceBars==='function'?practiceBars():+$('bars').value)){bar=0
 if($('figure').value==='Cycle inversions')shape=(shape+1)%3
 if($('figure').value!=='Cycle inversions'||shape===0)cursor=chartNext()
 }
 render()
 }
 const c=chart[cursor]
 if(!beat&&(!rhythmic()||item().notes.length))c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec*4))
 const note=quarterPlan(item().notes)[beat]?.n;if(note)tone(note.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
}
function editBar(){
 const i=idx('barEdit'),entry=edits[i],custom=Array.isArray(entry)
 $('override').value=custom?'Custom':entry||''
 $('compose').hidden=!custom
 if(!custom)return
 const c=chart[i],notes=chordNotes(c,c.tones.length===4?[1,3,5,7,8]:[1,3,5,8])
 $('compose').replaceChildren(...entry.map((degree,j)=>{
 const label=document.createElement('label'),menu=document.createElement('select')
 label.append('Beat '+(j+1),menu)
 notes.forEach(n=>menu.add(new Option(n.degree+' · '+n.name,n.d)))
 menu.value=degree;menu.onchange=()=>{entry[j]=+menu.value;render();savePrefs()}
 return label
 }))
}
function fillEditor(){
 $('chartInput').value=symbols()
 $('barEdit').replaceChildren(...chart.map((c,i)=>new Option((i+1)+' · '+c.symbol,i)))
 $('barEdit').selectedIndex=cursor;editBar()
}
function useChart(){
 const bars=parseChart($('chartInput').value)
 if(cadence())$('timing').selectedIndex=1
 if(bars.map(c=>c.symbol).join(' ')!==symbols()){
 clearRange();chart=bars;cursor=0;edits=[];$('keyOf').selectedIndex=0;$('song').selectedIndex=songs.length-1
 }
 fillEditor();render();savePrefs()
}
// Practice timer: wall-clock deadline, foreground wake lock, and completion feedback.
const practiceMessages=['Time well spent.','Every note counts.','A moment for music.','Showing up is what matters.','One loop closer.','Enjoy the progress.','Small steps. Stronger musicianship.']
let practiceMinutes=5,practiceMessageIndex=0
let practiceWakeLock=null,practiceWakeRequest=false,practicePageHidden=false,wakeFailed=false
let practiceBell=null
function wakeWanted(){
 return $('timerKeepAwake').checked && (running||endTime>0) && !practicePageHidden && document.visibilityState==='visible'
}
function renderWakeStatus(){
 const active=!!practiceWakeLock&&!practiceWakeLock.released
 const status=$('wakeStatus')
 const message=active?'Screen is staying awake.':!('wakeLock' in navigator)?'Screen wake lock is unavailable in this browser.':wakeFailed?'Screen wake lock is unavailable right now.':''
 status.textContent=message
 status.hidden=!message
 $('clockReadout').classList.toggle('awake',active)
 $('clockReadout').title=active?'Screen is staying awake. Tap to set timer.':'Set timer'
}
async function syncPracticeWakeLock(){
 if(!wakeWanted()){
  const lock=practiceWakeLock;practiceWakeLock=null
  if(lock&&!lock.released)try{await lock.release()}catch{}
  renderWakeStatus();return
 }
 if(!('wakeLock' in navigator)||practiceWakeRequest||practiceWakeLock&&!practiceWakeLock.released){renderWakeStatus();return}
 practiceWakeRequest=true;wakeFailed=false
 try{
  const lock=await navigator.wakeLock.request('screen')
  if(!wakeWanted()){await lock.release();return}
  practiceWakeLock=lock
  lock.addEventListener('release',()=>{if(practiceWakeLock===lock){practiceWakeLock=null;wakeFailed=wakeWanted()}renderWakeStatus()})
 }catch{wakeFailed=true}
 finally{practiceWakeRequest=false;renderWakeStatus()}
}
function closePracticeBell(){
 const bell=practiceBell;practiceBell=null
 if(bell&&bell.state!=='closed')bell.close().catch(()=>{})
}
function preparePracticeBell(){
 closePracticeBell()
 if(!$('timerChime').checked)return
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  practiceBell=new Audio()
  practiceBell.resume().catch(()=>{})
 }catch{}
}
function playPracticeBell(){
 const bell=practiceBell;practiceBell=null
 if(!bell)return
 if(!$('timerChime').checked||document.visibilityState!=='visible'||bell.state!=='running'){bell.close().catch(()=>{});return}
 // A single, short bell sound; independent from the instrument and metronome mix.
 try{
  const t=bell.currentTime+.02
  for(const [hz,amp] of [[660,.075],[1320,.017],[1661,.008]]){
   const o=bell.createOscillator(),g=bell.createGain()
   o.frequency.value=hz;o.connect(g);g.connect(bell.destination)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.025)
   g.gain.exponentialRampToValueAtTime(.0001,t+.75);o.start(t);o.stop(t+.8)
  }
  setTimeout(()=>bell.close().catch(()=>{}),1000)
 }catch{bell.close().catch(()=>{})}
}
function formatPracticeTime(seconds){
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function practiceProgressState(durationMs,remainingMs){
 const totalSeconds=Math.round(durationMs/1000)
 const remaining=Math.max(0,Math.min(durationMs,remainingMs))
 const left=Math.ceil(remaining/1000),elapsed=totalSeconds-left
 return {totalSeconds,elapsed,left,fraction:durationMs>0?1-remaining/durationMs:0}
}
function updatePracticeClock(s,remainingMs=s*1000){
 const active=!!endTime
 const label=active?formatPracticeTime(s):'Timer'
 $('timer').textContent=label
 $('timer').classList.toggle('running',active)
 $('clockReadout').textContent=label
 $('clockReadout').classList.toggle('running',active)
 $('clockReadout').setAttribute('aria-label',active?'Practice timer '+label:'Set timer')
 const progress=$('practiceProgress'),track=$('practiceProgressTrack'),fill=$('practiceProgressFill')
 if(!active){
  progress.hidden=true
  fill.style.setProperty('--practice-fraction',0)
  return
 }
 const state=practiceProgressState(practiceMinutes*60000,remainingMs)
 const elapsed=formatPracticeTime(state.elapsed)+' practised',left=formatPracticeTime(state.left)+' left'
 if($('practiceElapsed').textContent!==elapsed)$('practiceElapsed').textContent=elapsed
 if($('practiceRemaining').textContent!==left)$('practiceRemaining').textContent=left
 track.setAttribute('aria-valuemax',state.totalSeconds)
 track.setAttribute('aria-valuenow',state.elapsed)
 track.setAttribute('aria-valuetext',elapsed+', '+left)
 fill.style.setProperty('--practice-fraction',state.fraction)
 progress.hidden=false
}
function hidePracticeComplete(){$('practiceComplete').hidden=true}
function startPracticeTimer(minutes){
 hidePracticeComplete()
 practiceMinutes=Math.round(Math.min(120,Math.max(1,+minutes||5)))
 $('minutes').value=practiceMinutes
 endTime=Date.now()+practiceMinutes*60000
 preparePracticeBell()
 $('notice').textContent=''
 countdownTimer();syncPracticeWakeLock()
 if(typeof analyticsTrack==="function")analyticsTrack("timer_start",{timer_minutes:practiceMinutes})
}
function clearPracticeTimer(){
 endTime=0;closePracticeBell();updatePracticeClock(0);syncPracticeWakeLock();hidePracticeComplete()
}
function finishPracticeTimer(){
 if(!endTime)return
 endTime=0;updatePracticeClock(0);syncPracticeWakeLock()
 if($('timerBox').open)$('timerBox').close()
 $('practiceDuration').textContent=practiceMinutes+' '+(practiceMinutes===1?'minute':'minutes')+' of practice'
 $('practiceComplete').hidden=false
 $('practiceEncouragement').textContent=practiceMessages[practiceMessageIndex++%practiceMessages.length]
 playPracticeBell()
 if(typeof analyticsTrack==="function")analyticsTrack("timer_complete",{timer_minutes:practiceMinutes})
}
function countdownTimer(){
 const remainingMs=Math.max(0,endTime-Date.now())
 const s=Math.ceil(remainingMs/1000)
 if(endTime&&!s){finishPracticeTimer();return}
 updatePracticeClock(s,remainingMs)
}
function initPracticeTimer(){
 $('timerKeepAwake').checked=prefs.timerKeepAwake!==false
 $('timerChime').checked=prefs.timerChime!==false
 $('clockReadout').onclick=()=>$('timer').click()
 $('timer').onclick=()=>{$('sound').close();$('startTimer').textContent=endTime?'Restart':'Start';renderWakeStatus();$('timerBox').showModal()}
 $('startTimer').onclick=()=>{$('timerBox').close();startPracticeTimer($('minutes').value)}
 $('stopTimer').onclick=()=>{clearPracticeTimer();$('timerBox').close()}
 $('timerKeepAwake').onchange=()=>{prefs.timerKeepAwake=$('timerKeepAwake').checked;save();syncPracticeWakeLock()}
 $('timerChime').onchange=()=>{prefs.timerChime=$('timerChime').checked;save();if(endTime){if(prefs.timerChime)preparePracticeBell();else closePracticeBell()}}
 $('practiceDone').onclick=()=>{hidePracticeComplete();$('clockReadout').focus()}
 $('practiceAgain').onclick=()=>{startPracticeTimer(practiceMinutes);$('clockReadout').focus()}
 setInterval(()=>{if(endTime)countdownTimer()},250)
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&endTime&&Date.now()>=endTime)finishPracticeTimer()
  syncPracticeWakeLock()
 })
 window.addEventListener('pagehide',()=>{practicePageHidden=true;syncPracticeWakeLock()})
 window.addEventListener('pageshow',()=>{practicePageHidden=false;if(endTime&&Date.now()>=endTime)finishPracticeTimer();syncPracticeWakeLock()})
}
function initEssential(){
 const old=readLocal('fretlab.v1:'+basePath)
 if(!prefs.migrated&&old){
 try{addLines(old);for(const id of ['bass','guitar'])prefs[id].bpm=old[id].bpm;prefs.migrated=true;save()}catch{}
 }
 songs.forEach(([name])=>$('song').add(new Option(name)))
 scaleKeys.forEach(name=>$('keyOf').add(new Option(name)))
 $('override').add(new Option('Use default',''))
 for(const [value,label] of Object.entries(figureNames))for(const id of ['figure','override'])$(id).add(new Option(label,value))
 $('override').add(new Option('Custom line','Custom'))
 $('song').onchange=()=>{
 if(idx('song')===songs.length-1){$('write').click();render();return}
 restart(()=>{chart=transposeChart(parseChart(songs[idx('song')][1]),idx('keyOf'),'C',scaleKeys[idx('keyOf')]);cursor=0;edits=[]})
 }
 $('keyOf').onchange=()=>restart(()=>{chart=transposeChart(chart,idx('keyOf')-(pref().values?.keyOf||0),scaleKeys[pref().values?.keyOf||0],scaleKeys[idx('keyOf')]);cursor=0})
 $('walkStyle').onchange=()=>restart(()=>{cursor=0})
 $('area').onchange=()=>restart(()=>{})
 $('figure').onchange=()=>restart(()=>{})
 $('barEdit').onchange=editBar
 $('override').onchange=()=>{if(cadence())$('timing').selectedIndex=1;edits[idx('barEdit')]=$('override').value==='Custom'?[1,3,5,8]:$('override').value;editBar();render();savePrefs()}
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
 $('write').onclick=()=>{pause();beat=-1;bar=0;fillEditor();$('chartError').textContent='';$('editor').showModal()}
 $('chartForm').onsubmit=e=>{e.preventDefault();try{useChart();$('editor').close()}catch(error){$('chartError').textContent=error.message}}
 $('saveLine').onclick=()=>{
 try{
 useChart();const l=lineData()
 if(lineBank().length>=500)throw Error("Line storage full. Export a backup first.")
 if(!savedLines().some(x=>JSON.stringify(l)===JSON.stringify(x)))lineBank().push(l)
 save(true);$('chartError').textContent='Saved. Open Saved lines to play it again.'
 }catch(error){$('chartError').textContent=error.message}
 }
 $('saved').onclick=()=>{
 pause();$('lineList').replaceChildren(...savedLines().map(l=>{
 const b=document.createElement('button');b.textContent=l.chords+' · '+figureNames[l.figure]
 b.onclick=()=>{studyChange(()=>{
 clearRange();chart=parseChart(l.chords);edits=JSON.parse(JSON.stringify(l.edits));$('figure').value=l.figure
 $('song').selectedIndex=songs.length-1;$('keyOf').selectedIndex=cursor=0
 });$('lines').close();savePrefs()}
 return b
 }))
 if(!savedLines().length)$('lineList').textContent='Use Edit chords → Save line to keep a progression here.'
 $('lines').showModal()
 }
 $('exportLines').onclick=()=>{
 const a=document.createElement('a'),data={bass:{lines:prefs.bass.lines},guitar:{lines:prefs.guitar.lines}}
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='triadloop-lines.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 $('importLines').onclick=()=>$('backupFile').click()
 $('backupFile').onchange=async()=>{
 const f=$('backupFile').files[0];if(!f)return
 try{if(f.size>2000000)throw Error();const n=addLines(JSON.parse(await f.text()));save(true);$('backupStatus').textContent=n+' lines added.'}
 catch{$('backupStatus').textContent='Unrecognized backup. No lines added.'}
 $('backupFile').value=''
 }
 $('hearWhy').onclick=()=>{pause();audio();const now=ctx.currentTime;resolved.forEach((m,i)=>tone(m,'manual',.52,'bass',now+i*.55))}
 initPracticeTimer()
 $('drums').oninput=mix
 if('serviceWorker' in navigator&&(location.hostname.endsWith('.github.io')||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineInfo').textContent='Offline copy ready in this browser.'}).catch(()=>{})
 }
 if(!prefs.practice){
 const {lines,...settings}=prefs[legacyView]
 prefs.practice=JSON.parse(JSON.stringify(settings))
 }
 initProgressions()
 initSharing()
 window.onhashchange=route;route()
 document.addEventListener('change',savePrefs)
 document.addEventListener('click',savePrefs)
 window.addEventListener('pagehide',savePrefs)
}
