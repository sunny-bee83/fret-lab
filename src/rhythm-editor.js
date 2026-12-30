function phraseNotes(){return studying?item().notes:scales?run():current()}
// ID 0 preserves original exercise timing in saved exercises. Explicit choices
// retain their own IDs, including quarter notes (3) and whole notes (1).
function syncExercisePulse(ns){
 const whole=!scales&&!quickCadence()&&!walking()&&ns.length===0
 const menu=$('rhythm'),automatic=menu.selectedIndex===0
 const original=menu.options[0]
 original.text=whole?'Whole notes':'Quarter notes'
 original.value=original.text
 original.hidden=!automatic
 menu.options[1].hidden=automatic&&whole
 menu.options[3].hidden=automatic&&!whole
 menu.options[3].value='Quarter notes'
}
function rhythmUI(ns){
 syncExercisePulse(ns)
 const isMixed=customActive(),r=rhythmIndex()
 const clipped=isMixed&&(quickCadence()||walking())&&customBars.length>(walking()?2:1)
 $('rhythmSummary').hidden=!isMixed
 $('rhythmSummary').classList.toggle('rhythmWarning',clipped)
 $('rhythmSummary').textContent=isMixed?'Custom · '+customBars.length+(customBars.length===1?' bar':' bars'):rhythms[r][0]
 if(clipped)
  $('rhythmSummary').textContent+=' · short cadence'
 $('bars').parentNode.hidden=scales||quickCadence()||walking()||isMixed
 $('carryLabel').hidden=true
 $('pulseHelp').textContent=rhythmDraft?'Filled = note · empty = rest.': ''
 $('editPulse').hidden=false
}
function draftFrom(r){
 if(r===TRIPLETS)return cloneRhythm(tripletBars)
 if(validRhythmBars(customBars))return cloneRhythm(customBars)
 const shared=pref()?.lastCustomRhythm
 if(validRhythmBars(shared))return cloneRhythm(shared)
 return legacyToBars(r===CUSTOM?custom:rhythms[r===0&&$('rhythm').options[1].hidden?1:r][1])
}
function closeRhythmEditor(){
 rhythmDraft=null;$('pulseEditor').hidden=true;$('shareExercise').disabled=false
 $('editPulse').setAttribute('aria-expanded','false');$('editPulse').title='Edit rhythm'
 $('editPulse').setAttribute('aria-label','Edit rhythm')
}
function openRhythmEditor(){
 if(rhythmDraft)return
 pause();draftPreset=committedPreset
 rhythmDraft=draftFrom(draftPreset);$('shareExercise').disabled=true
 $('rhythm').selectedIndex=CUSTOM
 $('pulseEditor').hidden=false;$('editPulse').hidden=false
 $('editPulse').setAttribute('aria-expanded','true');$('editPulse').title='Cancel rhythm edit'
 $('editPulse').setAttribute('aria-label','Cancel rhythm edit')
 $('pulseHelp').textContent='Filled = note · empty = rest.'
 renderRhythmDraft();syncPracticeToolbar()
}
const subdivisionNames=['','Quarter','Eighths','Triplet','16ths']
function renderRhythmDraft(focusKey){
 const grid=$('pulseGrid')
 grid.replaceChildren()
 for(const [i,bar] of rhythmDraft.entries()){
  const block=document.createElement('section');block.className='rhythmBar'
  const header=document.createElement('div');header.className='rhythmBarHead'
  const heading=document.createElement('strong');heading.textContent='Bar '+(i+1);header.append(heading)
  for(const [name,icon,action] of [
   ['Duplicate','copy',()=>{rhythmDraft.splice(i+1,0,bar.map(p=>p.slice()));renderRhythmDraft('bar-'+(i+1)+'-beat-0')}],
   ['Remove','trash',()=>{rhythmDraft.splice(i,1);renderRhythmDraft('bar-'+Math.min(i,rhythmDraft.length-1)+'-beat-0')}]
  ]){
   const btn=document.createElement('button');btn.type='button';btn.className='rhythmIcon'
   btn.textContent=icon==='copy'?'⧉':'×';btn.title=name+' bar '+(i+1);btn.setAttribute('aria-label',btn.title)
   btn.disabled=icon==='copy'?rhythmDraft.length===MAX_RHYTHM_BARS:rhythmDraft.length===1
   btn.onclick=action;header.append(btn)
  }
  block.append(header)
  const beats=document.createElement('div');beats.className='rhythmBeats'
  for(const [j,pattern] of bar.entries()){
   const box=document.createElement('div');box.className='rhythmBeat'
   const label=document.createElement('label');label.textContent='Beat '+(j+1)
   const sel=document.createElement('select');sel.dataset.focus='bar-'+i+'-beat-'+j
   sel.setAttribute('aria-label','Bar '+(i+1)+', beat '+(j+1)+', subdivision')
   for(let d=1;d<=4;d++)sel.add(new Option(subdivisionNames[d],String(d)))
   sel.value=String(pattern.length)
   sel.onchange=()=>{const d=+sel.value;bar[j]=Array(d).fill(1);renderRhythmDraft(sel.dataset.focus)}
   label.append(sel);box.append(label)
   const steps=document.createElement('div');steps.className='rhythmCells';steps.style.setProperty('--subdivision',pattern.length)
   const counts=pattern.length===1?[j+1]:pattern.length===2?[j+1,'&']:pattern.length===3?[j+1,'tri','let']:[j+1,'e','&','a']
   for(const [k,on] of pattern.entries()){
    const cell=document.createElement('div');cell.className='rhythmCell'
    const btn=document.createElement('button');btn.type='button'
    const update=()=>{
     btn.setAttribute('aria-pressed',Boolean(pattern[k]));btn.textContent=pattern[k]?'●':''
     btn.setAttribute('aria-label','Bar '+(i+1)+', beat '+(j+1)+', subdivision '+(k+1)+': '+(pattern[k]?'note':'rest'))
    }
    update();btn.onclick=()=>{pattern[k]=1-pattern[k];update()}
    const count=document.createElement('small');count.textContent=counts[k]
    cell.append(btn,count);steps.append(cell)
   }
   box.append(steps);beats.append(box)
  }
  block.append(beats);grid.append(block)
 }
 $('addRhythmBar').disabled=rhythmDraft.length>=MAX_RHYTHM_BARS
 $('rhythmDraftHint').textContent=quickCadence()||walking()?'Short cadences use '+(walking()?'two bars':'one bar')+'. Choose full-bar timing to use the entire rhythm.':''
 if(focusKey)grid.querySelector('[data-focus="'+focusKey+'"]')?.focus({preventScroll:true})
}
function setPreset(){
 const r=idx('rhythm')
 if(r===CUSTOM){openRhythmEditor();return}
 closeRhythmEditor();committedPreset=r
 $('division').value=hits().some(x=>x%2)?'4':'2'
 $('sustain').checked=![7,8].includes(r)
 restart(()=>{if(quickCadence()||walking())cursor=0})
}
function addRhythmOptions(menu){
 rhythms.forEach(([label],i)=>{
  const option=new Option(label,i===3?'Straight quarters':label)
  option.hidden=menu.id==='sampleChoice'?i===0:i===3
  menu.add(option)
 })
}
addRhythmOptions($('rhythm'))
$('rhythm').onchange=setPreset
$('resetPulse').onclick=()=>{if(!rhythmDraft)return;rhythmDraft=legacyToBars([0,4,8,12]);renderRhythmDraft()}
$('editPulse').onclick=()=>{if(rhythmDraft)cancelRhythmDraft();else openRhythmEditor()}
function cancelRhythmDraft(){
 $('rhythm').selectedIndex=draftPreset;closeRhythmEditor();render();$('rhythm').focus({preventScroll:true})
}
$('cancelRhythm').onclick=cancelRhythmDraft
$('addRhythmBar').onclick=()=>{
 if(rhythmDraft.length>=MAX_RHYTHM_BARS)return
 rhythmDraft.push(Array.from({length:4},()=>[1,1,1,1]))
 renderRhythmDraft('bar-'+(rhythmDraft.length-1)+'-beat-0')
}
$('applyRhythm').onclick=()=>{
 if(!validRhythmBars(rhythmDraft))return
 customBars=cloneRhythm(rhythmDraft);if(pref())pref().lastCustomRhythm=cloneRhythm(customBars)
 custom=[0,4,8,12];closeRhythmEditor()
 committedPreset=CUSTOM;$('rhythm').selectedIndex=CUSTOM
 $('division').value='4';$('sustain').checked=false;$('carry').selectedIndex=1
 restart(()=>{if(quickCadence()||walking())cursor=0});savePrefs()
 $('rhythm').focus({preventScroll:true})
}
