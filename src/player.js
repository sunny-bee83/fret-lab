function syncLowBPositions(){
 const five=tuning.length===5
 for(const [id,i] of [["zone",4],["area",3]]){
 const control=$(id),option=control.options[i]
 option.hidden=option.disabled=!five
 if(!five&&control.selectedIndex===i)control.selectedIndex=0
 }
}
function render(){
 if(phrasing){renderPhrase();return}
 syncLowBPositions();
 document.body.classList.toggle('mono',!show(5));

 for(const [i,b] of [...document.querySelectorAll('#directionGroup button')].entries())b.setAttribute('aria-pressed',i===idx('order'))
 const compact=window.innerWidth<480;
 Array.from($('mode').options).forEach((o,i)=>o.text=(compact?{0:'Major',5:'Natural minor',7:'Harm. minor',8:'Melodic minor'}:{0:'Major (Ionian)',5:'Natural minor (Aeolian)',8:'Jazz melodic minor'})[i]||modes[i]);
 Array.from($('direction').options).forEach((o,i)=>o.text=compact?['Descending','Ascending'][i]:['Descending fifths','Ascending fifths'][i]);
 const short={2:'Up / down',6:'1 + 5',7:'1 + 3',8:'1 + 8',9:'Root pos.',10:'1st inv.',11:'2nd inv.',12:'All inv.',13:'1–3–7–3',14:'7th up',15:'7th down',16:'3–7–3–7',17:'1–2–3–5',18:'1–3–5–1',19:'1–5–8–3',21:'Chords'};
 Array.from($('exercise').options).forEach((o,i)=>o.text=compact&&short[i]?short[i]:patterns[i][0]);

 if(scales)displayScale();else if(studying)progressionWheel();else wheel()
 syncControls()
 displayMusic()
 const ns=studying?item().notes:scales?run():current(),only=!ns.length;
 $('pattern').textContent=studying?'':!scales&&ex()===12?patterns[9+shape][0]:only?'Piano accompaniment':'';
 const count=ns.length;
 $('notes').style.setProperty('--count',Math.max(1,Math.min(count,8)));
 $('notes').innerHTML=Array.from({length:count},(_,i)=>{const n=ns[i];
 const hide=!n||(!show(0)&&!show(1));return '<button '+(n?'data-note="'+n.m+'"':'disabled')+' class="tile '+(scales&&changed(n.d)?'altered':'')+'" style="'+(hide?'background:transparent;color:var(--ink)':style(n))+'">'+(hide?'<b>'+(i+1)+'</b>':(show(1)?'<b>'+noteLabel(n.name)+'</b>':'')+(show(0)?'<span>'+n.degree+'</span>':''))+'</button>'}).join('')
 $('fret').hidden=!show(2)
 syncDisplay()
 loopUI();rhythmUI(ns);
 if(notationOnly){$('neckTools').hidden=$('zoneHint').hidden=true;$('neck').replaceChildren()}
 else renderNeck(ns);
 rhythmScore(ns)
 syncLoop();updateFocusTitle();highlight();mobileSummary();syncPatternUI();syncPracticeToolbar();syncMetronome()
}
function highlight(){
 if(phrasing){highlightPhrase();return}
 rhythmHighlight();const step=beat<0?-1:rhythmic()?noteIndex:walking()?bar*4+beat:quickCadence()?cursor:(scales?bar*4:0)+beat;
 $('status').textContent=countdown?'Count in · '+countdown:walking()?(beat<0?'2 bars':'Bar '+(bar+1)+' · Beat '+(beat+1)):quickCadence()?(beat<0?'4/4':'Beat '+(beat+1)+' of 4'):scales?(stage==='intro'?'Chord · '+leadBeat+' / 4':$('echo').checked?(stage==='turn'?'Your turn':'Listen'):''):(practiceBars()>1?'Bar '+(bar+1)+' of '+practiceBars():'');
 [...$('notes').children].forEach((c,i)=>c.classList.toggle('on',i===step));
 document.querySelectorAll('[data-beats].hit').forEach(c=>c.classList.remove('hit'));if(step>=0)document.querySelectorAll('[data-beats~="'+step+'"]').forEach(c=>c.classList.add('hit'));
 drawGuidance(step)
 $('play').innerHTML=icon(running?'pause':'play');$('play').setAttribute('aria-label',running?'Pause':studying?'Start playback':'Play')
}
let ctx,buses={},timer,due=0,remaining=0;
function audio(){
 if(!ctx){ctx=new AudioContext();// Resize only the fretboard, not the practice session.
function reflowNeck(){
 const el=$('neck'),w=el.clientWidth;
 if(!notationOnly&&show(2)&&lastNeckNotes&&w>0&&Math.abs(w-lastNeckWidth)>1){
  renderNeck(lastNeckNotes);
  highlight();
 }
}
if(typeof ResizeObserver!=='undefined'){
 const neckObserver=new ResizeObserver(reflowNeck);
 neckObserver.observe($('neck'));
}else window.addEventListener('resize',reflowNeck);

for(let id of ['piano','bass','click','manual','drums']){let g=buses[id]=ctx.createGain();g.connect(ctx.destination)}mix()}
 if(ctx.state==='suspended')ctx.resume()
}
function mix(){if(ctx)for(let id of Object.keys(buses))buses[id].gain.setTargetAtTime(id==='manual'?.65:id==='bass'&&!pressed($('demo'))?0:+$(id).value/100,ctx.currentTime,.01)}
function tone(m,id,duration,kind=id,t=running?beatAt:ctx.currentTime,strength=1,scheduled=false){
 if(id==='bass'&&rhythmic()&&!scheduled)return;
 // Melody, note previews and rhythm previews share a voice. The backing has its own bus.
 if(kind==='bass'){
 if(notationOnly)m+=12
 kind=$('voice').value
 }
 const f=440*2**((m-69)/12),parts=kind==='piano'?[.105,.054,.027,.012,.009]:kind==='guitar'?[.23,.095,.066,.043,.025,.016]:kind==='bass'?[.29,.13,.059,.025]:[.24];
 parts.forEach((amp,j)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(j+1)*(1+j*j*.00009);o.connect(g);g.connect(buses[id]);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp*strength,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.04,duration/(1+j*.45)));o.start(t);o.stop(t+duration+.02)})
}
function silence(){if(ctx){stopDrone();Object.values(buses).forEach(g=>g.disconnect());ctx.close();ctx=null}}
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
$('play').onclick=()=>{
 if(running){pause();return}
 start()
 if(running&&typeof analyticsTrack==="function")analyticsTrack("practice_start")
 // A player can start from the bottom of a long fretboard or notation view.
 if(!focused()&&$('referencePanel').getBoundingClientRect().top<0)window.scrollTo(0,0)
}
function skip(n){if(phrasing){phraseSelect((phraseIndex+n+phraseLibrary.length)%phraseLibrary.length);return}restart(()=>{
 if(studying)cursor=chartNext(n)
 else if(scales&&(modeRange.length===1||lesson===5)){
 const delta=n*(idx('cycle')===3?5:7)
 if(lesson===0)parentKey=(parentKey+delta+12)%12
 else tonic=(tonic+delta+12)%12
 }else move(n)
 })}
