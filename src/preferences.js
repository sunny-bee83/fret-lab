const basePath=location.pathname.replace(/index\.html$/,'')
const storageKey='fretlab.essential:'+basePath
const readLocal=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let prefs=readLocal(storageKey)||{bass:{lines:[]},guitar:{lines:[]}},sharedOriginalPrefs=null
const initialView=location.hash.slice(1).split('/')[0]
const legacyView=['bass','guitar'].includes(initialView)?initialView:prefs.last==='guitar'?'guitar':'bass'
const pref=()=>prefs.practice
const savedLines=()=>[...new Map([...prefs.bass.lines,...prefs.guitar.lines].map(l=>[JSON.stringify(l),l])).values()]
const lineBank=()=>prefs[$('visual').value==='guitar'?'guitar':'bass'].lines
const save=(explicitLines=false)=>{
 // A shared exercise is temporary. Only an explicit saved-line action writes to
 // the original preferences while the shared exercise is open.
 if(sharedOriginalPrefs&&!explicitLines)return
 if(sharedOriginalPrefs&&explicitLines)for(const id of ['bass','guitar'])sharedOriginalPrefs[id].lines=JSON.parse(JSON.stringify(prefs[id].lines))
 try{localStorage.setItem(storageKey,JSON.stringify(sharedOriginalPrefs||prefs))}catch{$('notice').textContent='Storage unavailable. Export your lines before leaving.'}
}
function addLines(data){
 let count=0
 for(const id of ['bass','guitar']){
 const lines=data[id]?.lines
 if(!Array.isArray(lines)||lines.length>500||!lines.every(validLine))throw Error()
 }
 for(const id of ['bass','guitar'])for(const l of data[id].lines){
 const entry={chords:l.chords,figure:l.figure,edits:l.edits}
 if(prefs[id].lines.length<500&&!prefs[id].lines.some(x=>JSON.stringify(x)===JSON.stringify(entry))){prefs[id].lines.push(entry);count++}
 }
 return count
}
function savePrefs(){
 if(phrasing){prefs.phrase={index:phraseIndex,key:phraseKey,mode:phraseMode,bpm:tempo()};save();return}
 if(!prefs.practice)return
 const p=pref()
 p.values=Object.fromEntries(['quality','exercise','direction','drill','mode','order','cycle','backing','groove','zone','area','song','keyOf','bars','timing','walkStyle'].map(id=>[id,$(id).selectedIndex]))
 Object.assign(p,{bpm:tempo(),lesson,tonic,parentKey,pos,triadIndex,views:[...views.map(pressed),true],demo:pressed($('demo')),shape:pressed($('shapeView')),line:lineData(),tab:studying?'progressions':scales?'scales':'circle'})
 p.timingVersion=1
 if(!scales){p.progressionOn=studying;p.extraCircle=circleExtra}
 if(scales&&lesson!==2){
 p.modeLoops??={}
 p.modeLoops[lesson]={items:modeClicks.slice(),natural:naturalOrder,cycle:idx("cycle")}
 }
 if(studying)p.chartLoop={chart:symbols(),items:range}
 saveRhythm(p)
 prefs.countIn=$('count').checked
 prefs.echo=$('echo').checked
 saveDisplay()
 prefs.visual=$('visual').value
 prefs.voice=$('voice').value
 prefs.levels=Object.fromEntries(['bass','piano','click','drums'].map(id=>[id,$(id).value]))
 save()
}
function restore(){
 const p=pref()
 for(const id of ['quality','exercise','direction','drill','mode','order','backing','groove','zone','area','song','keyOf','bars','timing','walkStyle'])$(id).selectedIndex=0
 $('walkStyle').selectedIndex=3; $('figure').value='Sevenths'
 $('bpm').value=p.bpm||80
 pos=p.pos||0;parentKey=p.parentKey||0;tonic=p.tonic||0;triadIndex=p.triadIndex||0
 $('mode').selectedIndex=p.values?.mode||0
 const oldSingle=p.lesson===2,legacyMode=idx('mode')
 lesson=oldSingle?(legacyMode<7?1:legacyMode<9?3:legacyMode<11?4:5):p.lesson??0
 setLesson(lesson)
 for(const [id,v] of Object.entries(p.values||{}))if(!['area','zone'].includes(id)&&$(id)?.options?.[v])$(id).selectedIndex=v
 // Earlier builds persisted a fast cadence even if the player never chose it.
 if(p.timingVersion!==1||idx('song')>1)$('timing').selectedIndex=1
 if(validLine(p.line)){chart=parseChart(p.line.chords);edits=JSON.parse(JSON.stringify(p.line.edits));$('figure').value=p.line.figure}
 else{chart=parseChart(songs[0][1]);edits=[]}
 if(p.values?.song===5&&p.progressionOn===undefined)$('song').selectedIndex=songs.length-1
 circleExtra=p.extraCircle||''
 // Expand only the built-in three-slot I–IV–V, preserving custom charts.
 if(idx('song')===5&&chart.length===3){
 const source=2
 chart.push({...chart[source]})
 if(edits[source])edits[3]=Array.isArray(edits[source])?[...edits[source]]:edits[source]
 }
 if(idx('song')<2&&chart.length===3){
 chart.push({...chart[2]})
 if(edits[2])edits[3]=Array.isArray(edits[2])?[...edits[2]]:edits[2]
 }
 cursor=0;restoreRhythm(p)
 restoreModes(p)
 if(oldSingle){
  $('mode').selectedIndex=legacyMode
  modeRange=modeClicks=[legacyMode];naturalOrder=false
  $('cycle').selectedIndex=1+(p.values?.cycle||0)
 }
 if(studying&&!shortChart()&&p.chartLoop?.chart===symbols()){
 const a=p.chartLoop.items
 if(Array.isArray(a)&&a.length&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<chart.length&&(!i||v===a[i-1]+1))){range=a.slice();cursor=a[0]}
 }
 restoreDisplay(p.views)
 $('count').checked=!!prefs.countIn
 $('echo').checked=!!prefs.echo
 $('demo').setAttribute('aria-pressed',p.demo??true)
 $('shapeView').setAttribute('aria-pressed',false);$('allView').setAttribute('aria-pressed',true)
}
