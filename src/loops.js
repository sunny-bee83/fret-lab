// The transport owns repetition. Existing chord and circle lists stay in musical order.
let once=false,passRoot=null,firstPick=null,passStart=null
const modeList=()=>lesson===0?[0,1,2,3,4,5,6]:families[lesson]||bright
const shortChart=()=>studying&&(quickCadence()||walking())
const singleScale=()=>scales&&lesson===2
const selection=()=>scales?modeRange:studying?range:arc
function clearSelection(){
 if(scales){modeRange=[];modeClicks=[];naturalOrder=false}
 else if(studying)clearRange()
 else{arc=[];picking=false;anchor=null}
}
function resetPass(){passRoot=passStart=null}
function beginPass(){
 if(!once||passStart!==null)return
 passStart=scales?idx('mode'):studying?cursor:pos
 passRoot=pos
}
function lastItem(){
 if(scales)return singleScale()||idx('mode')===(modeRange.length?modeRange:modeList()).at(-1)
 if(studying)return cursor===(range.length?range.at(-1):chart.length-1)
 return four()?triadIndex===3:circleNext()===passRoot
}
function atPassEnd(){
 if(!once||beat<0||remaining||countdown||!lastItem())return false
 if(scales){
 if(stage==='intro'||stage==='demo'&&$('echo').checked)return false
 return beat===3&&bar+1>=(rhythmic()&&typeof scaleRhythmBars==='function'?scaleRhythmBars(run()):Math.ceil(run().length/(rhythmic()?hits().length:4)))
 }
 if(beat!==3)return false
 if(shortChart())return true
 return bar+1>=(typeof practiceBars==='function'?practiceBars():+$('bars').value)&&(!(studying?$('figure').value==='Cycle inversions':ex()===12)||shape===2)
}
function finishPass(){
 pause()
 if(scales)$('mode').selectedIndex=passStart
 else if(studying)cursor=passStart
 else{pos=passRoot;triadIndex=0}
 resetPass();beat=-1;bar=shape=leadBeat=carryOffset=0;stage='demo';render()
 $('transportStatus').textContent='Finished'
}
function itemLabel(i){
 return scales?rootFor(i).label+' '+modes[i]:studying?chart[i].symbol:symbol(i)
}
function loopLabel(){
 const a=selection()
 if(once)return 'Play once'
 if(singleScale())return ['Loop scale','↑ 5th','↓ 5th'][idx('cycle')]
 if(a.length){
 if(scales)return a.length===1?'Repeat':'Custom loop'
 if(studying)return a.length===1?'Repeat':'Custom loop'
 const label=itemLabel
 return a.length===1?'Repeat':'Custom loop'
 }
 if(scales&&idx('cycle')>=2)return idx('cycle')===2?'↑ 5th':'↓ 5th'
 if(scales&&lesson>2)return 'Loop all'
 return 'Loop all'
}
function loopShiftIndex(scales,single,once,cycle){
 return !scales?0:once?3:Math.max(0,cycle-(single?0:1))
}
function syncLoop(){
 const a=selection()
 $('loopButton').classList.toggle('once',once)
 $('loopLabel').textContent=loopLabel()
 const repeatOne=!once&&(singleScale()?idx('cycle')===0:a.length===1&&(!scales||idx('cycle')===1))
 $('loopButton').classList.toggle('repeatOne',repeatOne)
 $('loopButton').setAttribute('aria-label','Loop settings · '+(repeatOne?(singleScale()?'Repeat current scale':'Repeat '+itemLabel(a[0])):loopLabel()))
 $('loopButton').classList.toggle('part',!!a.length)
 if(scales&&lesson!==2){
 paintRows()
 if(draft?.inline)updateDraft()
 $('loopButton').title='Loop settings (L) · '+(a.length?a.map(itemLabel).join(' → '):loopLabel())
 return
 }
 $('loopButton').title='Loop settings (L) · '+loopLabel()

 for(const b of document.querySelectorAll(scales?'#scaleRows [data-mode]':'#changes button')){
 const i=scales?+b.dataset.mode:Array.prototype.indexOf.call(b.parentNode.children,b)
 b.classList.toggle('inLoop',!!a.length&&a.includes(i))
 b.classList.toggle('mutedStep',!!a.length&&!a.includes(i))
 }
}
function chooseLoop(action,items=[],clicks=items,natural=false){
 endDraft()
 const was=running
 pause();resetPass();clearSelection()
 once=action==='once'
 if(scales){
 modeRange=items;modeClicks=clicks.slice();naturalOrder=natural
 const shift=idx('shift')===3?0:idx('shift'),base=singleScale()?0:1
 $('cycle').selectedIndex=action==='once'?base:base+shift
 if(items.length){
 if(idx('mode')!==items[0])previous=idx('mode')
 $('mode').selectedIndex=items[0]
 }
 }else if(studying){
 range=items
 if(items.length)cursor=items[0]
 }else{
 arc=items
 if(items.length)pos=items[0]
 triadIndex=0
 }
 beat=-1;bar=leadBeat=shape=carryOffset=0;stage='demo'
 $('loops').close();render();savePrefs()
 if(was)start()
}
function showLoopOptions(){
 if(phrasing){phraseOnce=!phraseOnce;render();return}
 firstPick=null
 const single=singleScale(),short=shortChart(),allow=!single&&!short
 const ids=scales?modeList():studying?chart.map((_,i)=>i):Array.from({length:12},(_,i)=>(pos+i*dir()+12)%12)
 const current=scales?idx('mode'):studying?cursor:pos
 $('loopAll').textContent='Loop all'
 $('loopOne').hidden=!allow
 $('loopOne').textContent='Repeat current'
 $('loopOne').setAttribute('aria-label','Repeat '+itemLabel(current))
 $('loopOne').onclick=()=>{$('shift').selectedIndex=0;chooseLoop('part',[current])}
 $('loopOnce').setAttribute('aria-pressed',once)
 $('loopAll').setAttribute('aria-pressed',!once&&!selection().length&&(!scales||idx('cycle')===(single?0:1)))
 $('loopOne').setAttribute('aria-pressed',!once&&selection().length===1&&selection()[0]===current&&(!scales||idx('cycle')===1))
 $('pickArea').hidden=!allow
 $('shortNote').hidden=!short
 const keysOnly=!scales&&!studying
 $('keyPicker').hidden=!keysOnly
 $('circleSelect').hidden=!keysOnly
 $('pickList').hidden=keysOnly
 if(keysOnly)buildKeyWheel()
 $('keyShift').hidden=!scales
 $('shift').selectedIndex=loopShiftIndex(scales,single,once,idx('cycle'))
 $('pickHelp').textContent=scales?'Tap in playback order. One choice repeats.':studying?'Choose the first and last step.':'Tap keys in order or drag between two keys.'
 const grid=$('pickList')
 grid.replaceChildren()
 grid.classList.toggle('modePick',scales)
 $('loops').classList.toggle('modeDialog',scales&&allow)
 if(allow&&scales){
 const prior=draft?.inline?draft:null
 for(const i of ids){
 const button=document.createElement('button')
 button.dataset.pick=i
 const alias=i===0?' · Major':i===5?' · Minor':''
 button.innerHTML='<span class="pickNumber" hidden aria-hidden="true"></span><span>'+itemLabel(i)+alias+'</span><small>'+rootFor(i).label+qualityName[i]+'</small>'
 button.onclick=()=>toggleMode(i)
 grid.append(button)
 }
 openDraft(false)
 if(prior){draft.items=prior.items;draft.natural=prior.natural;updateDraft();paintRows()}
 }else if(allow&&studying)for(const i of ids){
 const button=document.createElement('button')
 button.textContent=(studying?(i+1)+' · ':'')+itemLabel(i)
 button.setAttribute('aria-pressed',selection().includes(i))
 button.onclick=()=>{
 if(firstPick===null){
 firstPick=i
 for(const n of grid.children)n.setAttribute('aria-pressed',n===button)
 $('pickHelp').textContent='From '+itemLabel(i)+' · choose the end.'
 }else{
 const a=ids.indexOf(firstPick),b=ids.indexOf(i)
 chooseLoop('part',studying?ids.slice(Math.min(a,b),Math.max(a,b)+1):arcRange(firstPick,i,dir()))
 }
 }
 grid.append(button)
 }
 $('loopTitle').textContent='Loop'
 $('naturalOrder').parentNode.hidden=lesson>1
 if(scales){
 $('modeTools').after($('pickList'))
 $('pickList').after($('keyShift'))
 }else $('loops').append($('keyShift'))
 $('loops').showModal();$('loops').scrollTop=0
}
$('loopButton').onclick=showLoopOptions
$('loopAll').onclick=()=>chooseLoop('all')
$('loopOnce').onclick=()=>chooseLoop('once',studying?range.slice():selection().slice())
$('circleSelect').onclick=()=>{
 $('loops').close()
 if(focused())setFocus(false)
 if(compactScreen.matches){openSettings();revealReference(true)}
 $('arcPick').click()
 $('circle').scrollIntoView({block:'center'})
}
$('shift').onchange=()=>{if(scales&&!draft?.items.length)$('selectModes').click();else if(draft)updateDraft()}
document.querySelectorAll('#directionGroup button').forEach((button,i)=>button.onclick=()=>{
 $('order').selectedIndex=i
 $('order').dispatchEvent(new Event('change',{bubbles:true}))
})

