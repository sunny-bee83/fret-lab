function rhythmHighlight(){
 for(const frame of $('systems').querySelectorAll('.measureFrame')){
 const active=running&&!countdown&&beat>=0&&+frame.dataset.measure===bar
 frame.classList.toggle('activeMeasure',active)
 for(const b of frame.querySelectorAll('[data-time]'))b.classList.toggle('hit',active&&pulse>=+b.dataset.time-1e-8&&pulse<+b.dataset.until-1e-8)
 }
 followWrittenRhythm()
}
function saveRhythm(p){
 if(!studying&&!scales)p.arc=arc
 p.rhythms??={}
 p.rhythms[studying?'harmony':scales?'scales':'circle']={preset:rhythmIndex(),custom,size:stepSize(),hold:$('sustain').checked,carry:idx('carry'),bars:customBars}
}
function restoreRhythm(p){
 const r=p.rhythms?.[studying?'harmony':scales?'scales':'circle']||{}
 arc=Array.isArray(p.arc)&&p.arc.every(i=>Number.isInteger(i)&&i>=0&&i<12)?p.arc.slice():[]
 if(arc.length&&!arc.includes(pos))pos=arc[0]
 anchor=null;picking=false;carryOffset=0;resetClock()
 $('rhythm').selectedIndex=rhythms[r.preset]?r.preset:0
 committedPreset=idx('rhythm');customBars=validRhythmBars(r.bars)?cloneRhythm(r.bars):null
 custom=r.custom?.length?r.custom:[0,4,8,12]
 $('division').value=r.size===1?'4':'2'
 $('sustain').checked=r.hold??true;$('carry').selectedIndex=r.carry||0
 closeRhythmEditor()
}
