function initEssential(){
 const old=readLocal('fretlab.v1:'+basePath)
 if(!prefs.migrated&&old){
 try{addLines(old);for(const id of ['bass','guitar'])prefs[id].bpm=old[id].bpm;prefs.migrated=true;save()}catch{}
 }
 songs.forEach(([name])=>$('song').add(new Option(name)))
 scaleKeys.forEach(name=>$('keyOf').add(new Option(name)))
 $('override').add(new Option('Use default',''))
 for(const [value,label] of Object.entries(figureNames))for(const id of ['figure','override'])$(id).add(new Option(label,value))
 $('override').add(new Option('Custom line','Custom'))
 $('song').onchange=()=>{
 if(idx('song')===songs.length-1){$('write').click();render();return}
 restart(()=>{chart=transposeChart(parseChart(songs[idx('song')][1]),idx('keyOf'),'C',scaleKeys[idx('keyOf')]);cursor=0;edits=[]})
 }
 $('keyOf').onchange=()=>restart(()=>{chart=transposeChart(chart,idx('keyOf')-(pref().values?.keyOf||0),scaleKeys[pref().values?.keyOf||0],scaleKeys[idx('keyOf')]);cursor=0})
 $('walkStyle').onchange=()=>restart(()=>{cursor=0})
 $('area').onchange=()=>restart(()=>{})
 $('figure').onchange=()=>restart(()=>{})
 $('barEdit').onchange=editBar
 $('override').onchange=()=>{if(cadence())$('timing').selectedIndex=1;edits[idx('barEdit')]=$('override').value==='Custom'?[1,3,5,8]:$('override').value;editBar();render();savePrefs()}
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
 $('write').onclick=()=>{pause();beat=-1;bar=0;fillEditor();$('chartError').textContent='';$('editor').showModal()}
 $('chartForm').onsubmit=e=>{e.preventDefault();try{useChart();$('editor').close()}catch(error){$('chartError').textContent=error.message}}
 $('saveLine').onclick=()=>{
 try{
 useChart();const l=lineData()
 if(lineBank().length>=500)throw Error("Line storage full. Export a backup first.")
 if(!savedLines().some(x=>JSON.stringify(l)===JSON.stringify(x)))lineBank().push(l)
 save(true);$('chartError').textContent='Saved. Open Saved lines to play it again.'
 }catch(error){$('chartError').textContent=error.message}
 }
 $('saved').onclick=()=>{
 pause();$('lineList').replaceChildren(...savedLines().map(l=>{
 const b=document.createElement('button');b.textContent=l.chords+' · '+figureNames[l.figure]
 b.onclick=()=>{studyChange(()=>{
 clearRange();chart=parseChart(l.chords);edits=JSON.parse(JSON.stringify(l.edits));$('figure').value=l.figure
 $('song').selectedIndex=songs.length-1;$('keyOf').selectedIndex=cursor=0
 });$('lines').close();savePrefs()}
 return b
 }))
 if(!savedLines().length)$('lineList').textContent='Use Edit chords → Save line to keep a progression here.'
 $('lines').showModal()
 }
 $('exportLines').onclick=()=>{
 const a=document.createElement('a'),data={bass:{lines:prefs.bass.lines},guitar:{lines:prefs.guitar.lines}}
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='triadloop-lines.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 $('importLines').onclick=()=>$('backupFile').click()
 $('backupFile').onchange=async()=>{
 const f=$('backupFile').files[0];if(!f)return
 try{if(f.size>2000000)throw Error();const n=addLines(JSON.parse(await f.text()));save(true);$('backupStatus').textContent=n+' lines added.'}
 catch{$('backupStatus').textContent='Unrecognized backup. No lines added.'}
 $('backupFile').value=''
 }
 $('hearWhy').onclick=()=>{pause();audio();const now=ctx.currentTime;resolved.forEach((m,i)=>tone(m,'manual',.52,'bass',now+i*.55))}
 initPracticeTimer()
 $('drums').oninput=mix
 if('serviceWorker' in navigator&&(location.hostname.endsWith('.github.io')||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineInfo').textContent='Offline copy ready in this browser.'}).catch(()=>{})
 }
 if(!prefs.practice){
 const {lines,...settings}=prefs[legacyView]
 prefs.practice=JSON.parse(JSON.stringify(settings))
 }
 initProgressions()
 initSharing()
 window.onhashchange=route;route()
 document.addEventListener('change',savePrefs)
 document.addEventListener('click',savePrefs)
 window.addEventListener('pagehide',savePrefs)
}