$('next').onclick=()=>skip(1);$('prev').onclick=()=>skip(-1)
$('bpm').onchange=()=>$('bpm').value=tempo()
for(let [id,n] of [['minus',-5],['plus',5]])$(id).onclick=()=>$('bpm').value=Math.max(30,Math.min(200,tempo()+n))
function toggle(b){b.setAttribute('aria-pressed',!pressed(b))}
$('demo').onclick=()=>{if(phrasing){phraseSetMode(phraseMode==='alone'?'along':'alone');return}toggle($('demo'));mix()}
for(let id of ['direction','exercise','quality','bars'])$(id).onchange=()=>restart(()=>{

 if(id==='direction'&&arc.length){arc.reverse();pos=arc[0]}
 if(id==='quality')triadIndex=0;
 if(ex()>=13&&ex()<=16&&!seventh(qual())){if(id==='quality')$('exercise').selectedIndex=0;else $('quality').selectedIndex=qual()===5?6:qual()===1?3:2}
})
function choose(e){let g=e.target.closest('[data-i]');if(g){
 if(ignoreClick&&e.type==='click'&&e.detail){ignoreClick=false;return}
 if(studying){
 const cell=[...$('circle').querySelectorAll('[data-i]')].indexOf(g)
 transposeTo(+g.dataset.pc)
 if(e.type==='keydown')$('circle').querySelectorAll('[data-i]')[cell].focus({preventScroll:true})
 return
 }
 if(picking){selectArc(g);return}
 if(!arc.includes(+g.dataset.i))arc=[]
 pos=+g.dataset.i;if(!four()||+g.dataset.q!==0)$('quality').selectedIndex=+g.dataset.q;$('quality').onchange();$('circle').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}}
