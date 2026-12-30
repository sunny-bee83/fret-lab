// A shared audio clock keeps subdivisions and their visual cues together.
let beatAt=0,frameId=0,previewFrame=0,previewing=false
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
 return {title,next:'→ '+root+' '+modes[mode]}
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
function chartCueVisible(){
 return studying&&!$('coach').hidden&&$('changes').getClientRects().length>0
}
function progressionTitle(){
 return $('song').selectedOptions[0]?.text||'Chord progression'
}
function applyChartCue(cue,ending,chartVisible){
 const next=chartVisible&&!countdown&&!ending&&cue.index!==cursor?cue.index:-1
 for(const [i,button] of [...$('changes').children].entries()){
  const upcoming=i===next
  button.classList.toggle('nextChord',upcoming)
  if(studying&&chart[i]){
   const label=chart[i].symbol+' · Step '+(i+1)+(i===cursor?' · Current chord':upcoming?' · Next chord':'')
   button.setAttribute('aria-label',label)
  }
 }
}
function drawGuidance(step){
 const live=running
 document.body.classList.toggle('performing',live)
 const b=meterBeat(),cue=cueInfo(),chartVisible=chartCueVisible()
 const ending=once&&lastItem()&&!countdown
 $('meter').classList.toggle('chartCue',chartVisible)
 applyChartCue(cue,ending,chartVisible)
 if(chartVisible){
  $('cueNow').textContent=''
  $('cueNext').textContent=countdown?'Count in · '+countdown:ending?'End':cue.index===cursor?'Repeat':''
  if(countdown)$('status').textContent=''
 }else{
  $('cueNow').textContent=countdown?'Count in':cue.title
  $('cueNext').textContent=scales?(stage==='intro'?'Chord':stage==='turn'?'Your turn':$('echo').checked?'Listen':cue.next||'Scale'):
   (cue.next===cue.title?'↻ ':'→ ')+cue.next
  if(ending)$('cueNext').textContent='End'
  if(compactScreen.matches){
   const next=$('cueNext')
   if(countdown)next.textContent='Count in · '+countdown
   else if(next.textContent.startsWith('→ '))next.textContent='Next  '+next.textContent.slice(2)
   else if(next.textContent==='Scale')next.textContent=$('drill').selectedOptions[0].text
  }
 }
 if(compactScreen.matches&&studying)$('configure').firstElementChild.textContent=chartVisible?progressionTitle():cue.title
 for(const [i,dot] of [...$('beats').children].entries()){
  dot.classList.toggle('now',live&&b===i)
 }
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
 const bars=r===TRIPLETS?tripletBars:r===CUSTOM?(rhythmDraft||(validRhythmBars(customBars)?customBars:null)):null
 if(bars){
  const grid=$('sampleGrid');grid.replaceChildren()
  const slots=bars.flatMap((_,b)=>mixedSlots(b,bars).map(s=>({...s,bar:b,at:b*4+s.t/4,endAt:b*4+s.end/12})))
  let currentBar=-1
  const drawBar=b=>{
   currentBar=b;grid.replaceChildren()
   const items=slots.filter(s=>s.bar===b)
   grid.style.gridTemplateColumns=items.map(s=>'minmax(0,'+(s.end-s.ticks)+'fr)').join(' ')
   for(const s of items){const el=document.createElement('span');el.textContent=s.sub===0?s.beat+1:'·';el.classList.toggle('attack',s.on);grid.append(el)}
  }
  // Schedule only this private rhythm preview on the existing manual voice.
  for(let i=0;i<bars.length*4;i++)tone(i%4?84:91,'manual',.065,'click',start+i*sec,.45)
  for(const s of slots)if(s.on)tone(guitar?48:36,'manual',.96*(s.endAt-s.at)*sec,'bass',start+s.at*sec)
  $('listenBar').textContent='Stop'
  function drawMixed(){
   if(!previewing)return
   const elapsed=(ctx.currentTime-start)/sec
   if(elapsed>=bars.length*4){stopPreview();return}
   const b=Math.max(0,Math.floor(elapsed/4))
   if(b!==currentBar)drawBar(b)
   $('sampleTempo').textContent='Bar '+(b+1)+' of '+bars.length+' · '+tempo()+' BPM'
   slots.filter(s=>s.bar===b).forEach((s,i)=>grid.children[i].classList.toggle('current',elapsed>=s.at&&elapsed<s.endAt))
   previewFrame=requestAnimationFrame(drawMixed)
  }
  drawMixed();return
 }
 const list=r===CUSTOM?custom:rhythms[r][1]
 const grid=$('sampleGrid'),unit=list.some(t=>t%2)?1:2
 const time=t=>(t+(r===5&&t%4===2?2/3:0))*sec/4
 grid.replaceChildren();grid.style.gridTemplateColumns=''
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
addRhythmOptions($('sampleChoice'))
$('listenRhythm').onclick=()=>{
 pause()
 const r=rhythmIndex()
 $('sampleChoice').selectedIndex=rhythmDraft?CUSTOM:r===0?($('rhythm').options[1].hidden?1:3):r
 $('sampleChoice').disabled=!!rhythmDraft;$('applySample').textContent=rhythmDraft?'Done':'Use rhythm'
 $('sampleTempo').textContent='One bar · '+tempo()+' BPM'
 $('audition').showModal();listenBar()
}
$('listenBar').onclick=()=>previewing?stopPreview():listenBar()
$('sampleChoice').onchange=listenBar
$('applySample').onclick=()=>{
 const r=idx('sampleChoice')
 $('audition').close();stopPreview()
 if(!rhythmDraft&&rhythmIndex()!==r){$('rhythm').selectedIndex=r;setPreset();savePrefs()}
}
$('audition').onclose=stopPreview
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()})
