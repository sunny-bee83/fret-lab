// The transport owns repetition. Existing chord and circle lists stay in musical order.
let once=false,passRoot=null,firstPick=null,passStart=null
const modeList=()=>lesson===0?[0,1,2,3,4,5,6]:bright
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
 if(scales)return singleScale()||idx('mode')===modeList().at(-1)
 if(studying)return cursor===chart.length-1
 return four()?triadIndex===3:circleNext()===passRoot
}
function atPassEnd(){
 if(!once||beat<0||remaining||countdown||!lastItem())return false
 if(scales){
 if(stage==='intro'||stage==='demo'&&$('echo').checked)return false
 return rhythmic()?beat===3&&(bar+1)*hits().length>=run().length:bar*4+beat+1>=run().length
 }
 if(beat!==3)return false
 if(shortChart())return true
 return bar+1>=+$('bars').value&&(!(studying?$('figure').value==='Cycle inversions':ex()===12)||shape===2)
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
 if(singleScale())return ['Loop scale','Up a fifth','Down a fifth'][idx('cycle')]
 if(a.length){
 if(scales)return a.length===1?itemLabel(a[0]):a.length+' modes'
 if(studying)return a.length===1?'Step '+(a[0]+1):'Steps '+(a[0]+1)+'–'+(a.at(-1)+1)
 const label=itemLabel
 return label(a[0])+(a.length>1?' – '+label(a.at(-1)):'')
 }
 if(scales&&idx('cycle')>=2)return idx('cycle')===2?'All 7 · ↑5th':'All 7 · ↓5th'
 return scales?'Loop all 7':'Loop all'
}
function syncLoop(){
 const a=selection()
 $('loopButton').classList.toggle('once',once)
 $('loopLabel').textContent=loopLabel()
 $('loopButton').setAttribute('aria-label','Loop settings · '+loopLabel())
 $('loopButton').classList.toggle('part',!!a.length)
 if(scales&&lesson!==2){
 paintRows()
 if(draft?.inline)updateDraft()
 $('loopButton').title=a.length?a.map(itemLabel).join(' → '):'Loop settings (L)'
 return
 }
 $('loopButton').title='Loop settings (L)'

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
 $('cycle').selectedIndex=singleScale()?0:1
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
 firstPick=null
 const single=singleScale(),short=shortChart(),allow=!single&&!short
 const ids=scales?modeList():studying?chart.map((_,i)=>i):Array.from({length:12},(_,i)=>(pos+i*dir()+12)%12)
 const current=scales?idx('mode'):studying?cursor:pos
 $('loopAll').textContent=single?'Repeat scale':'Loop all'
 $('loopOne').hidden=!allow
 $('loopOne').textContent='Repeat '+itemLabel(current)
 $('loopOne').onclick=()=>chooseLoop('part',[current])
 $('loopOnce').setAttribute('aria-pressed',once)
 $('loopAll').setAttribute('aria-pressed',!once&&!selection().length&&(!scales||idx('cycle')===(single?0:1)))
 $('loopOne').setAttribute('aria-pressed',selection().length===1&&selection()[0]===current)
 $('pickArea').hidden=!allow
 $('shortNote').hidden=!short
 $('circleSelect').hidden=scales||studying
 $('keyShift').hidden=!scales||once||!!modeRange.length
 $('shift').selectedIndex=!scales?0:Math.max(0,idx('cycle')-(single?0:1))
 $('pickHelp').textContent=scales?'Tap modes in playback order. Tap again to remove.':'Choose the first and last '+(studying?'step':'key')+'.'
 const grid=$('pickList')
 grid.replaceChildren()
 grid.classList.toggle('modePick',scales)
 $('loops').classList.toggle('modeDialog',scales&&allow)
 if(allow&&scales){
 const prior=draft?.inline?draft:null
 for(const i of ids){
 const button=document.createElement('button')
 button.dataset.pick=i
 button.innerHTML='<span class="pickNumber" hidden aria-hidden="true"></span><span>'+itemLabel(i)+'</span><small>'+rootFor(i).label+qualityName[i]+'</small>'
 button.onclick=()=>toggleMode(i)
 grid.append(button)
 }
 openDraft(false)
 if(prior){draft.items=prior.items;draft.natural=prior.natural;updateDraft();paintRows()}
 }else if(allow)for(const i of ids){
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
 $('loops').showModal()
}
$('loopButton').onclick=showLoopOptions
$('loopAll').onclick=()=>chooseLoop('all')
$('loopOnce').onclick=()=>chooseLoop('once')
$('circleSelect').onclick=()=>{
 $('loops').close()
 if(focused())setFocus(false)
 $('arcPick').click()
 $('circle').scrollIntoView({block:'center'})
}
$('shift').onchange=()=>{
 endDraft()
 const shift=idx('shift')
 clearSelection();once=false
 $('cycle').selectedIndex=shift+(singleScale()?0:1)
 $('loops').close();restart(()=>{if(!singleScale())$('mode').selectedIndex=modeList()[0]})
 savePrefs()
}
document.querySelectorAll('#directionGroup button').forEach((button,i)=>button.onclick=()=>{
 $('order').selectedIndex=i
 $('order').dispatchEvent(new Event('change',{bubbles:true}))
})