$('circle').onclick=choose;$('circle').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(e)}}
$('neck').onclick=e=>{let b=e.target.closest('[data-m]');if(b){audio();tone(+b.dataset.m,'manual',1,'bass')}}
for(let id of ['piano','bass','click'])$(id).oninput=mix
for(let [id,d] of [['audioSettings','sound'],['help','guide']]){$(id).onclick=()=>$(d).showModal();$(d).querySelector('button').onclick=()=>$(d).close()}
$('gotIt').onclick=()=>$('guide').close();
// The one-tap preset is prominent only before a visitor has saved a practice.
$('quickStart').classList.toggle('returning',!!readLocal(storageKey)?.practice)
function markQuickStartSeen(){$('quickStart').classList.add('returning')}
function syncMetronome(){
 const level=+$('click').value
 if(level>0)prefs.metronomeLevel=level
 $('metronomeToggle').setAttribute('aria-pressed',String(level>0))
}
$('metronomeToggle').onclick=()=>{
 $('click').value=+$('click').value>0?0:Math.max(1,Math.min(100,+prefs.metronomeLevel||45))
 syncMetronome();mix()
}
$('click').oninput=()=>{syncMetronome();mix()}
const focused=()=>false;
function updateFocusTitle(){}
function setFocus(){}
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key.toLowerCase()==='l'&&!e.repeat&&!e.target.matches('input,select,textarea,[contenteditable]')){e.preventDefault();showLoopOptions();return}
 if(e.key==='Escape'&&draft?.inline){$('editModes').click();$('editModes').focus();return}
 if(e.key==='Escape'&&picking){$('arcPick').click();return}
 if(e.key==='Escape'&&running&&!phrasing&&!compactScreen.matches&&!focused()){document.body.classList.add('fullPlayback');return}
 if(e.key==='Escape'&&focused()){e.preventDefault();setFocus(false);return}
 if(e.target.matches('input,select,textarea,[contenteditable]'))return;
 if(e.code==='Space'&&(e.target===document.body||e.target===$('play'))){
 e.preventDefault();if(!e.repeat)$('play').click()
 }
}
document.onvisibilitychange=()=>{if(document.hidden&&running)pause()}
window.matchMedia('(max-width:479px)').onchange=render;
const scriptText=document.currentScript.textContent;
$('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([source,'<script>',scriptText,'<\/script></body></html>'],{type:'text/html'}));a.download='TriadLoop.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
scaleKeys.forEach(k=>$('scaleKey').add(new Option(k)))
modes.forEach((m,i)=>$('mode').add(new Option(({0:'Major (Ionian)',5:'Natural minor (Aeolian)',8:'Jazz melodic minor'})[i]||m)))
for(let id of ['scaleKey','mode','order','cycle','zone','drill','backing','echo'])$(id).onchange=()=>restart(()=>{
 if(id==='scaleKey'){if(lesson===0){parentKey=idx('scaleKey');$('mode').selectedIndex=modeRange[0]??0}else tonic=idx('scaleKey')}
 if((id==='echo'&&$('echo').checked)||id==='backing')$('demo').setAttribute('aria-pressed','true')
})
$('family').onchange=()=>restart(()=>{
 endDraft();once=false;setLesson(+$('family').value);restoreModes(pref(),true)
})
$('scaleRows').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return
 if(draft?.inline){toggleMode(+b.dataset.mode);return}
 restart(()=>{
 const m=+b.dataset.mode;if(!modeRange.includes(m)){modeRange=[];modeClicks=[];}if(idx('mode')!==m)previous=idx('mode');$('mode').selectedIndex=m
})}
for(const id of ['shapeView','allView'])$(id).onclick=()=>{
 for(const other of ['shapeView','allView'])$(other).setAttribute('aria-pressed',other===id);
 render();$('fret').scrollLeft=0
}
$('notes').onclick=e=>{const b=e.target.closest('[data-note]');if(b){audio();if(walking()){
 const n=item().notes[[...$('notes').children].indexOf(b)]
 $('walkHint').textContent=n.name+' · '+n.role+(n.goal?' → '+n.goal.name:'')
 tone(n.m,'manual',.45,'bass')
 if(n.goal)tone(n.goal.m,'manual',.55,'bass',ctx.currentTime+.45)
 }else tone(+b.dataset.note,'manual',1,'bass')}}
