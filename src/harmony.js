// Four beats per symbol. The exercise generator uses the existing spelling and position helpers.
const chordsDB={
 '':[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],
 maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9]
};
const songs=[
 ['Jazz ii–V–I','Dm7 G7 Cmaj7 Cmaj7','The minor ii prepares the dominant V. Hear the tension release as V lands on I.'],
 ['Minor ii–V–i','Dm7b5 G7 Cm Cm','The half-diminished ii prepares the dominant. The minor third gives the final chord its darker sound.'],
 ['Turnaround','Cmaj7 Am7 Dm7 G7','I–vi–ii–V brings the last chord back to the first.'],
 ['Circle progression','Em7 Am7 Dm7 G7 Cmaj7','Each root falls a fifth or rises a fourth.'],
 ['Jazz blues','C7 F7 C7 C7 F7 Fdim7 C7 A7 Dm7 G7 C7 G7','Listen for the quick change to IV in bar two and the ii–V in bars nine and ten.'],
 ['I–IV–V','C F G G','Play V again in bar four, then return to I.'],
 ['Autumn Leaves · first 8','Dm7 G7 Cmaj7 Fmaj7 Bm7b5 E7 Am Am','Four descending fifths lead into a minor ii–V–i.'],
 ['12-bar blues','C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 C7','Four quarter notes per bar. Connect I, IV and V; the last bar returns to I.'],
 ['Custom','Dm7 G7 Cmaj7 Cmaj7','One chord per bar. Listen for common tones between chords.']
]
const figures={Roots:[1,1,1,1],'Octaves':[1,8,1,8],'Fifths':[1,5,1,5],Triad:[1,3,5,8],'First inversion':[3,5,8,10],'Second inversion':[5,8,10,12],Sevenths:[1,3,5,7],'Guide tones':[3,7,3,7],'Voice leading':[3,7,3,7],Walk:[1,3,5,8],'Walk from above':[1,3,5,8]};
figures['Walk scale']=[1,3,5,8]
const connectionPatterns=['Walk descent','Walk chromatic','Walk ascent','Walk mixed']
connectionPatterns.forEach(k=>figures[k]=[1,3,5,8])
const patternKeys=['Triad','Triad down','Up and down','Roots','Fifth only','Third only','Fifths','Root + third','Octaves','Root position','First inversion','Second inversion','Cycle inversions','Root, third, seventh','Sevenths','Seventh down','Guide tones','Jazz 1–2–3–5','Root return','Broken triad','Alternate','Chords only']
patternKeys.forEach((k,j)=>{if(!figures[k]&&j!==21)figures[k]=patterns[j===12?9:j][1]})
const flats='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ');
const sharps='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ');
const naturalPC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function parseChart(text){
 const tokens=text.trim().split(/[\s|,]+/).filter(Boolean);
 if(!tokens.length||tokens.length>16)throw Error('Use 1 to 16 chords, one per bar.');
 return tokens.map(token=>{
 const match=/^([A-Ga-g])([#♯b♭]?)(maj7|M7|m7[b♭]5|ø7?|m7|dim7|°7|dim|°|aug|\+|m|7)?$/.exec(token);
 if(!match)throw Error('Check “'+token.slice(0,18)+'”. Try Dm7 G7 Cmaj7.');
 const root=match[1].toUpperCase()+match[2].replace('b','♭').replace('#','♯');
 const pc=(naturalPC[root[0]]+(root.includes('♯')?1:root.includes('♭')?-1:0)+12)%12;
 const q=({'°':'dim','°7':'dim7','+':'aug','ø':'m7b5','ø7':'m7b5','m7♭5':'m7b5',M7:'maj7'})[match[3]]||match[3]||'';
 return {root,pc,q,symbol:root+q,tones:chordsDB[q]}
 })
}
function transposeChart(chart,delta,fromKey,toKey){
 const useSharp=[2,4,7,9,11].includes((chart[0].pc+delta+12)%12)
 const names=flats.slice();if(useSharp)names[6]='F♯';
 // Preserve diatonic letter distances where possible.
 const letters='CDEFGAB',shift=(letters.indexOf((toKey||names[(chart[0].pc+delta+12)%12])[0])-letters.indexOf((fromKey||chart[0].root)[0])+7)%7;
 return parseChart(chart.map(c=>{
 const target=(c.pc+delta+12)%12,l=letters[(letters.indexOf(c.root[0])+shift)%7],diff=(target-naturalPC[l]+18)%12-6;
 return (Math.abs(diff)>1?names[target]:l+(diff===1?'♯':diff===-1?'♭':''))+c.q
 }).join(' '))
}
function chordNotes(c,pattern){
 const t=c.tones,steps=[0,2,t[1],5,t[2],9,t[3]??11];
 return sequence(c.pc,c.root,steps,pattern.map(d=>d===12&&tuning.at(-1)+(c.pc-tuning.at(-1)%12+12)%12+12+t[2]>tuning[0]+15?5:d)).map(n=>{
 const j=(n.d-1)%7,alter=steps[j]-[0,2,4,5,7,9,11][j]
 return {...n,degree:(alter<0?'♭':'♯').repeat(Math.abs(alter))+n.d}
 })
}
// Two independently tracked guide voices, with distinct tones on seventh chords.
function guideVoiceLines(chart){
 let prev=null
 return chart.map(c=>{
 const pair=chordNotes(c,c.tones.length===4?[3,7]:[3])
 const candidates=pair.flatMap(n=>[-24,-12,0,12,24].map(k=>({...n,m:n.m+k,y:n.y-3.5*k}))).filter(n=>n.m>=tuning.at(-1)&&n.m<=tuning[0]+15)
 if(!prev){prev=[pair[0],pair[1]??pair[0]];return prev}
 const paths=candidates.flatMap(a=>candidates.filter(b=>pair.length===1||a.d!==b.d).map(b=>[a,b]))
 const cost=([a,b])=>Math.abs(a.m-prev[0].m)+Math.abs(b.m-prev[1].m)
 prev=paths.sort((a,b)=>cost(a)-cost(b)||Math.abs(a[0].m-a[1].m)-Math.abs(b[0].m-b[1].m))[0]
 return prev
 })
}
function lessonBar(chart,i,figure,area=0,key=0,minorKey=false){
 const c=chart[i],next=chart[(i+1)%chart.length],tones=chordNotes(c,c.tones.length===4?[1,3,5,7]:[1,3,5])
 const fallback=c.tones.length===3&&['Sevenths','Seventh down','Root, third, seventh','Guide tones'].includes(figure)
 const pattern=fallback?(figure==='Guide tones'?'Fifths':'Triad'):figure
 let notes=chordNotes(c,Array.isArray(pattern)?pattern:figures[pattern])
 let reason=''
 if(connectionPatterns.includes(pattern)){
 const style=pattern==='Walk mixed'?i%3:connectionPatterns.indexOf(pattern)
 const base=tuning.at(-1), ceiling=tuning[0]+15
 const root=tones[0], target=chordNotes(next,[1])[0]
 const scale=minorKey?[0,2,3,5,7,8,10]:major
 const pcs=scale.map(d=>(key+d)%12)
 const pitchNote=(m,preferSharp=false)=>{
  const pc=(m%12+12)%12, n=sequence(pc,(preferSharp?sharps:flats)[pc],major,[1])[0]
  return {...n,m,y:n.y-42*((m-n.m)/12),degree:'·'}
 }
 const candidates=[-12,0,12].map(d=>target.m+d).filter(m=>m>=base&&m<=ceiling)
 const goal=candidates.sort((a,b)=>Math.abs(a-root.m)-Math.abs(b-root.m))[0]
 let pitches
 if(style===0){
  // Three descending scale steps into the next root, including a chromatic fallback if necessary.
  let m=goal;const tail=[]
  for(let j=0;j<3;j++){do{m++}while(!pcs.includes(m%12));tail.unshift(m)}
  pitches=[root.m,...tail]
 }else if(style===1){
  pitches=[root.m,tones[1].m,tones[2].m,goal+1]
 }else{
  pitches=[root.m,goal-3,goal-2,goal-1]
 }
 // Keep the entire approach in range, preserving its contour and intervals.
 const tail=pitches.slice(1);const shifts=[0,12,-12,24,-24].filter(d=>tail.every(m=>m+d>=base&&m+d<=ceiling))
 const shift=shifts.sort((a,b)=>Math.abs(tail[0]+a-root.m)-Math.abs(tail[0]+b-root.m))[0]??0
 notes=[root,...tail.map((m,j)=>{const v=m+shift;const chordTone=tones.find(n=>n.m%12===v%12);return chordTone?{...chordTone,m:v,y:chordTone.y-42*((v-chordTone.m)/12)}:pitchNote(v,style===2)})]
 reason=['Descend through scale tones toward '+next.root+'.','Outline the chord, then approach '+next.root+' from a semitone above.','Use three rising chromatic notes toward '+next.root+'.'][style]
 if(pattern==='Walk mixed')reason='Mixed · '+reason
 }else if(String(pattern).startsWith('Walk')){
 const scaleWalk=pattern==='Walk scale',below=pattern!=='Walk from above'
 const steps=minorKey?[0,2,3,5,7,8,10]:major
 const distance=scaleWalk?[1,2,3].find(d=>steps.includes((next.pc-key-d+24)%12)):1
 const pc=(next.pc+(below?-distance:distance)+12)%12
 const approach=scaleWalk?sequence(key,scaleKeys[key],steps,[steps.indexOf((pc-key+12)%12)+1])[0]:sequence(pc,(below?sharps:flats)[pc],major,[1])[0]
 const goal=chordNotes(next,[1])[0]
 const intervals=[0,-12,12].filter(k=>approach.m+k>=tuning.at(-1)&&approach.m+k<=tuning[0]+15)
 const offset=intervals.sort((a,b)=>Math.abs(approach.m+a-goal.m)-Math.abs(approach.m+b-goal.m))[0]
 notes[3]={...approach,m:approach.m+offset,y:approach.y-offset*3.5,degree:below?'↗':'↘'}
 // Choose close chord tones when the next change moves down.
 const variants=n=>[0,-12].filter(k=>n.m+k>=tuning.at(-1)).map(k=>({...n,m:n.m+k,y:n.y-k*3.5}))
 const paths=variants(notes[1]).flatMap(a=>variants(notes[2]).map(b=>[notes[0],a,b,notes[3]]))
 const cost=line=>line.slice(1).reduce((sum,n,k)=>sum+(n.m-line[k].m)**2,0)
 notes=paths.sort((a,b)=>cost(a)-cost(b))[0]
 reason=approach.name+' leads into '+next.root+(scaleWalk?' from the scale step below.':' from a semitone '+(below?'below':'above')+'.')+(Math.abs(notes[3].m-goal.m)>distance?' The next root shifts octave to stay in range.':'')
 }else if(c.tones.length===4&&next.tones.length===4){
 const dest=chordNotes(next,[3,7]),source=[tones[1],tones[3]]
 const pairs=source.flatMap(a=>dest.map(b=>[a,b,(b.m-a.m+54)%12-6])).filter(x=>Math.abs(x[2])<=1)
 reason=pairs.map(([a,b,d])=>d===0?a.name+' stays in '+next.symbol+'.':a.name+' moves '+(d<0?'down':'up')+' a semitone to '+b.name+' in '+next.symbol+'.').join(' ')
 }
 if(!reason)reason='The third is '+tones[1].name+' ('+c.tones[1]+' semitones). The fifth is '+tones[2].name+' ('+c.tones[2]+' semitones).'
 if(fallback)reason='No seventh in '+c.symbol+'. Playing '+pattern.toLowerCase()+' instead. '+reason
 if(pattern==='Voice leading'){
 const voices=guideVoiceLines(chart)[i],mode=prefs.guideVoice??0
 const [a,b]=voices
 notes=mode===0?[a,a,a,a]:mode===1?[b,b,b,b]:[a,b,a,b]
 reason=c.tones.length===4?'Follow the nearest third or seventh. Common tones may stay on the same pitch.':'This triad has no seventh; both voices use its third.'
 }

 notes=handPositionShape(notes,area)
 return {notes,tones,pattern:Array.isArray(pattern)?"Custom line":pattern,reason,root:c.root,symbol:c.symbol}
}

function grooveAt(style,b){
 if(!style)return []
 const off=style===1?2/3:.5
 const events=[['hat',0,b%2?.95:.62]]
 if(style===2||b%2)events.push(['hat',off,.5])
 if(b%2)events.push(['snare',0,style===1?.44:.86])
 else events.push(['kick',0,b?.6:1])
 if(style===2&&b===2)events.push(['kick',.5,.75])
 if(b===1||b===3&&style===1)events.push(['keys',off,.5])
 return events
}
function validLine(l){
 try{
 if(!l||typeof l.chords!=='string'||l.chords.length>160||typeof l.figure!=='string'||(!Object.hasOwn(figures,l.figure)&&l.figure!=='Chords only'))return false
 const bars=parseChart(l.chords)
 return Array.isArray(l.edits)&&l.edits.length<=bars.length&&l.edits.every((a,j)=>a===null||a===''||typeof a==='string'&&(Object.hasOwn(figures,a)||a==='Chords only')||Array.isArray(a)&&a.length===4&&a.every(n=>[1,3,5,8].includes(n)||n===7&&bars[j].tones.length===4))
 }catch{return false}
}

// Two measures of 4/4. The final approach resolves into the first note on repeat.
function walkingPhrase(chart,style,area=0){
 const [ii,v,i]=chart
 const base=tuning.at(-1),tonic=base+(i.pc-base%12+12)%12
 const at=(c,d,offset)=>{
 const note=chordNotes(c,[d])[0]
 const m=tonic+offset
 return {...note,m,y:note.y-(m-note.m)*3.5,role:({1:'root',3:'third',5:c.tones[2]===6?'flat fifth':'fifth'})[d]+' of '+c.symbol}
 }
 const d=at(ii,1,2),g=at(v,1,7),c=at(i,1,12)
 const third=at(i,3,i.tones[1]),fifth=at(i,5,7)
 const approach=target=>{
 const dir=style===3?-1:1,m=target.m+dir,pc=m%12
 const name=(dir<0?sharps:flats)[pc]
 const n=sequence(pc,name,major,[1])[0]
 return {...n,m,y:n.y-(m-n.m)*3.5,degree:dir<0?'↗':'↘',role:'a half step '+(dir<0?'below ':'above ')+target.name,goal:target}
 }
 let notes
 if(style===0)notes=[d,d,g,g,c,c,c,c]
 else if(style===1)notes=[d,at(ii,5,2+ii.tones[2]),g,at(v,5,14),c,fifth,c,fifth]
 else if(style===2)notes=[d,at(ii,3,5),g,at(v,3,11),c,fifth,third,fifth]
 else notes=[d,approach(g),g,approach(c),c,fifth,third,approach(d)]
 return handPositionShape(notes,area)
}
