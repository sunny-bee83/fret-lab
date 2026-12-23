// Present one pattern per musical idea while preserving the old identifiers in saved lines.
const triadKeys=['Triad','Triad down','Up and down','Root position','First inversion','Second inversion','Cycle inversions']
const inversionKeys=['Triad','First inversion','Second inversion','Cycle inversions']
const seventhKeys=['Sevenths','Seventh down']
const basePattern=k=>triadKeys.includes(k)?'Triad':seventhKeys.includes(k)?'Sevenths':k
const arrows=['Ascending','Descending','Up and down']
const paths=['M12 21V3M5 10l7-7 7 7','M12 3v18M5 14l7 7 7-7','M12 2v20M6 8l6-6 6 6M6 16l6 6 6-6']
function svgPath(d){
 return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
}
function glyph(b,d,name){
 b.innerHTML=svgPath(d);b.title=name;b.setAttribute('aria-label',name)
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
 glyph($('directionGroup').querySelectorAll('button')[i],paths[i],name)
 const b=groupButton('chordArrows',()=>{
 const k=patternValue()
 if(seventhKeys.includes(k))choosePattern(seventhKeys[i])
 else selectTriad(Math.max(0,inversionKeys.indexOf(k)),i)
 })
 glyph(b,paths[i],name)
})
;['Root','1st','2nd','All'].forEach((name,i)=>{
 const b=groupButton('inversions',()=>selectTriad(i,triadDirection(patternValue())))
 b.textContent=name
 b.title=['Root position','First inversion','Second inversion','Cycle all inversions'][i]
 b.setAttribute('aria-label',b.title)
})
function syncPatternUI(){
 const k=patternValue(),base=basePattern(k),tri=base==='Triad'
 const enabled=!scales&&!quickCadence()&&!walking()&&(tri||base==='Sevenths')
 $('patternTools').hidden=!enabled
 const direction=tri?triadDirection(k):seventhKeys.indexOf(k)
 const inv=Math.max(0,inversionKeys.indexOf(k))
 $('inversions').hidden=!tri
 Array.from($('inversions').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===inv))
 Array.from($('chordArrows').children).forEach((b,i)=>{
 b.hidden=!tri&&i===2
 b.setAttribute('aria-pressed',i===direction)
 })
 if(!scales&&!studying&&enabled){
 $('configure').firstElementChild.textContent=symbol(pos)+' · '+(tri?'Triad':'7th')+(inv?' '+['','1st','2nd','all'][inv]:'')+' '+['↑','↓','↕'][direction]
 }

 $('editPulse').title=$('pulseEditor').hidden?'Edit rhythm':'Close rhythm editor'
 $('editPulse').setAttribute('aria-label',$('editPulse').title)
}
glyph($('editPulse'),'M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3','Edit rhythm')
glyph($('resetPulse'),icons.reset,'Reset rhythm')
glyph($('listenRhythm'),'M6 4l13 8-13 8z','Preview rhythm')
$('insight').querySelector('summary').innerHTML=svgPath('M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14')+' Learn'
$('demoLabel').closest('label').before($('demo'))
$('demo').title='Play or mute the demonstration'
$('audioSettings').title='Sound and demo'
$('visualLabel').firstChild.textContent='View'
$('order').parentNode.hidden=true
// An adaptive player keeps controls in place on desktop as well.
$('play').title='Play or pause'
