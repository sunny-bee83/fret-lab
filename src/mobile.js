// Reuse the original controls so saved preferences and shortcuts remain in sync.
const compactScreen=matchMedia('(max-width:760px)')
const sheet=$('setupSheet'), reference=$('reference'),homes=new Map()
const chartTools=document.querySelector('#coach .tools')
function mobileSummary(){
 if(!scales){$('prev').ariaLabel='Previous chord';$('next').ariaLabel='Next chord'}
 $('prev').title=$('prev').ariaLabel;$('next').title=$('next').ariaLabel

 const label=id=>$(id).selectedOptions[0]?.text||''
 const title=scales?$('modeName').textContent:studying?(chartCueVisible()?progressionTitle():cueInfo().title):symbol(pos)+' · '+label('playPattern')
 $('configure').firstElementChild.textContent=title
 $('configure').classList.toggle('longTitle',title.length>17)
 reference.textContent=scales?'Choose mode':'Circle of fifths'
 reference.hidden=scales&&lesson===2
 $('learnContext').hidden=!compactScreen.matches||!scales
 $('learnContext').textContent=scales?$('modeChord').textContent:''
 chartTools.hidden=!studying
 const learn=$('learnNotes')
 learn.hidden=!scales||!compactScreen.matches
 if(scales){
 const root=modeRange.length===1||lesson===5
 $('prev').ariaLabel=root?'Previous root':'Previous scale'
 $('next').ariaLabel=root?'Next root':'Next scale';$('prev').title=$('prev').ariaLabel;$('next').title=$('next').ariaLabel
 if(compactScreen.matches){
 learn.replaceChildren()
 if($('formula').textContent)learn.append($('formula').textContent)
 }
 }
}
function revealReference(on){
 reference.setAttribute('aria-expanded',String(on))
 $('referencePanel').classList.toggle('expanded',on)
}
reference.onclick=()=>revealReference(reference.getAttribute('aria-expanded')!=='true')
function restoreSettings(){
 for(const [el,slot] of homes)slot.replaceWith(el)
 homes.clear()
 revealReference(false)
}
function openSettings(menu=false){
 restoreSettings()
 $('setupTitle').textContent=menu?'Settings':'Exercise'
 sheet.classList.toggle('globalSettings',menu)
 const items=menu?['globalSound','displayBody','neckTools','globalExtras']:
 [scales?'scaleNav':'progressionLabel','reference','referencePanel','exerciseControls',chartTools,'shareExercise']
 if(menu&&!document.getElementById('analyticsSettings').hidden)items.push('analyticsSettings')
 for(const id of items){
  const el=typeof id==='string'?$(id):id
  const slot=document.createComment('settings')
  el.before(slot);homes.set(el,slot)
  $('setupItems').append(el)
 }
 if(!menu&&scales)revealReference(false)
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
$('mobileMenu').onclick=()=>openSettings(true)
$('configure').onclick=()=>openSettings()
sheet.addEventListener('close',()=>{if(!sheet.open){restoreSettings();if(rhythmDraft)cancelRhythmDraft()}})
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()})
window.addEventListener('hashchange',()=>{
 if(sheet.open){restoreSettings();requestAnimationFrame(()=>{if(sheet.open)openSettings()})}
})
function placeExplanation(){
 if(compactScreen.matches){
 if(focused())setFocus(false,false)
 $('insight').hidden=true
 }else $('insight').hidden=true
}
compactScreen.addEventListener('change',()=>{
 sheet.close();restoreSettings();placeExplanation();render()
})
placeExplanation()
