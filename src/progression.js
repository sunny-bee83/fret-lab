// The timeline controls position. Every ring transposes the complete chart.
let range=[],circleExtra=''
function clearRange(){range=[]}
function chartNext(n=1){
 if(range.length)return range[(range.indexOf(cursor)+n+range.length)%range.length]
 return (cursor+n+chart.length)%chart.length
}
// Keep the shared-line format. Each bar has its own direction, even on repeated chords.
function alternatingTriadAt(i){
 return i%2?'Triad down':'Triad'
}
function hasAlternatingTriads(){
 return studying&&!scales&&!quickCadence()&&!walking()&&$('figure').value==='Triad'&&
  chart.length>1&&edits.length===chart.length&&chart.every((_,i)=>edits[i]===alternatingTriadAt(i))
}
function setAlternatingTriads(){
 $('figure').value='Triad'
 edits=chart.map((_,i)=>alternatingTriadAt(i))
}
function fullBar(){
 const k=edits[cursor]||$('figure').value
 if(k==='Chords only')return {notes:[],pattern:k,reason:'Listen to the piano or play your own line.'}
 const list=range.length?range.map(j=>chart[j]):chart
 const result=lessonBar(list,range.length?range.indexOf(cursor):cursor,k==='Cycle inversions'?patternKeys[9+shape]:k,idx('area'),idx('keyOf'),idx('song')===1)
 if(!edits[cursor]){if(seventhKeys.includes(k)&&seventhEligible())result.notes=handPositionShape(chordNotes(list[range.length?range.indexOf(cursor):cursor],seventhPattern()),idx('area'));result.notes=orientMaterial(orientInversion(result.notes,k),k)}
 return result
}
function circleNotes(){
 if(!circleExtra){const k=patternKeys[ex()],q=qual(),area=tuning.length===5?idx('area'):0;let ns=music(pos,q,ex(),shape,area);if(seventhKeys.includes(k)&&seventh(q)){const ch=intervals(q);ns=handPositionShape(sequence(pitch(pos,q),rings[ring(q)][pos],[0,2,ch[1],5,ch[2],9,ch[3]],seventhPattern()),area)}return orientMaterial(orientInversion(ns,k),k)}
 const order=circleExtra==='Voice leading'?(arc.length?arc:Array.from({length:12},(_,i)=>(i*dir()+12)%12)):[pos,circleNext()]
 const list=order.map(i=>parseChart(symbol(i).replace('ø7','m7b5'))[0])
 return lessonBar(list,Math.max(0,order.indexOf(pos)),circleExtra,idx('area'),pitch(pos,qual()),ring(qual())===1).notes
}
function pickStep(i){
 restart(()=>{if(!range.includes(i))clearRange();cursor=i})
}
const degreesBySong=[['ii','V','I','I'],['iiø','V','i','i'],['I','vi','ii','V'],['iii','vi','ii','V','I'],['I','IV','I','I','IV','♯iv°','I','VI','ii','V','I','V'],['I','IV','V','V'],['ii','V','I','IV','viiø','III','vi','vi'],['I','I','I','I','IV','IV','I','I','V','IV','I','I']]
function decorateStep(b,c,i){
 const degree=degreesBySong[idx('song')]?.[i]
 if(degree){const el=document.createElement('em');el.textContent=degree;b.append(el)}
 b.classList.toggle('outside',!!range.length&&!range.includes(i))
 b.title='Step '+(i+1)+' · '+c.symbol
}
function transposeTo(key){
 const old=idx('keyOf')
 restart(()=>{
 if(idx('song')<songs.length-1)chart=transposeChart(parseChart(songs[idx('song')][1]),key,'C',scaleKeys[key])
 else chart=transposeChart(chart,key-old,scaleKeys[old],scaleKeys[key])
 $('keyOf').selectedIndex=key;cursor=range[0]??0
 })
 savePrefs()
}
const twoBarExercises=['Roots','Fifths','Triad','Walk','Walk from above']
function patternValue(){
 if(!studying)return circleExtra||patternKeys[ex()]
 if(quickCadence())return 'Roots'
 if(walking())return twoBarExercises[idx('walkStyle')]
 return $('figure').value
}
function choosePattern(k){
 if(!studying){
 const n=patternKeys.indexOf(k)
 circleExtra=n===-1?k:''
 $('exercise').selectedIndex=n===-1?0:n
 $('exercise').onchange();return
 }
 const w=twoBarExercises.indexOf(k)
 if(quickCadence()||walking()&&w<0)return
 restart(()=>{
 if(k==='Alternating triads'){
  setAlternatingTriads()
  cursor=range[0]??0
  return
 }
 if(hasAlternatingTriads())edits=[]
 if(walking())$('walkStyle').selectedIndex=w
 $('figure').value=k
 cursor=range[0]??0
 })
}
function syncControls(){
 $('progressionLabel').hidden=scales;$('unified').hidden=scales
 $('circle').setAttribute('aria-label',studying?'Select a key to transpose progression':'Select a chord')
 $('progression').selectedIndex=studying?idx('song')+1:0
 const selector=$('playPattern')
 const alternating=hasAlternatingTriads()
 const available=studying&&!scales&&!quickCadence()&&!walking()&&chart.length>1&&
  (alternating||!edits.some(Boolean))
 const choice=Array.from(selector.options).find(o=>o.value==='Alternating triads')
 if(available&&!choice)selector.add(new Option('Alternating triads','Alternating triads'))
 if(!available&&choice)choice.remove()
 for(const option of $('playPattern').options){
 option.disabled=quickCadence()?option.value!=='Roots':walking()&&!twoBarExercises.includes(option.value)
 }
 $('playPattern').disabled=quickCadence()
 $('playPattern').value=alternating?'Alternating triads':basePattern(patternValue())
 const perChord=+$('bars').value*4
 $('timing').options[1].text=perChord+' beats per chord'
 $('timingHelp').hidden=!quickCadence()&&!walking()
 $('timingHelp').textContent=quickCadence()?'Roots only. Choose '+perChord+' beats per chord for all exercises.':'Two beats each · ii, V, I, I. Choose '+perChord+' beats per chord for all exercises.'
 const patternLabel=studying&&!quickCadence()&&!walking()&&!alternating&&edits.some(Boolean)?'Default pattern':'Pattern'
 $('playPattern').parentNode.firstChild.textContent=patternLabel
 $('playPattern').setAttribute('aria-label',patternLabel);$('playPattern').title=patternLabel
 $('quality').parentNode.hidden=scales||studying
 $('area').parentNode.hidden=true
 $('study').hidden=!studying
 $('coach').hidden=!studying
 $('chordFields').hidden=scales||studying
 $('direction').parentNode.hidden=true
 document.body.classList.toggle('training',studying)
 if(!studying)return
 const short=quickCadence()||walking()
 $('timelineInfo').textContent=short?(walking()?'4/4 · 2 bars':'4/4 · 1 bar'):range.length?'Loop · '+(range[0]+1)+'–'+(range.at(-1)+1):'4/4 · '+perChord+' beats per chord'+($('figure').value==='Cycle inversions'?' · per inversion':'')
}
function initProgressions(){
 const menu=$('progression')
 $('unified').append($('area').parentNode)
 menu.add(new Option('Circle of fifths'))
 songs.forEach(([name])=>menu.add(new Option(name)))
 const groups=[
 ['Fundamentals',['Roots','Fifths','Octaves','Fifth only','Third only','Root + third','Chords only']],
 ['Arpeggios',['Triad','Triad down','Up and down','Root position','First inversion','Second inversion','Cycle inversions','Sevenths','Seventh down','Root, third, seventh','Jazz 1–2–3–5','Root return','Broken triad','Alternate']],
 ['Voice leading',['Guide tones','Voice leading']],
 ['Walking bass',['Walk scale','Walk','Walk from above',...connectionPatterns]]]
 const names={'Chords only':'Accompaniment only',Triad:'Triads',Roots:'Roots',Sevenths:'7th arpeggio','Jazz 1–2–3–5':'1–2–3–5',Fifths:'1–5',Octaves:'1–8','Root + third':'1–3','Root, third, seventh':'1–3–7–3','Cycle inversions':'All inversions','Voice leading':'Nearest guide tones'}
 for(const [label,values] of groups){
 const group=document.createElement('optgroup');group.label=label
 for(const k of values)if(basePattern(k)===k)group.append(new Option(names[k]||figureNames[k],k))
 $('playPattern').append(group)
 }
 $('playPattern').onchange=()=>choosePattern($('playPattern').value)
 menu.onchange=()=>{
 resetPass();once=false
 const j=menu.selectedIndex-1,k=patternValue(),was=studying
 const keepAlternating=hasAlternatingTriads()
 const previousSong=idx('song'),previousTiming=idx('timing')
 materialPass=0
 pause();beat=-1;bar=shape=carryOffset=0;picking=false;anchor=null;clearRange()
 studying=j>=0
 const routeHash=studying?'#progressions':'#circle'
 $('circleLink').href=routeHash
 try{history.replaceState(null,'',routeHash)}catch{}
 if(studying){
 const key=was?idx('keyOf'):pitch(pos,qual())
 $('song').selectedIndex=j;$('keyOf').selectedIndex=key
 chart=transposeChart(parseChart(songs[j][1]),key,'C',scaleKeys[key])
 cursor=0;edits=[];$('figure').value=k
 // Only the two cadence presets share short timing modes.
 $('timing').selectedIndex=was&&previousSong<2&&j<2?previousTiming:1
 if(keepAlternating&&chart.length>1&&!quickCadence()&&!walking())setAlternatingTriads()
 render()
 if(j===songs.length-1)$('write').click()
 }else{
  if(was){
   const key=idx('keyOf')
   pos=Array.from({length:12},(_,i)=>i).find(i=>pitch(i,qual())===key)??pos
   if(!arc.includes(pos))arc=[]
  }
  choosePattern(k)
 }
 schedulePracticeLayout()
 savePrefs()
 }
 $('timing').onchange=()=>restart(()=>{
 clearRange();cursor=0
 if(walking()){
 const style=twoBarExercises.indexOf($('figure').value)
 $('walkStyle').selectedIndex=style<0?3:style
 }
 })
}
function progressionWheel(){
 const xy=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)].join(' ')
 const rowOf=c=>/^(dim|m7b5)/.test(c.q)?2:/^m(?!aj)/.test(c.q)?1:0
 const plot=chart.map((c,j)=>{
 const row=rowOf(c),i=((c.pc+12-[0,9,11][row])*7)%12
 return {row,i,j,c,a:i*Math.PI/6,r:[196,149,106][row]}
 })
 const seq=range.length?range.map(j=>plot[j]):plot
 const visible=seq.length>5?[plot[cursor],plot[chartNext()]]:seq
 let cells='',links='',markers=''
 for(let row=0;row<3;row++)for(let i=0;i<12;i++){
 const pc=pitch(i,[0,1,5][row]),a=i*Math.PI/6,b=a-.260,d=a+.260
 const o=[198,151,108][row],r=[152,109,68][row]
 const active=plot[cursor].row===row&&plot[cursor].i===i
 const hit=seq.find(x=>x.i===i&&x.row===row)
 const chord=active?chart[cursor]:hit?.c
 const root=chord?.root||rings[row][i],suffix=chord?chord.q.replace('m7b5','ø7').replace('dim','°').replace('aug','+'):[ '', 'm','°'][row]
 const [color,ink]=paint(root,!show(5))
 const title=root+suffix
 const split=title.length>3||['maj7','m7','ø7'].includes(suffix)
 const content=split?'<tspan x="0" y="-7">'+root+'</tspan><tspan x="0" y="9" font-size="12">'+suffix+'</tspan>':title
 const path='M'+xy(o,b)+' A'+o+' '+o+' 0 0 1 '+xy(o,d)+' L'+xy(r,d)+' A'+r+' '+r+' 0 0 0 '+xy(r,b)+'Z'
 const rim='<path fill="none" stroke="'+(active?ink:color)+'" stroke-width="5" d="M'+xy(o-4,b+.017)+' A'+(o-4)+' '+(o-4)+' 0 0 1 '+xy(o-4,d-.017)+'"/>'
 cells+='<g fill="'+(active?ink:'#121210')+'" style="--pitch:'+color+';--selected-ink:'+ink+'" role="button" tabindex="'+(active?0:-1)+'" data-i="'+i+'" data-row="'+row+'" data-order="'+seq.filter(x=>x.row===row&&x.i===i).map(x=>x.j).join(' ')+'" data-pc="'+pc+'" aria-pressed="'+active+'" aria-label="'+title+' · transpose to '+scaleKeys[pc]+'"><path d="'+path+'" stroke="'+(active?'#121210':hit?color:'#d4d1ca')+'" stroke-width="'+(active?2.5:1)+'" fill="'+(active?color:hit?color+'50':'#fbfaf7')+'"/>'+rim+'<text transform="translate('+xy((o+r)/2-2,a)+')" dominant-baseline="central" text-anchor="middle" font-size="'+(split?[18,17,16][row]:Math.min([22,20,17][row],title.length>2?16:22))+'" font-weight="'+700+'" fill="'+(active?ink:'#121210')+'">'+content+'</text></g>'
 }
 const points=visible.map(x=>({...x,p:xy(x.r,x.a+(x.row===1?.16:-.159))}))
 for(const [j,x] of points.entries()){
 const prev=points[j-1]
 if(prev&&prev.p!==x.p){
 const delta=Math.atan2(Math.sin(x.a-prev.a),Math.cos(x.a-prev.a))
 const mid=prev.a-.159+delta/2
 const radius=prev.r===x.r?prev.r:Math.min(prev.r,x.r)*.75
 links+='<path d="M'+prev.p+' Q'+xy(radius*(1+Math.min(.28,Math.abs(delta)*.18)),mid)+' '+x.p+'"/>'
 }
 if(points.some(y=>y.p===x.p&&y.j===cursor)&&x.j!==cursor)continue
 if(points.findIndex(y=>y.p===x.p)!==j&&x.j!==cursor)continue
 markers+='<g transform="translate('+x.p+')"><circle r="10" fill="var(--gold)" stroke="var(--paper)" stroke-width="1.5"/><text font-weight="700" font-size="12" y="4">'+(x.j+1)+'</text></g>'
 }
 const svg=$('circle')
 svg.setAttribute('viewBox','-213 -213 426 426')
 svg.innerHTML=cells+'<g pointer-events="none" text-anchor="middle" fill="var(--ink)"><g stroke="var(--gold)" fill="none" stroke-width="3">'+links+'</g>'+markers+'<text y="-27" font-size="11" letter-spacing="1">KEY · '+scaleKeys[idx('keyOf')]+'</text><text y="9" font-size="'+Math.min(32,133/chart[cursor].symbol.length)+'" font-weight="700">'+chart[cursor].symbol+'</text></g>'
}
