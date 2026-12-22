// Move the original controls so edits, saved preferences and keyboard shortcuts stay in sync.
const compactScreen=matchMedia('(max-width:760px)')
const sheet=$('setupSheet'), reference=$('reference')
const homes=new Map()
function mobileSummary(){
 const label=id=>$(id).selectedOptions[0]?.text||''
 const parts=scales?[label('scaleKey'),lesson===2?label('mode'):lesson?'Parallel modes':'Relative modes',label('drill')]:
 [studying?label('progression'):label('quality'),quickCadence()?label('timing'):walking()?label('walkStyle'):label('playPattern')]
 $('configure').firstElementChild.textContent=parts.filter(Boolean).join(' · ')
 reference.textContent=scales?'Modes':'Circle'
 reference.hidden=scales&&lesson===2
}
function revealReference(on){
 reference.setAttribute('aria-expanded',String(on))
 $('referencePanel').classList.toggle('expanded',on)
}
reference.onclick=()=>revealReference(reference.getAttribute('aria-expanded')!=='true')
$('circleSelect').addEventListener('click',()=>revealReference(true),true)
for(const id of ['circleLink','scaleLink'])$(id).addEventListener('click',()=>revealReference(false))
$('configure').onclick=()=>{
 const items=[scales?'scaleNav':'progressionLabel',scales?'scaleFields':'unified','study','chordFields','rhythmPanel','visualLabel','audioSettings']
 if(!scales)items.splice(4,0,document.querySelector('#coach .tools'))
 for(const id of items){
  const el=typeof id==='string'?$(id):id
  const slot=document.createComment('settings')
  el.before(slot);homes.set(el,slot)
  $('setupItems').append(el)
 }
 sheet.showModal();sheet.scrollTop=0
}
function restoreSettings(){
 for(const [el,slot] of homes)slot.replaceWith(el)
 homes.clear()
}
sheet.addEventListener('close',restoreSettings)
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()})
compactScreen.addEventListener('change',()=>{sheet.close();restoreSettings();revealReference(false)})
function placeExplanation(){
 if(compactScreen.matches)$('systems').after($('insight'))
 else $('phrase').after($('insight'))
}
compactScreen.addEventListener('change',placeExplanation)
placeExplanation()
