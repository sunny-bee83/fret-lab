// Practice timer: wall-clock deadline, foreground wake lock, and completion feedback.
const {initPracticeTimer, clearPracticeTimer, syncPracticeWakeLock} = createPracticeTimer()
function createPracticeTimer(){
let endTime=0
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
return {initPracticeTimer, clearPracticeTimer, syncPracticeWakeLock}
}
