// A shared audio clock keeps subdivisions and their visual cues together.
let beatAt=0,frameId=0,previewFrame=0,previewing=false
const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)')
function onAudioTime(time,fn){
 const owner=ctx
 function wait(){
 if(!running||owner!==ctx)return
 if(ctx.currentTime+.005>=time)fn()
 else frameId=requestAnimationFrame(wait)
 }
 wait()
}
function meterBeat(){
 if(countdown)return 4-countdown
 if(scales&&beat<0&&leadBeat)return leadBeat-1
 return beat
}
function cueInfo(){
 if(scales){
 const title=rootFor(idx('mode')).label+' '+modes[idx('mode')]
 if(lesson===2)return {title,next:''}
 if(!idx('cycle')||idx('cycle')===1&&(modeRange.length===1||lesson===5))return {title,next:'↻ Repeat'}
 const {mode,key}=nextMode(1,true)
 const root=lesson===0?relative(key,mode).label:scaleKeys[key]
 const list=modeRange.length?modeRange:modeList(),position=list.indexOf(idx('mode'))
 return {title:focused()?title:(lesson>2?'Scale ':'Mode ')+(1+position)+' / '+list.length,next:'→ '+root+' '+modes[mode]}
 }
 const quick=quickCadence(),walk=walking()
 const stay=!walk&&!quick&&(bar+1<+$('bars').value||
  (studying?$('figure').value==='Cycle inversions':ex()===12)&&shape<2)
 const ready=quick||walk?quick||beat%2===1:beat===3
 if(studying){
 const index=stay?cursor:chartNext()
 return {title:chart[cursor].symbol,next:chart[index].symbol,index,ready}
 }
 const q=four()&&!stay?triads[(triadIndex+1)%4]:qual()
 const index=stay||four()&&(!arc.length||triadIndex!==3)?pos:circleNext()
 return {title:symbol(pos),next:symbol(index,q),index,q,ready}
}
function noteAhead(step){
 const count=$('notes').children.length
 if(!count||!$('notes').firstElementChild.hasAttribute('data-note'))return -1
 if(beat<0)return 0
 if(rhythmic()){
 const list=hits(),k=list.findIndex(t=>t>pulse)
 if(k>=0)return rhythmPlan(phraseNotes())[k].i
 if(walking())return bar?0:4
 if(quickCadence())return Math.floor(list[0]/4)
 if(scales)return (bar+1)*list.length<count?(bar+1)*list.length:-1
 if(idx('carry')&&(bar+1<+$('bars').value))return (carryOffset+list.length)%count
 return -1
 }
 if(step+1<count)return step+1
 return walking()||quickCadence()?0:-1
}
function drawGuidance(step){
 const live=running
 document.body.classList.toggle('performing',live)
 const b=meterBeat(),cue=cueInfo(),prepare=live&&!countdown&&beat>=0&&cue.ready
 const meter=$('meter')
 meter.classList.toggle('prepare',!!prepare)
 $('cueNow').textContent=countdown?'Count in':cue.title
 $('cueNext').textContent=scales?(stage==='intro'?'Chord':stage==='turn'?'Your turn':$('echo').checked?'Listen':cue.next||'Scale'):
  (cue.next===cue.title?'↻ ':'→ ')+cue.next
 if(once&&lastItem()&&!countdown)$('cueNext').textContent='End'
 if(compactScreen.matches){
  const next=$('cueNext')
  if(countdown)next.textContent='Count in · '+countdown
  else if(next.textContent.startsWith('→ '))next.textContent='Next  '+next.textContent.slice(2)
  else if(next.textContent==='Scale')next.textContent=$('drill').selectedOptions[0].text
  if(studying)$('configure').firstElementChild.textContent=cue.title
 }
 for(const [i,dot] of [...$('beats').children].entries()){
 dot.classList.toggle('now',live&&b===i)
 dot.classList.toggle('past',live&&i<b)
 }
 const ahead=live&&!countdown?noteAhead(step):-1
 for(const [i,tile] of [...$('notes').children].entries()){
 tile.classList.toggle('ahead',i===ahead&&i!==step)
 tile.classList.toggle('played',live&&!rhythmic()&&step>i)
 }
 for(const el of document.querySelectorAll('.coming'))el.classList.remove('coming')
 const key=[cursor,pos,cue.index,b].join('/')
 const prior=$('cuePath')
 if(!prepare||scales||motionPref.matches||focused()||prior?.dataset.key!==key)prior?.remove()
 if(!prepare||scales||once&&lastItem())return
 if(studying)$('changes').children[cue.index]?.classList.add('coming')
 const selector=studying?'[data-order~="'+cue.index+'"]':'[data-i="'+cue.index+'"][data-q="'+(four()?0:cue.q)+'"]'
 const next=$('circle').querySelector(selector)
 const currentCell=$('circle').querySelector('[aria-pressed="true"]')
 if(!next||!currentCell||currentCell===next)return
 next.classList.add('coming')
 if(motionPref.matches||focused()||$('cuePath'))return
 const svg=$('circle')
 const point=g=>{
 const a=+g.dataset.i*Math.PI/6,r=[198,151,108][+g.dataset.row]-3
 return [Math.sin(a)*r,-Math.cos(a)*r]
 }
 const [x,y]=point(currentCell),[u,v]=point(next)
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.id='cuePath';path.setAttribute('pathLength',1)
 const delta=Math.atan2(x*v-y*u,x*u+y*v)
 const theta=Math.atan2(y,x)+delta/2
 const radius=Math.min(197,(Math.hypot(x,y)+Math.hypot(u,v))/2)
 const m=radius*Math.cos(theta),n=radius*Math.sin(theta)
 path.setAttribute('d','M'+x+' '+y+' Q'+m+' '+n+' '+u+' '+v)
 path.style.animationDuration=(60/tempo())+'s'
 path.style.animationDelay=-Math.max(0,ctx.currentTime-beatAt)+'s'
 path.dataset.key=key
 svg.append(path)
}
function stopPreview(){
 cancelAnimationFrame(previewFrame)
 if(previewing)silence()
 previewing=false
 $('listenBar').textContent='Replay'
 $('sampleGrid').querySelectorAll('.current').forEach(b=>b.classList.remove('current'))
}
function listenBar(){
 stopPreview();audio();previewing=true
 const r=idx('sampleChoice'),sec=60/tempo(),start=ctx.currentTime+.035
 const list=r===CUSTOM?custom:rhythms[r][1]
 const grid=$('sampleGrid'),unit=list.some(t=>t%2)?1:2
 const time=t=>(t+(r===5&&t%4===2?2/3:0))*sec/4
 grid.replaceChildren()
 grid.style.setProperty('--units',16/unit)
 for(let t=0;t<16;t+=unit){
 const el=document.createElement('span')
 el.textContent=t%4?['','e','&','a'][t%4]:1+t/4
 el.classList.toggle('attack',list.includes(t))
 grid.append(el)
 }
 for(let i=0;i<4;i++)tone(i?84:91,'manual',.065,'click',start+i*sec,.45)
 const pitch=guitar?48:36
 list.forEach((t,i)=>{
 const hold=r===CUSTOM?$('sustain').checked:![7,8].includes(r)
 const end=hold?(list[i+1]??16):Math.min(t+(r===CUSTOM?stepSize():unit),16)
 tone(pitch,'manual',.96*(time(end)-time(t)),'bass',start+time(t),r===9&&t%4?.6:1)
 })
 $('listenBar').textContent='Stop'
 function draw(){
 if(!previewing)return
 const elapsed=ctx.currentTime-start
 if(elapsed>=4*sec){stopPreview();return}
 for(let i=0;i<grid.children.length;i++)grid.children[i].classList.toggle('current',elapsed>=time(i*unit)&&elapsed<time((i+1)*unit))
 previewFrame=requestAnimationFrame(draw)
 }
 draw()
}
rhythms.forEach(([label],i)=>$('sampleChoice').add(new Option(i?label:'As written · straight pulse')))
$('listenRhythm').onclick=()=>{
 pause();$('sampleChoice').selectedIndex=idx('rhythm')
 $('sampleTempo').textContent='One bar · '+tempo()+' BPM'
 $('audition').showModal();listenBar()
}
$('listenBar').onclick=()=>previewing?stopPreview():listenBar()
$('sampleChoice').onchange=listenBar
$('applySample').onclick=()=>{
 const r=idx('sampleChoice')
 $('audition').close();stopPreview()
 if(idx('rhythm')!==r){$('rhythm').selectedIndex=r;setPreset();savePrefs()}
}
$('audition').onclose=stopPreview
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()})