function buildKeyWheel(){
 const chosen=arc.slice(),wheel=$('keyWheel')
 $('loopOnce').onclick=()=>{if(!studying&&!scales)chooseLoop('once',chosen.slice());else chooseLoop('once',selection().slice())}
 let origin=null,dragged=false
 wheel.onpointerdown=e=>{
 const b=e.target.closest('button')
 origin=b?Array.from(wheel.children).indexOf(b):null;dragged=false
 }
 wheel.onpointercancel=()=>{origin=null;dragged=false}
 wheel.onpointerup=e=>{
 if(origin===null)return
 const end=Array.from(wheel.children).indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'))
 if(end>=0&&origin!==end){
 dragged=true
 chosen.splice(0,chosen.length,...arcRange(origin,end,dir()))
 refresh()
 }
 origin=null
 }
 wheel.replaceChildren()
 function refresh(){
  for(const [i,b] of [...wheel.children].entries()){
   const place=chosen.indexOf(i)+1
   b.setAttribute('aria-pressed',!!place)
   b.dataset.place=place||''
   b.setAttribute('aria-label',itemLabel(i)+(place?', loop position '+place:''))
  }
  $('keyPreview').textContent=chosen.length?chosen.map(itemLabel).join(' → '):'Select one or more keys'
  $('applyKeys').disabled=!chosen.length
 }
 for(let i=0;i<12;i++){
  const b=document.createElement('button'),angle=i*Math.PI/6
  b.textContent=itemLabel(i)
  b.style.left=(50+41*Math.sin(angle))+'%'
  b.style.top=(50-41*Math.cos(angle))+'%'
  b.onclick=e=>{
   if(dragged&&e.detail){dragged=false;return}
   const j=chosen.indexOf(i)
   if(j<0)chosen.push(i);else chosen.splice(j,1)
   refresh()
  }
  wheel.append(b)
 }
 $('clearKeys').onclick=()=>{chosen.length=0;refresh()}
 $('applyKeys').onclick=()=>chooseLoop('part',chosen.slice())
 refresh()
}
