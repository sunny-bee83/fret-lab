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
