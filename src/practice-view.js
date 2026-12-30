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

 const focusedSector=$('circle').contains(document.activeElement)?document.activeElement.closest('g[data-i]'):null
 if(scales)displayScale();else if(studying)progressionWheel();else wheel()
 if(focusedSector&&!scales){
  const {row,i}=focusedSector.dataset
  $('circle').querySelector('g[data-row="'+row+'"][data-i="'+i+'"]')?.focus({preventScroll:true})
 }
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
 $('neck').querySelectorAll('[data-beats].hit').forEach(c=>c.classList.remove('hit'));if(step>=0)$('neck').querySelectorAll('[data-beats~="'+step+'"]').forEach(c=>c.classList.add('hit'));
 drawGuidance(step)
 const play=$('play'),label=running?'Pause':studying?'Start playback':'Play'
 if(play.getAttribute('aria-label')!==label||!play.firstElementChild){
  play.innerHTML=icon(running?'pause':'play')
  play.setAttribute('aria-label',label)
 }
}

function observeNeckSize(){
// Resize only the fretboard, not the practice session.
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
}
