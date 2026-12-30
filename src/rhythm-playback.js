function rhythmScaleTick(sec){
 if(stage==='intro'){scaleTick(sec);return}
 if(++beat===4){
 beat=0
 if(++bar>=scaleRhythmBars(run())){
 bar=0
 if(stage==='demo'&&$('echo').checked)stage='turn'
 else{
 if(idx('cycle'))move(1,true)
 beginScale();render()
 if(stage==='intro'){scaleTick(sec);return}
 beat=0
 }
 }
 render()
 }
 if(idx('backing')===2)startDrone()
 if(idx('backing')===3&&!beat)[0,2,4,6].forEach(j=>tone(48+tonic+(idx('mode')===9&&j===6?9:modeSteps[idx('mode')][j]),'piano',sec*3.9))
 tone(beat?84:91,'click',.07,'click')
}
function scheduleRhythm(sec){
 const ns=phraseNotes(),plan=rhythmPlan(ns),from=beat*4,now=beatAt
 subTimers.forEach(clearTimeout);subTimers=[]
 const at=t=>(swung(t)-from)*sec/4
 for(const e of plan){
 if(e.t<from||e.t>=from+4||scales&&stage==='turn')continue
 const duration=at(e.end!==undefined?e.end/3:e.t+e.length)-at(e.t)
 if(!e.n){
 if(!scales&&!ns.length)for(const n of studying?chart[cursor].tones:intervals(qual()))tone(48+(studying?chart[cursor].pc:pitch(pos,qual()))+n,'piano',duration*.98,'piano',now+at(e.t))
 continue
 }
 tone(e.n.m,'bass',duration*.98,'bass',now+at(e.t),rhythmIndex()===9&&e.t%4?.66:1,true)
 }
 const subdivisions=mixedRhythm()?mixedSlots(bar).filter(s=>s.beat===beat).map(s=>s.t):Array.from({length:4/stepSize()},(_,k)=>from+k*stepSize())
 for(const t of subdivisions){
 const update=()=>{
 pulse=t;noteIndex=plan.find(e=>mixedRhythm()?e.t===t:t>=e.t&&t<e.t+e.length)?.i??-1
 highlight()
 }
 if(t===from)update()
 else subTimers.push(setTimeout(()=>onAudioTime(now+at(t),update),Math.max(0,(now+at(t)-ctx.currentTime-.016)*1000)))
 }
}
