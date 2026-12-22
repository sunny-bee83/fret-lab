// The timeline controls position. Every ring transposes the complete chart.
let range=[],selectRange=false,rangeStart=null,circleExtra=''
function clearRange(){range=[];selectRange=false;rangeStart=null}
function chartNext(n=1){
 if(range.length)return range[(range.indexOf(cursor)+n+range.length)%range.length]
 return (cursor+n+chart.length)%chart.length
}
function fullBar(){
 const k=edits[cursor]||$('figure').value
 if(k==='Chords only')return {notes:[],pattern:k,reason:'Listen to the piano or play your own line.'}
 const list=range.length?range.map(j=>chart[j]):chart
 return lessonBar(list,range.length?range.indexOf(cursor):cursor,k==='Cycle inversions'?patternKeys[9+shape]:k,idx('area'),idx('keyOf'),idx('song')===1)
}
function circleNotes(){
 if(!circleExtra)return music(pos,qual(),ex(),shape)
 const list=[pos,circleNext()].map(i=>parseChart(symbol(i).replace('ø7','m7b5'))[0])
 return lessonBar(list,0,circleExtra,idx('area'),pitch(pos,qual()),ring(qual())===1).notes
}
function pickStep(i){
 restart(()=>{
 if(!selectRange){if(!range.includes(i))clearRange();cursor=i;return}
 if(rangeStart===null){rangeStart=i;return}
 const a=Math.min(rangeStart,i),b=Math.max(rangeStart,i)
 range=Array.from({length:b-a+1},(_,j)=>a+j)
 selectRange=false;rangeStart=null;cursor=a;$('loop').checked=false
 })
}
const degreesBySong=[['ii','V','I','I'],['iiø','V','i','i'],['I','vi','ii','V'],['iii','vi','ii','V','I'],['I','IV','I','I','IV','♯iv°','I','VI','ii','V','I','V'],['I','IV','V','V'],['ii','V','I','IV','viiø','III','vi','vi']]
function decorateStep(b,c,i){
 const degree=degreesBySong[idx('song')]?.[i]
 if(degree){const el=document.createElement('em');el.textContent=degree;b.append(el)}
 b.classList.toggle('outside',!!range.length&&!range.includes(i))
 b.classList.toggle('marked',rangeStart===i)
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
 if(walking())$('walkStyle').selectedIndex=w
 $('figure').value=k
 cursor=range[0]??0
 })
}
function syncControls(){
 $('progressionLabel').hidden=$('unified').hidden=scales
 $('keyHint').hidden=!studying
 $('progression').selectedIndex=studying?idx('song')+1:0
 for(const option of $('playPattern').options){
 option.disabled=quickCadence()?option.value!=='Roots':walking()&&!twoBarExercises.includes(option.value)
 }
 $('playPattern').disabled=quickCadence()
 $('playPattern').value=patternValue()
 const perChord=+$('bars').value*4
 $('timing').options[1].text=perChord+' beats per chord'
 $('timingHelp').hidden=!quickCadence()&&!walking()
 $('timingHelp').textContent=quickCadence()?'Roots only. Choose '+perChord+' beats per chord for all exercises.':'Two beats each · ii, V, I, I. Choose '+perChord+' beats per chord for all exercises.'
 $('playPattern').parentNode.firstChild.textContent=studying&&!quickCadence()&&!walking()&&edits.some(Boolean)?'Default exercise':'Exercise'
 $('quality').parentNode.hidden=studying
 $('area').parentNode.hidden=!studying||notationOnly
 $('study').hidden=!studying
 $('coach').hidden=!studying
 $('chordFields').hidden=scales||studying
 $('direction').parentNode.hidden=scales||studying
 document.body.classList.toggle('training',studying)
 if(!studying)return
 if(range.length)$('loop').checked=false
 const short=quickCadence()||walking()
 $('rangePick').hidden=short
 $('rangeClear').hidden=!range.length||selectRange
 $('rangePick').textContent=selectRange?'Cancel':range.length?'Edit loop':'↻ Loop'
 $('timelineInfo').textContent=selectRange?(rangeStart===null?'Pick first chord':'Pick last chord'):short?(walking()?'4/4 · 2 bars':'4/4 · 1 bar'):range.length?'Loop · '+(range[0]+1)+'–'+(range.at(-1)+1):'4/4 · '+perChord+' beats per chord'+($('figure').value==='Cycle inversions'?' · per inversion':'')
}
function initProgressions(){
 const menu=$('progression')
 $('unified').prepend($('quality').parentNode)
 $('unified').append($('area').parentNode)
 menu.add(new Option('Circle of fifths'))
 songs.forEach(([name])=>menu.add(new Option(name)))
 const groups=[
 ['Fundamentals',['Roots','Fifths','Octaves','Fifth only','Third only','Root + third','Chords only']],
 ['Arpeggios',['Triad','Triad down','Up and down','Root position','First inversion','Second inversion','Cycle inversions','Sevenths','Seventh down','Root, third, seventh','Jazz 1–2–3–5','Root return','Broken triad','Alternate']],
 ['Voice leading',['Guide tones','Voice leading']],
 ['Walking bass',['Walk scale','Walk','Walk from above']]]
 const names={Triad:'Triad up',Roots:'Root only',Sevenths:'Seventh up','Cycle inversions':'All inversions','Voice leading':'Nearest guide tones'}
 for(const [label,values] of groups){
 const group=document.createElement('optgroup');group.label=label
 for(const k of values)group.append(new Option(names[k]||figureNames[k],k))
 $('playPattern').append(group)
 }
 $('playPattern').onchange=()=>choosePattern($('playPattern').value)
 menu.onchange=()=>{
 const j=menu.selectedIndex-1,k=patternValue(),was=studying
 pause();beat=-1;bar=shape=carryOffset=0;picking=false;anchor=null;clearRange()
 studying=j>=0
 if(studying){
 const key=was?idx('keyOf'):pitch(pos,qual())
 $('song').selectedIndex=j;$('keyOf').selectedIndex=key
 chart=transposeChart(parseChart(songs[j][1]),key,'C',scaleKeys[key])
 cursor=0;edits=[];$('figure').value=k
 // Every chart opens on the same bar grid. Only explicit timing edits shorten it.
 $('timing').selectedIndex=1
 render()
 if(j===songs.length-1)$('write').click()
 }else choosePattern(k)
 savePrefs()
 }
 $('timing').onchange=()=>restart(()=>{
 clearRange();cursor=0
 if(walking()){
 const style=twoBarExercises.indexOf($('figure').value)
 $('walkStyle').selectedIndex=style<0?3:style
 }
 })
 $('rangePick').onclick=()=>{pause();selectRange=!selectRange;rangeStart=null;render()}
 $('rangeClear').onclick=()=>restart(clearRange)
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
 const split=title.length>3
 const content=split?'<tspan x="0" y="-6">'+root+'</tspan><tspan x="0" y="8" font-size="11">'+suffix+'</tspan>':title
 const path='M'+xy(o,b)+' A'+o+' '+o+' 0 0 1 '+xy(o,d)+' L'+xy(r,d)+' A'+r+' '+r+' 0 0 0 '+xy(r,b)+'Z'
 cells+='<g role="button" tabindex="0" data-i="'+i+'" data-row="'+row+'" data-order="'+seq.filter(x=>x.row===row&&x.i===i).map(x=>x.j).join(' ')+'" data-pc="'+pc+'" aria-pressed="'+active+'" aria-label="'+title+' · transpose to '+scaleKeys[pc]+'"><path d="'+path+'" stroke="'+(active?'#121210':hit?color:'#d4d1ca')+'" stroke-width="'+(active?2.5:1)+'" fill="'+(active?color:hit?color+'50':'#fbfaf7')+'"/><text transform="translate('+xy((o+r)/2,a)+')" dominant-baseline="central" text-anchor="middle" font-size="'+(row===2?13:hit?17:15)+'" font-weight="'+(hit?700:500)+'" fill="'+(active?ink:hit?'#121210':'#908e88')+'">'+content+'</text></g>'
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
 svg.innerHTML=cells+'<g pointer-events="none" text-anchor="middle" fill="var(--ink)"><g stroke="var(--gold)" fill="none" stroke-width="3">'+links+'</g>'+markers+'<text y="-27" font-size="11" letter-spacing="1">KEY · '+scaleKeys[idx('keyOf')]+'</text><text y="9" font-size="'+Math.min(32,133/chart[cursor].symbol.length)+'" font-weight="700">'+chart[cursor].symbol+'</text><text y="32" font-size="13">Next · '+chart[chartNext()].symbol+'</text></g>'
}