function applyView(){
 const view=$('visual').value
 notationOnly=view==='notation'
 guitar=view==='guitar'||notationOnly
 tuning.splice(0,tuning.length,...(guitar?[64,59,55,50,45,40]:view==='bass5'?[43,38,33,28,23]:[43,38,33,28]))
 cachedPattern=''
}
function demoName(){
 $('demo').textContent=$('voice').selectedOptions[0].text+' demo'
}
$('voice').onchange=demoName
function route(){
 materialPass=0;
 const shared=readSharedRoute()
 restoreSettings()
 endDraft();resetPass();once=false;modeRange=[]
 setFocus(false,false)
 pause();bar=shape=0;beat=-1;stage='demo';leadBeat=0
 const [first,second]=location.hash.slice(1).split('/')
 const old=!shared&&['bass','guitar'].includes(first)
 let practice=shared?(shared.type==='phrase'?'phrases':shared.type==='scale'?'scales':shared.type==='progression'?'harmony':'circle'):(old?second:first==='home'?'':first)||pref().tab||'scales'
 if(practice==='phrases'||practice==='home')practice='circle'
 const view=old?first:prefs.visual||legacyView
 $('visual').value=view
 applyView()
 $('voice').value=prefs.voice||(view==='guitar'?'guitar':'bass')
 demoName()
 scales=practice==='scales'
 studying=shared?shared.type==='progression':['lessons','harmony','progressions'].includes(practice)
 try{history.replaceState(null,'',scales?'#scales':studying?'#progressions':'#circle')}catch{} // sandboxed previews (about:srcdoc) block URL changes
 clearRange()
 cursor=0;restore();if(shared&&shared.type!=='phrase')applySharedExercise(shared)
 document.body.classList.toggle('training',studying)

 $('study').hidden=$('coach').hidden=!studying
 $('now').hidden=scales;$('insight').open=false
 for(const id of ['backing','echo'])$(id).parentNode.hidden=!scales
 $('direction').parentNode.hidden=true
 $('demo').disabled=false
 for(const id of ['bass','piano','click','drums'])$(id).value=prefs.levels?.[id]??$(id).defaultValue
 $('circleLink').href='#circle';$('scaleLink').href='#scales'
 $('circleLink').setAttribute('aria-current',!scales&&!studying?'page':'false');$('scaleLink').setAttribute('aria-current',scales?'page':'false');$('progressionLink').setAttribute('aria-current',studying?'page':'false');
 $('scaleCard').hidden=$('scaleFields').hidden=!scales;$('circle').toggleAttribute('hidden',scales);$('chordFields').hidden=scales||studying;
 $('bars').parentNode.hidden=scales;
 $('prev').ariaLabel=scales?'Previous root':'Previous chord';$('next').ariaLabel=scales?'Next root':'Next chord';
 $('scaleNav').hidden=$('nowScale').hidden=!scales;document.querySelector('.grid').classList.toggle('learning',scales);document.querySelector('.grid').classList.toggle('solo',scales&&lesson===2);
 if(scales){$('prev').ariaLabel=lesson===2?'Previous root':'Previous mode';$('next').ariaLabel=lesson===2?'Next root':'Next mode'}
 document.body.classList.toggle('mono',!show(5));document.title=(scales?'Scales & Modes':'Chords & Progressions')+' · TriadLoop';
 phraseRoute(false,null);render();savePrefs();window.scrollTo(0,0);if(typeof analyticsPage==="function")analyticsPage()
}
