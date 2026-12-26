// A display profile belongs to the instrument, independent of exercise and voice.
let staffClef='bass',fixedDo=false
const instrument=()=>$('visual').value
const defaultClef=()=>['bass','bass5'].includes(instrument())?'bass':'treble'
function saveDisplay(){
 prefs.displays??={}
 prefs.displays[instrument()]={views:views.map(pressed),clef:staffClef,fixedDo}
}
function restoreDisplay(legacy){
 const profile=prefs.displays?.[instrument()]
 const prior=profile?.views??(!prefs.displays&&prefs.visual===instrument()?legacy:null)
 views.forEach((b,i)=>b.setAttribute('aria-pressed',prior?.[i]??(i!==3&&i!==4&&(i!==0||!compactScreen.matches))))
 if(notationOnly)views.slice(2,5).forEach((b,i)=>b.setAttribute('aria-pressed',i===2))
 if(!views.slice(2,5).some(pressed))views[2].setAttribute('aria-pressed',true)
 staffClef=['bass','treble'].includes(profile?.clef)?profile.clef:defaultClef()
 fixedDo=!!profile?.fixedDo
 if(fixedDo)views[1].setAttribute("aria-pressed",false)
}
function noteLabel(name){
 if(!fixedDo)return name
 return ['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(name[0])]+name.slice(1)
}
// The bottom lines G2 and E4 are twelve diatonic steps apart. Only
// translate the drawing coordinate. MIDI, string positions and timing stay intact.
function staffNote(n){
 const offset=(staffClef==='treble'?72:0)-(guitar?72:0)
 return {...n,y:n.y+offset}
}
function setScoreClef(frame,notes,context=''){
 const treble=staffClef==='treble'
 const title=(treble?'Treble':'Bass')+' clef'
 const score=frame.querySelector('.score')
 const glyphs=score.querySelectorAll('.clef')
 glyphs[0].toggleAttribute('hidden',treble)
 glyphs[1].toggleAttribute('hidden',!treble)
 const label=frame.querySelector('.clefName')
 label.textContent=title+(notationOnly?' · Concert pitch':'')+context
 const hit=document.createElement('button')
 hit.type='button';hit.className='chooseClef'
 hit.setAttribute('aria-label',title+' · Change clef')
 hit.setAttribute('aria-haspopup','dialog')
 hit.title='Change clef'
 label.onclick=hit.onclick=()=>$('clefDialog').showModal()
 score.append(hit)
 // Reserve room for ledger lines in the opposite clef.
 const ys=notes.map(n=>n.y)
 score.style.marginTop=4+Math.max(0,18-Math.min(18,...ys))+'px'
 score.parentNode.style.paddingBottom=Math.max(0,Math.max(0,...ys)-145)+'px'
}
function chooseClef(next){
 const quick=$('clefDialog').open
 staffClef=next
 if(quick)$('clefDialog').close()
 render();savePrefs()
 if(quick)document.querySelector('#systems .chooseClef')?.focus({preventScroll:true})
}
function syncDisplay(){
 $('clefBlock').hidden=!show(4)
 $('formatBlock').hidden=notationOnly
 $('quickViews').hidden=notationOnly
 $('pitchHint').textContent=notationOnly?'Concert pitch · sounds as written.':'Sounds one octave below the written notes.'
 for(const b of document.querySelectorAll('[data-clef]'))b.setAttribute('aria-pressed',b.dataset.clef===staffClef)
 for(const [j,b] of Array.from($('quickViews').children).entries())b.setAttribute('aria-pressed',show(j+2))
 $('solfege').setAttribute('aria-pressed',fixedDo&&show(1))
 const single=views.slice(2,5).filter(pressed).length===1
 for(const b of [...views.slice(2,5),...$('quickViews').children])b.setAttribute('aria-disabled',single&&pressed(b))
 $('labels').classList.toggle('fixed',fixedDo)
 $('openDisplay').textContent='Display · '+(notationOnly?'Other':guitar?'Guitar':instrument()==='bass5'?'5-string bass':'Bass')
 $('quickDisplay').setAttribute('aria-label','Display · '+(notationOnly?'Other':guitar?'Guitar':instrument()==='bass5'?'5-string bass':'Bass'))
 $('viewBar').classList.toggle('concert',notationOnly)
 $('viewBar').classList.toggle('sheetVisible',show(4))
 document.body.classList.toggle('fixedDo',fixedDo&&show(1))
}
function changeView(i){
 if(i>=2&&i<=4&&pressed(views[i])&&views.slice(2,5).filter(pressed).length===1)return
 if(i===1&&fixedDo){fixedDo=false;views[1].setAttribute('aria-pressed',true)}
 else toggle(views[i])
 render();savePrefs()
}
function activateDisplay(){openSettings(true)}
$('openDisplay').onclick=$('quickDisplay').onclick=activateDisplay
$('visual').onchange=()=>{
 applyView();restoreDisplay();render();savePrefs()
}
for(const [i,b] of views.entries()){
 b.onclick=()=>changeView(i)
 if(i>=2&&i<=4){
  $('formats').append(b)
  const quick=b.cloneNode(true)
  quick.onclick=()=>changeView(i)
  $('quickViews').append(quick)
 }
}
$('labels').prepend(views[1],views[0])
$('solfege').onclick=()=>{
 fixedDo=!fixedDo
 views[1].setAttribute('aria-pressed',!fixedDo)
 render();savePrefs()
}
$('clefShortcuts').innerHTML=$('clefOptions').innerHTML
for(const b of document.querySelectorAll('[data-clef]'))b.onclick=()=>chooseClef(b.dataset.clef)
{const r=document.documentElement,b=$('themeToggle'),pick=$('appearance'),system=matchMedia('(prefers-color-scheme: dark)')
const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'+(d?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>':'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>')+'</svg>'
let choice='system'
try{const t=localStorage.getItem('theme');if(t==='light'||t==='dark')choice=t}catch{}
const apply=()=>{const d=choice==='dark'||choice==='system'&&system.matches
 r.dataset.theme=d?'dark':'light';pick.value=choice;b.innerHTML=icon(d)
 b.title=d?'Switch to light mode':'Switch to dark mode';b.setAttribute('aria-label',b.title)}
const set=v=>{choice=v;try{v==='system'?localStorage.removeItem('theme'):localStorage.setItem('theme',v)}catch{}
 r.classList.add('theming');apply();setTimeout(()=>r.classList.remove('theming'),250)}
b.onclick=()=>set(r.dataset.theme==='dark'?'light':'dark')
pick.onchange=()=>set(pick.value)
system.addEventListener?.('change',apply)
apply()}
