function studyChange(fn){resetPass();shape=0;carryOffset=0;pause();beat=-1;bar=0;fn();render()}
function displayMusic(){
 let why=''
 resolved=[]
 const quick=quickCadence(),walk=walking()
 $('walkLabel').hidden=$('walkHint').hidden=!walk
 $('changes').classList.toggle('walking',walk)
 $('notes').classList.toggle('walking',walk)
 if(walk&&beat<0)$('walkHint').textContent=idx('walkStyle')>=3?'Tap an arrow to hear how the note leads into the next root.':'Tap a note to hear it and see its role.'
 $('timingLabel').hidden=!cadence()
 $('figure').parentNode.hidden=quick||walk
 $('bars').parentNode.hidden=scales||quick||walk
 $('changes').classList.toggle('cadence',quick)
 $('write').textContent=quick||walk?'Edit as full bars':'Edit chords'
 $('qualities').hidden=scales||studying||!four()
 if(studying){
 const c=chart[cursor],next=chart[chartNext()],line=item()
 $('barName').textContent=c.symbol
 $('barInfo').textContent='Next · '+next.symbol
 $('changes').replaceChildren(...chart.map((ch,i)=>{
 const b=document.createElement('button'),n=document.createElement('small')
 n.textContent=walk?['1–2','3–4'][i%2]:i+1;b.append(n,ch.symbol);b.setAttribute('aria-pressed',i===cursor)
 decorateStep(b,ch,i)
 b.onclick=()=>pickStep(i)
 return b
 }))
 $('figure').parentNode.firstChild.textContent=edits.some(Boolean)?'Default pattern':'Pattern'
 why=songs[idx('song')][2]+' '+line.reason
 if(!quick&&!walk&&edits[cursor])why='This bar uses '+line.pattern+'. '+why
 if(walk){
 const end=[1,3,5,7][cursor]
 resolved=[line.notes[end].m,line.notes[(end+1)%8].m]
 }else if(line.pattern.startsWith('Walk'))resolved=[line.notes[3].m,chordNotes(next,[1])[0].m]
 else{
 const pairs=c.tones.flatMap(v=>next.tones.map(w=>[60+c.pc+v,(next.pc+w-c.pc-v+30)%12-6]))
 const pair=pairs.find(x=>x[0]===60+c.pc+c.tones[3]&&x[1]===-1)||pairs.find(x=>x[1]===-1)||pairs.find(x=>x[1]===1)
 if(pair)resolved=[pair[0],pair[0]+pair[1]]
 }
 }else if(scales){
 const m=idx('mode'),r=rootFor(m)
 const notes=buildLine(patternFor(m,0,0))
 why=['A major scale. Listen for the half steps between 3 and 4, then 7 and 8.','A minor sound with a natural sixth. Compare it with Aeolian.','The flat second sits a half step above the root.','The raised fourth gives Lydian its characteristic sound.','A major scale with a flat seventh. Try it over a dominant seventh.','Natural minor lowers the third, sixth and seventh of major.','The flat fifth gives the tonic triad a diminished sound.','A raised seventh pulls toward the root of this minor scale.','Jazz melodic minor uses a natural sixth and seventh in both directions.','The major pentatonic leaves out the fourth and seventh.','The minor pentatonic uses 1, ♭3, 4, 5 and ♭7.','The blue note sits between the fourth and the fifth.'][m]
 why+=' '+r.label+' '+modes[m]+' · '+notes.map(n=>n.degree).join('  ')
 resolved=notes.map(n=>n.m)
 }else{
 $('barName').textContent=symbol(pos)
 $('barInfo').textContent='Next · '+(four()?symbol(pos,triads[(triadIndex+1)%4]):symbol(circleNext()))
 if(four())$('qualities').replaceChildren(...triads.map((q,k)=>{
 const b=document.createElement('button');b.textContent=symbol(pos,q);b.setAttribute('aria-pressed',k===triadIndex)
 b.onclick=()=>restart(()=>triadIndex=k);return b
 }))
 const q=qual(),steps=intervals(q),start=48+pitch(pos,q)
 why=symbol(pos)+' · '+['Major uses a major third and perfect fifth.','Minor lowers the third by a semitone.','The major seventh sits one semitone below the octave.','A minor triad plus a minor seventh.','A major third and flat seventh create tension.','The minor third and flat fifth divide the triad into two equal minor thirds.','A diminished triad with a minor seventh.','Raising the fifth divides this triad into two major thirds.','Lower the fifth of a minor chord by one semitone.','Lower the third of a major chord by one semitone.'][q]
 if(ex()===10||ex()===11||ex()===12)why+=' An inversion changes the lowest note while keeping the same chord tones.'
 if(ex()===6||ex()===4)why+=' The fifth is '+steps[2]+' semitones from the root.'
 resolved=steps.map(v=>start+v)
 if(circleExtra){
 const line=current()
 if(circleExtra.startsWith('Walk')){
 why=line[3].name+' leads into '+symbol(circleNext())+(circleExtra==='Walk scale'?' from the scale step below.':' by a half step.')
 resolved=[line[3].m,music(circleNext(),qual(),3,0)[0].m]
 }
 }
 }
 $('why').textContent=why;$('hearWhy').hidden=!resolved.length
 $('hearWhy').textContent=studying?'Hear the movement':scales?'Hear the scale':'Hear the chord tones'
}
