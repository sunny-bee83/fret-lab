// Keep the order of taps even when the player previews the scale-degree order.
let modeClicks=[],naturalOrder=false,draft=null
function orderedModes(ids,natural){
 return natural?[...ids].sort((a,b)=>a-b):[...ids]
}
function validModes(ids){
 return Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<7)
}
function restoreModes(p,entering=false){
 modeRange=[];modeClicks=[];naturalOrder=false
 if(lesson===2)return
 const saved=p.modeLoops?.[lesson]??(p.modeLoop?.lesson===lesson?p.modeLoop:null)
 if(validModes(saved?.items)){
 modeClicks=saved.items.slice()
 naturalOrder=!!saved.natural
 modeRange=orderedModes(modeClicks,naturalOrder)
 }
 if(!entering&&!idx('cycle')&&!modeRange.length)modeRange=modeClicks=[idx('mode')]
 if(modeRange.length){
 $('cycle').selectedIndex=1
 if(entering||!modeRange.includes(idx('mode')))$('mode').selectedIndex=modeRange[0]
 }
}
function draftOrder(){return orderedModes(draft.items,draft.natural)}
function paintPick(button,place){
 const badge=button.querySelector('.pickNumber')
 badge.hidden=!place
 badge.textContent=place||''
 button.classList.toggle('numbered',!!place)
}
function paintRows(){
 if(!scales||lesson===2)return
 const editing=draft?.inline
 const ids=editing?draftOrder():modeRange
 $('scaleRows').classList.toggle('editingModes',!!editing)
 $('editModes').textContent=editing?'Cancel':modeRange.length?'Edit loop':'Pick modes'
 $('editModes').setAttribute('aria-expanded',String(!!editing))
 $('editTitle').textContent=editing?'Tap modes in any order':modeRange.length?'Loop · '+modeRange.length+' of 7':'Seven modes'
 for(const b of $('scaleRows').children){
 const i=+b.dataset.mode,n=ids.indexOf(i)+1
 paintPick(b,n)
 b.classList.toggle('inLoop',!!n)
 b.classList.toggle('mutedStep',!editing&&!!ids.length&&!n)
 b.setAttribute('aria-pressed',editing?!!n:i===idx('mode'))
 b.setAttribute('aria-label',itemLabel(i)+(n?', loop position '+n:'')+(editing?'':', '+rootFor(i).label+qualityName[i]))
 }
}
function updateDraft(){
 if(!draft)return
 const ids=draftOrder()
 if(draft.inline)paintRows()
 else for(const b of $('pickList').children){
 const n=ids.indexOf(+b.dataset.pick)+1
 paintPick(b,n)
 b.setAttribute('aria-pressed',!!n)
 b.setAttribute('aria-label',itemLabel(+b.dataset.pick)+(n?', loop position '+n:''))
 }
 $('naturalOrder').checked=draft.natural
 const preview=$('modePreview')
 preview.replaceChildren()
 ids.forEach((m,i)=>{
 const label=document.createElement('span')
 label.textContent=itemLabel(m)
 preview.append(label,i===ids.length-1?' ↻':' → ')
 })
 if(!ids.length)preview.textContent='Choose at least one mode.'
 if(!draft.inline)$('keyShift').hidden=!!ids.length||once||!!modeRange.length
 $('applyModes').disabled=!ids.length
}
function toggleMode(i){
 const at=draft.items.indexOf(i)
 if(at===-1)draft.items.push(i)
 else draft.items.splice(at,1)
 updateDraft()
}
function endDraft(){
 draft=null
 $('modeTools').hidden=$('modeResult').hidden=true
}
function openDraft(inline){
 draft={inline,items:modeClicks.slice(),natural:naturalOrder}
 const target=inline?$('scaleRows'):$('pickList')
 target.before($('modeTools'))
 target.after($('modeResult'))
 $('modeTools').hidden=$('modeResult').hidden=false
 updateDraft()
}
$('editModes').onclick=()=>{
 if(draft?.inline){endDraft();paintRows()}
 else openDraft(true)
}
$('selectModes').onclick=()=>{draft.items=modeList().slice();updateDraft()}
$('clearModes').onclick=()=>{draft.items=[];updateDraft()}
$('naturalOrder').onchange=()=>{draft.natural=$('naturalOrder').checked;updateDraft()}
$('applyModes').onclick=()=>{
 if(!draft?.items.length)return
 const {items,inline,natural}=draft
 const ordered=draftOrder()
 endDraft()
 chooseLoop('part',ordered,items,natural)
 if(inline)$('editModes').focus({preventScroll:true})
}
$('loops').addEventListener('close',()=>{if(draft&&!draft.inline)endDraft()})
