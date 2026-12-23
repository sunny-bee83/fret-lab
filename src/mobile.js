// Reuse the original controls so saved preferences and shortcuts remain in sync.
const compactScreen=matchMedia('(max-width:760px)')
const sheet=$('setupSheet'), reference=$('reference'),homes=new Map()
const chartTools=document.querySelector('#coach .tools')
function mobileSummary(){
 const label=id=>$(id).selectedOptions[0]?.text||''
 const title=scales?$('modeName').textContent:studying?cueInfo().title:symbol(pos)+' · '+label('playPattern')
 $('configure').firstElementChild.textContent=title
 $('configure').classList.toggle('longTitle',title.length>17)
 reference.textContent=scales?'Choose · '+loopLabel():'Choose key on circle'
 reference.hidden=scales&&lesson===2
 $('learnContext').hidden=!compactScreen.matches||!scales
 $('learnContext').textContent=scales?$('modeChord').textContent:''
 chartTools.hidden=!studying
 const learn=$('learnNotes')
 learn.hidden=!scales||!compactScreen.matches
 if(scales){
 const root=modeRange.length===1||lesson===5
 $('prev').ariaLabel=root?'Previous root':'Previous scale'
 $('next').ariaLabel=root?'Next root':'Next scale'
 if(compactScreen.matches){
 learn.replaceChildren()
 for(const b of $('scaleRows').children){
 const line=document.createElement('p')
 const name=document.createElement('strong')
 name.textContent=b.querySelector('strong').textContent
 line.append(name,Array.from(b.querySelectorAll('.series span'),v=>v.textContent).join(' '))
 learn.append(line)
 }
 if($('formula').textContent)learn.append($('formula').textContent)
 }
 }
}
function revealReference(on){
 reference.setAttribute('aria-expanded',String(on))
 $('referencePanel').classList.toggle('expanded',on)
}
reference.onclick=()=>scales?showLoopOptions():revealReference(reference.getAttribute('aria-expanded')!=='true')
function restoreSettings(){
 for(const [el,slot] of homes)slot.replaceWith(el)
 homes.clear()
 $('traceOption').hidden=true
 revealReference(false)
}
function openSettings(menu=false){
 restoreSettings()
 $('setupTitle').textContent=menu?'Settings':'Choose exercise'
 const items=menu?['visualLabel','views','neckTools','traceOption','audioSettings','help','credit']:
 ['practice',scales?'scaleNav':'progressionLabel','reference','referencePanel',scales?'scaleFields':'unified','study','chordFields',chartTools,'rhythmPanel']
 $('traceOption').hidden=!menu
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
$('traceCheck').checked=!!prefs.trace
function tracePreference(){document.body.classList.toggle('showTrace',$('traceCheck').checked)}
tracePreference()
$('traceCheck').onchange=()=>{prefs.trace=$('traceCheck').checked;tracePreference();save()}
sheet.addEventListener('close',()=>{if(!sheet.open)restoreSettings()})
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()})
window.addEventListener('hashchange',()=>{
 if(sheet.open){restoreSettings();requestAnimationFrame(()=>{if(sheet.open)openSettings()})}
})
function placeExplanation(){
 if(compactScreen.matches){
 if(focused())setFocus(false,false)
 $('systems').after($('insight'))
 }else $('phrase').after($('insight'))
}
compactScreen.addEventListener('change',()=>{
 sheet.close();restoreSettings();placeExplanation();render()
})
placeExplanation()
