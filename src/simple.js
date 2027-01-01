// Present one pattern per musical idea while preserving the old identifiers in saved lines.
const triadKeys=['Triad','Triad down','Up and down','Root position','First inversion','Second inversion','Cycle inversions']
const inversionKeys=['Triad','First inversion','Second inversion','Cycle inversions']
const seventhKeys=['Sevenths','Seventh down']
const melodicKeys=['Fifths','Octaves','Root + third','Jazz 1–2–3–5','Root return','Broken triad','Alternate','Root, third, seventh','Guide tones']
let materialPass=0;
const extraDirection=k=>prefs.materialDirections?.[basePattern(k)]??(k==='Seventh down'?1:0)
function orientMaterial(notes,k){if(!melodicKeys.includes(k)&&!seventhKeys.includes(k))return notes;const d=extraDirection(k);return d===1||d===2&&materialPass%2?[...notes].reverse():notes}
function seventhPattern(){return [[1,3,5,7],[3,5,7,8],[5,7,8,10],[7,8,10,12]][prefs.seventhInversion||0]||[1,3,5,7]}
function seventhEligible(){return studying?chart[cursor]?.tones.length===4:seventh(qual())}
const basePattern=k=>triadKeys.includes(k)?'Triad':seventhKeys.includes(k)?'Sevenths':k
const arrows=['Ascending','Descending','Up and down']
const paths=['M12 21V3M5 10l7-7 7 7','M12 3v18M5 14l7 7 7-7','M12 2v20M6 8l6-6 6 6M6 16l6 6 6-6']
function svgPath(d){
 return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
}
function glyph(b,d,name){
 b.innerHTML=svgPath(d);b.title=name;b.setAttribute('aria-label',name)
}
function appendControlLabel(button,label){
 let caption=button.querySelector('.controlLabel')
 if(!caption){caption=document.createElement('span');caption.className='controlLabel';button.append(caption)}
 caption.textContent=label
}
function groupButton(container,action){
 const b=document.createElement('button')
 b.onclick=action;$(container).append(b)
 return b
}
function triadDirection(k){
 return k==='Triad down'?1:k==='Up and down'?2:inversionKeys.indexOf(k)>0?prefs.inversionDirection||0:0
}
function orientInversion(notes,k){
 if(inversionKeys.indexOf(k)<=0)return notes
 const d=triadDirection(k)
 return d===1?[...notes].reverse():d===2?[notes[0],notes[1],notes[2],notes[1]]:notes
}
function selectTriad(i,d){
 prefs.inversionDirection=d
 choosePattern(i?inversionKeys[i]:triadKeys[d])
}
arrows.forEach((name,i)=>{
 const scaleButton=$('directionGroup').querySelectorAll('button')[i]
 glyph(scaleButton,paths[i],name)
 const b=groupButton('chordArrows',()=>{
 const k=patternValue()
 if(seventhKeys.includes(k)||melodicKeys.includes(k)){prefs.materialDirections??={};prefs.materialDirections[basePattern(k)]=i;restart(()=>{});savePrefs()}
 else selectTriad(Math.max(0,inversionKeys.indexOf(k)),i)
 })
 glyph(b,paths[i],name)
})
;['Root','1st','2nd','All'].forEach((name,i)=>{
 const b=groupButton('inversions',()=>{if(seventhKeys.includes(patternValue())){prefs.seventhInversion=i;restart(()=>{});savePrefs()}else selectTriad(i,triadDirection(patternValue()))})
 b.textContent=name
 b.title=['Root position','First inversion','Second inversion','Cycle all inversions'][i]
 b.setAttribute('aria-label',b.title)
})
$('guideVoice').onchange=()=>{prefs.guideVoice=idx('guideVoice');restart(()=>{});savePrefs()}
function syncPatternUI(){
 const k=patternValue(),base=basePattern(k),tri=base==='Triad'
 const sev=base==='Sevenths',eligible=sev&&seventhEligible(),enabled=!scales&&!quickCadence()&&!walking()&&(tri||sev||melodicKeys.includes(k))
 $('patternTools').hidden=!enabled
 $('guideVoiceTools').hidden=scales||k!=='Voice leading'
 $('guideVoice').selectedIndex=prefs.guideVoice??0
 document.querySelector('.inversionCaption').hidden=!(tri||eligible)
 const activeTriad=tri&&studying&&typeof hasAlternatingTriads==='function'&&hasAlternatingTriads()?edits[cursor]:k
 const direction=tri?triadDirection(activeTriad):extraDirection(k)
 const inv=Math.max(0,inversionKeys.indexOf(k))
 $('inversions').hidden=!(tri||eligible)
 Array.from($('inversions').children).forEach((b,i)=>{b.textContent=(eligible?['Root','1st','2nd','3rd']:['Root','1st','2nd','All'])[i];b.title=(eligible?['Root position','First inversion','Second inversion','Third inversion']:['Root position','First inversion','Second inversion','Cycle all inversions'])[i];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===(eligible?(prefs.seventhInversion||0):inv))})
 Array.from($('chordArrows').children).forEach((b,i)=>{
 b.hidden=false;if(!tri&&i===2){b.title='Alternate ascending and descending on successive chords or bars';b.setAttribute('aria-label',b.title)}else {b.title=arrows[i];b.setAttribute('aria-label',arrows[i])}
 b.setAttribute('aria-pressed',i===direction)
 })
 if(!scales&&!studying&&enabled&&(tri||sev)){
 $('configure').firstElementChild.textContent=symbol(pos)+' · '+(tri?'Triad':'7th')+(inv?' '+['','1st','2nd','all'][inv]:'')+' '+['↑','↓','↕'][direction]
 }

 $('editPulse').title=$('pulseEditor').hidden?(rhythmIndex()===CUSTOM?'Edit rhythm':'Customize rhythm'):'Cancel rhythm edit'
 $('editPulse').setAttribute('aria-label',$('editPulse').title)
}
// Use current musical values as readable native select controls.
function chordOptionLabel(i,q){
 if(q===8)return '4 triad sounds'
 const root=rings[ring(q)][i]
 return q===0?root+' major':q===1?root+' minor':q===5?root+' dim':q===7?root+' aug':symbol(i,q)
}
function syncPracticeToolbar(){
 $('qualityField').hidden=scales||studying
 $('patternField').hidden=scales
 $('modeLabel').hidden=!scales||lesson!==2
 $('drillField').hidden=!scales
 // Layout depends on the practice area, never on selected text.
 $('practiceToolbar').dataset.layout=scales?(lesson===2?'mode':'scale'):studying?($('timingLabel').hidden?'progression':'cadence'):'chords'
 for(const [q,option] of Array.from($('quality').options).entries()){
  const label=chordOptionLabel(pos,q)
  if(option.text!==label)option.text=label
 }
 const glyph=$('rhythm').parentElement?.querySelector('.rhythmGlyph')
 if(glyph){
  const choice=$('rhythm').selectedIndex
  const whole=choice===1||(choice===0&&$('rhythm').options[1].hidden)
  glyph.classList.toggle('wholeNote',whole)
  glyph.textContent=whole?'':(['♩','','𝅗𝅥','♩','♪','♪','♪','♪','♬','♪','♪','♬','♫'][choice]||'♪')
 }
 const option=$('rhythm').options[CUSTOM]
 const label=validRhythmBars(customBars)?'Custom · '+customBars.length+(customBars.length===1?' bar':' bars'):'Custom'
 if(option.text!==label)option.text=label
 // Keep shorter visible wording while preserving stable values and musical meaning.
 const conciseRhythms={'Straight eighths':'Straight 8ths','Swing eighths':'Swing 8ths'}
 for(const option of $('rhythm').options){
  if(conciseRhythms[option.value])option.text=conciseRhythms[option.value]
 }
 // Full value is still available on the native control and as a mouse tooltip.
 const fields={quality:'Chord type',playPattern:'Pattern',mode:'Scale or mode',drill:'Scale pattern',timing:'Chord timing',rhythm:'Rhythm pattern',family:'Scale type',scaleKey:'Key',progression:'Progression'}
 for(const [id,caption] of Object.entries(fields)){
  const el=$(id),option=el.selectedOptions[0]
  let selected=option?.text||''
  if(id==='quality'){
   const q=el.selectedIndex,root=rings[ring(q)][pos]
   if(q===5)selected=root+' diminished'
   if(q===7)selected=root+' augmented'
   if(q===8)selected='Four triad sounds'
  }
  if(id==='rhythm'&&option&&conciseRhythms[option.value])selected=option.value
  el.title=caption+(selected?': '+selected:'')
 }
}
glyph($('editPulse'),'M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3','Customize rhythm')
glyph($('resetPulse'),icons.reset,'Reset rhythm');appendControlLabel($('resetPulse'),'Reset rhythm')
glyph($('listenRhythm'),'M6 4l13 8-13 8z','Preview rhythm')
$('demoLabel').closest('label').before($('demo'))
$('demo').title='Play or mute the demonstration'
$('audioSettings').title='Sound and demo'

$('order').parentNode.hidden=true
// An adaptive player keeps controls in place on desktop as well.
$('play').title='Play or pause'
