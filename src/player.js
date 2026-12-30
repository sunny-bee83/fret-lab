let timer,due=0,remaining=0;
function nextMode(n,automatic){
 const list=modeRange.length?modeRange:lesson===0?[0,1,2,3,4,5,6]:families[lesson]||bright
 const pos=(list.indexOf(idx('mode'))+n+list.length)%list.length
 const delta=automatic&&pos===0&&idx('cycle')>=2?(idx('cycle')===2?7:5):0
 const key=((lesson===0?parentKey:tonic)+delta)%12
 return {mode:list[pos],key}
}
function move(n,automatic=false){
 if(scales){
 if(lesson===2)tonic=(tonic+n*(idx('cycle')===2?5:7)+12)%12;
 else{
 const next=nextMode(n,automatic)
 previous=idx('mode')
 $('mode').selectedIndex=next.mode
 if(lesson===0)parentKey=next.key
 else tonic=next.key
 }
 }else if(four()){
 triadIndex=(triadIndex+n+4)%4
 if(arc.length&&triadIndex===(n>0?0:3))pos=circleNext(n)
 }else pos=circleNext(n);
 shape=bar=0;beat=-1
}
let drone=null;
function stopDrone(){
 if(!drone)return;
 const {o,g}=drone,t=ctx.currentTime;g.gain.setTargetAtTime(0,t,.012);o.stop(t+.08);drone=null
}
function startDrone(){
 if(drone&&drone.pc===tonic)return;
 stopDrone();const o=ctx.createOscillator(),g=ctx.createGain();
 o.frequency.value=440*2**((36+tonic-69)/12);o.type='triangle';g.gain.value=0;g.gain.setTargetAtTime(.18,ctx.currentTime,.03);
 o.connect(g);g.connect(buses.piano);o.start();drone={o,g,pc:tonic}
}
function beginScale(){stage=idx('backing')===1?'intro':'demo';leadBeat=0;beat=-1;bar=0}
function quarterPlan(ns,measure=0){
 return Array.from({length:4},(_,j)=>({t:j*4,i:measure*4+j,length:4,n:ns[measure*4+j]}))
}
function scaleTick(sec){
 if(stage!=='intro'&&beat===3){
 beat=-1;bar++;
 if(bar>=run().length/4){
 bar=0;
 if(stage==='demo'&&$('echo').checked)stage='turn';
 else{if(idx('cycle')){move(1,true);render()}beginScale()}
 }
 }
 const sound=idx('backing');
 if(sound===2)startDrone()
 const chord=()=>[0,2,4,6].forEach(j=>tone(48+tonic+(idx('mode')===9&&j===6?9:modeSteps[idx('mode')][j]),'piano',sec*3.9))
 if(stage==='intro'){
 if(leadBeat===0)chord();
 tone(leadBeat?84:91,'click',.07);leadBeat++;highlight();if(leadBeat===4)stage='demo';return
 }
 beat++;
 if(beat===0&&sound===3)chord()
 const n=quarterPlan(run(),bar)[beat]?.n
 if(stage==='demo'&&n)tone(n.m,'bass',sec*.98)
 tone(beat?84:91,'click',.07,'click')
 highlight()
}
function tick(){
 if(phrasing){tickPhrase();return}
 if(!running)return;
 if(atPassEnd()){finishPass();return}
 const sec=60/tempo();
 beatAt=Math.max(due,ctx.currentTime)
 cancelAnimationFrame(frameId)
 if(!remaining&&beat===3&&rhythmic()&&!scales&&!quickCadence()&&!walking()){
 carryOffset=(carryOffset+rhythmAttackCount(bar))%4
 }
 if(remaining){countdown=remaining--;tone(countdown===4?91:84,'manual',.08,'click');highlight()}
 else if(studying){if(!studyTick(sec))return}else if(scales){countdown=0;if(rhythmic())rhythmScaleTick(sec);else scaleTick(sec)}else{
 countdown=0;
 if(++beat===4){materialPass++;beat=0;if(++bar>=(typeof practiceBars==='function'?practiceBars():+$('bars').value)){bar=0;if(ex()!==12||++shape===3){shape=0;move(1);beat=0}}render()}
 if(beat===0&&(!rhythmic()||ex()!==patterns.length-1)){let root=48+pitch(pos,qual());intervals(qual()).forEach(v=>tone(root+v,'piano',sec*4))}
 let n=quarterPlan(current())[beat]?.n;if(n)tone(n.m,'bass',sec*.99);tone(beat?84:91,'click',.07);highlight()
 }
 if(!countdown&&beat>=0){playBand(beat,sec);if(rhythmic())scheduleRhythm(sec);else{pulse=beat*4;rhythmHighlight()}}
 due+=sec
 if(due<=ctx.currentTime)due=ctx.currentTime+sec
 timer=setTimeout(tick,Math.max(0,(due-ctx.currentTime-.012)*1000))
}
function pause(){if(typeof analyticsPlayback==="function")analyticsPlayback(false);document.body.classList.remove('fullPlayback');cancelAnimationFrame(frameId);resetClock();clearTimeout(timer);running=false;countdown=0;silence();highlight();syncPracticeWakeLock()}
function start(){if(typeof rhythmDraft!=='undefined'&&rhythmDraft){$('pulseHelp').textContent='Apply or cancel your rhythm before playing.';$('applyRhythm').focus();return}if(phrasing){audio();running=true;beat=-1;bar=0;rhythmScore(phraseParts().notes);syncPhrasePage();$('systems').scrollLeft=0;remaining=$('count').checked?activePhrase().beats:0;due=ctx.currentTime+.018;if(typeof analyticsPlayback==='function')analyticsPlayback(true);syncPracticeWakeLock();tick();return}markQuickStartSeen();rememberShareOrigin();$('transportStatus').textContent='';beginPass();if(picking){picking=false;anchor=null;render()}audio();if(scales&&beat===-1&&!leadBeat)beginScale();running=true;if(typeof analyticsPlayback==="function")analyticsPlayback(true);syncPracticeWakeLock();remaining=beat===-1&&$('count').checked?4:0;due=ctx.currentTime+.018;tick()}
function restart(fn){materialPass=0;resetPass();carryOffset=0;if(studying){const playAgain=running;studyChange(fn);if(playAgain)start();return}let was=running;pause();beat=-1;bar=shape=0;fn();stage='demo';leadBeat=0;render();if(was)start()}
function tempo(){return Math.max(30,Math.min(200,+$('bpm').value||80))}
