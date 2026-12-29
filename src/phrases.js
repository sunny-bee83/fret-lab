// Historical scores: first editions; single melodic voice, octave/register adapted.
// Morton: Will Rossiter 1915, p.1 system 1, mm.1–2, printed 8va retained where playable.
// Joplin: John Stark & Son 1902, p.1 introduction, mm.1–2, original octave contrast retained where playable.
// New Orleans Blues: Blues and Stomps Book 1, Herman Darewski, 1925, printed p.6, first repeated 12-bar strain.
// Canon: Seiffert 1929 edition, Kistner & Siegel, opening two bars of violoncello part.
const bluesBassBar=(a,b,c)=>[[0,6,...a],[6,6,...b],[12,4,...c]]
const canonCycle=[[[0,4,50,"D"],[4,4,45,"A"],[8,4,47,"B"],[12,4,42,"F♯"]],[[0,4,43,"G"],[4,4,38,"D"],[8,4,43,"G"],[12,4,45,"A"]]]
const phraseLibrary=[
 {id:'jelly-roll-blues',title:'Jelly Roll Blues',composer:'Jelly Roll Morton',year:1915,genre:'Early jazz',edition:'Will Rossiter, 1915 · opening, bars 1–2',key:10,bpm:65,beats:4,foldFirst:true,
  goal:'Feel the long–short blues rhythm. Notice how the lowered third becomes a major third in the repeated idea.',
  challenge:'Play the first idea, then answer it with the changed third. Try another key.',
  bars:[[[3,1,90,'G♭'],[4,3,85,'D♭'],[7,1,82,'B♭'],[8,3,78,'G♭'],[11,1,85,'D♭'],[12,3,82,'B♭'],[15,1,78,'G♭']],
   [[3,1,78,'G♭'],[4,3,74,'D'],[7,1,70,'B♭'],[8,3,66,'G♭'],[11,1,74,'D'],[12,3,70,'B♭'],[15,1,66,'G♭']]]},
 {id:'the-entertainer',title:'The Entertainer',composer:'Scott Joplin',year:1902,genre:'Ragtime',edition:'John Stark & Son, 1902 · introduction, bars 1–2',key:0,bpm:70,beats:2,foldFirst:true,
  goal:'Keep the pulse steady as the melody holds across the beat. Hear the repeated rhythmic idea in a different register when the instrument allows.',
  challenge:'Tap the beat while playing the tied note; then transpose the phrase.',
  bars:[[[0,1,86,'D'],[1,1,88,'E'],[2,1,84,'C'],[3,2,81,'A'],[5,1,83,'B'],[6,2,79,'G']],
   [[0,1,74,'D'],[1,1,76,'E'],[2,1,72,'C'],[3,2,69,'A'],[5,1,71,'B'],[6,2,67,'G']]]},
 {id:'new-orleans-blues',title:'New Orleans Blues',composer:'Jelly Roll Morton',year:1925,genre:'Blues · 12 bars',edition:'Blues and Stomps, Book 1 · Melrose / Darewski, 1925 · first repeated chorus, p. 6',key:10,bpm:72,beats:4,
  goal:'Feel the long–long–short bass rhythm through the full 12-bar blues. Keep the tied middle note smooth.',
  challenge:'Play all 12 bars without the reference bass. Listen for the IV and V chord changes, then transpose.',
  adaptation:'Lowest piano bass voice, octave double notes reduced; simplified blues backing.',
  bars:[
   ...Array.from({length:4},()=>bluesBassBar([46,'B♭'],[53,'F'],[41,'F'])),
   bluesBassBar([39,'E♭'],[55,'G'],[39,'E♭']),
   bluesBassBar([39,'E♭'],[51,'E♭'],[39,'E♭']),
   bluesBassBar([46,'B♭'],[53,'F'],[41,'F']),
   bluesBassBar([46,'B♭'],[50,'D'],[41,'F']),
   bluesBassBar([48,'C'],[53,'F'],[41,'F']),
   bluesBassBar([48,'C'],[53,'F'],[41,'F']),
   bluesBassBar([46,'B♭'],[53,'F'],[41,'F']),
   bluesBassBar([46,'B♭'],[53,'F'],[41,'F'])
  ],
  harmony:[0,0,0,0,5,5,0,0,7,7,0,0].map(root=>[[0,4,root,'7']])},
 {id:'canon-in-d',title:'Canon in D',composer:'Johann Pachelbel',year:'c. 1680',genre:'Baroque · 8 bars',edition:'Seiffert edition · Kistner & Siegel, 1929 · opening ground bass',key:2,bpm:56,beats:4,
  goal:'Learn a complete eight-chord ground bass. Keep each quarter note even as the harmony changes on every beat.',
  challenge:'Play four cycles without the guide. Then transpose and play over the same sequence of chord types.',
  adaptation:'Historical cello bass part; four repetitions of its two-bar ground; simplified chord accompaniment.',
  bars:Array.from({length:4},()=>canonCycle).flat(),
  harmony:Array.from({length:4},()=>[[[0,1,0,''],[1,1,7,''],[2,1,9,'m'],[3,1,4,'m']],[[0,1,5,''],[1,1,0,''],[2,1,5,''],[3,1,7,'']]]).flat()}
]
let phrasing=false,phraseIndex=0,phraseKey=10,phraseMode='listen',phraseOnce=false
const activePhrase=()=>phraseLibrary[phraseIndex]
function phraseMaterial(p,key,strings){
 const min=strings.at(-1),max=strings[0]+15
 // Keep the score's relative octave contour whenever a single register fits.
 const offset=key-p.key
 const fits=fold=>{
  const pitches=p.bars.flatMap((b,i)=>b.map(e=>e[2]+offset-(fold&&i===0?12:0)))
  const low=Math.min(...pitches),high=Math.max(...pitches)
  const shift=Math.ceil((min-low)/12)*12
  return high+shift<=max?shift:null
 }
 let fold=false,shift=fits(false)
 if(shift===null&&p.foldFirst){fold=true;shift=fits(true)}
 if(shift===null)throw Error('Phrase cannot fit this tuning')

 const names=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']
 let i=0
 return p.bars.map((b,bar)=>b.map(([t,length,m,name])=>({t,length,i:i++,m:m-(fold&&bar===0?12:0)+key-p.key+shift,name:key===p.key?name:names[(m+key-p.key+120)%12]})))
}
function phraseParts(){
 const bars=phraseMaterial(activePhrase(),phraseKey,tuning),letters='CDEFGAB'
 const ns=bars.flat().map(e=>{
  const l=letters.indexOf(e.name[0]),a=e.name.includes('♭')?-1:e.name.includes('♯')?1:0
  const octave=(e.m-[0,2,4,5,7,9,11][l]-a)/12
  const possible=tuning.map((v,string)=>({string,f:e.m-v})).filter(x=>x.f>=0&&x.f<=15)
  return {m:e.m,name:e.name,degree:['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'][(e.m-phraseKey+120)%12],y:100-6*(octave*7+l-(guitar?30:18)),...possible[0],color:paint(e.name)}
 })
 const notes=compactShape(ns,tuning.length===5)
 return {notes,bars:bars.map(b=>b.map(e=>({...e,n:notes[e.i]})))}
}
function phrasePlan(measure){return phraseParts().bars[measure]||[]}
function phraseHarmony(p,key,measure){
 const segments=p.harmony?.[measure]||[[0,p.beats,0,p.id==='jelly-roll-blues'?'7':'']]
 return segments.map(([beat,length,degree,quality])=>{
  const pc=(key+degree)%12
  return {beat,length,pc,quality,label:scaleKeys[pc]+quality,tones:quality==='m'?[0,3,7]:quality==='7'?[0,4,7,10]:[0,4,7]}
 })
}
function phraseChordLabel(measure){return phraseHarmony(activePhrase(),phraseKey,measure).map(c=>c.label).join(' · ')}
function phrasePageStart(measure){return Math.floor(Math.max(0,measure)/4)*4}

function phraseSelect(index,key=phraseLibrary[index].key,mode='listen',bpm=phraseLibrary[index].bpm){
 pause();beat=-1;bar=0;phraseIndex=index;phraseKey=key;phraseMode=mode;phraseOnce=mode==='listen'
 $('bpm').value=bpm; $('demo').setAttribute('aria-pressed',mode!=='alone')
 render();savePrefs()
}
function phraseSetMode(mode){
 const was=running;pause();beat=-1;bar=0;phraseMode=mode;phraseOnce=mode==='listen'
 $('demo').setAttribute('aria-pressed',mode!=='alone');render();if(was)start();savePrefs()
}
function initPhrases(){
 $('phraseKey').replaceChildren(...scaleKeys.map((k,i)=>new Option(k,i)))
 for(const [i,p] of phraseLibrary.entries()){
  const b=document.createElement('button');b.type='button';b.className='phraseChoice';b.dataset.index=i
  b.innerHTML='<strong>'+p.title+'</strong><span>'+p.composer+' · '+p.year+'</span><small>'+p.genre+'</small>'
  b.onclick=()=>phraseSelect(i);$('phraseChoices').append(b)
 }
 $('phraseKey').onchange=()=>phraseSelect(phraseIndex,+$('phraseKey').value,phraseMode,tempo())
 for(const b of $('phraseModes').children)b.onclick=()=>phraseSetMode(b.dataset.mode)
 $('phraseStart').onclick=()=>$('play').click()
 for(const [id,delta] of [['phraseBackPage',-4],['phraseNextPage',4]])$(id).onclick=()=>{pause();beat=-1;bar=Math.max(0,Math.min(phrasePageStart(activePhrase().bars.length-1),phrasePageStart(bar)+delta));render()}
}
function renderPhrase(){
 const p=activePhrase(),parts=phraseParts()
 document.body.classList.toggle('mono',!show(5));syncLowBPositions()
 for(const b of $('phraseChoices').children)b.setAttribute('aria-pressed',+b.dataset.index===phraseIndex)
 for(const b of $('phraseModes').children)b.setAttribute('aria-pressed',b.dataset.mode===phraseMode)
 $('phraseLessonTitle').textContent=p.title
 $('phraseCredit').textContent=p.composer+' · '+p.edition+' · '+(p.adaptation||'Melody adapted for bass/guitar; octave adjusted only if needed.')
 $('phraseGoal').textContent=p.goal
 $('phraseChallenge').textContent=p.challenge
 $('phraseKey').value=String(phraseKey)
 $('phraseMeter').textContent=p.beats+'/4 · '+p.bars.length+' bars · '+(phraseMode==='alone'?'Melody muted':phraseOnce?'Listen once':'Repeat with melody')
 $('phraseStart').textContent=running?'Pause':'Play'
 $('fret').hidden=!show(2);syncDisplay()
 if(notationOnly){$('neckTools').hidden=true;$('neck').replaceChildren()}else renderNeck(parts.notes)
 rhythmScore(parts.notes);syncPhrasePage()
 $('loopLabel').textContent=phraseOnce?'Play once':'Loop phrase'
 $('loopButton').setAttribute('aria-pressed',!phraseOnce);$('loopButton').setAttribute('aria-label',phraseOnce?'Play once · switch to loop':'Loop phrase · switch to play once')
 $('prev').ariaLabel='Previous phrase';$('next').ariaLabel='Next phrase'
 syncMetronome();highlightPhrase()
}
function syncPhrasePage(){
 const count=activePhrase().bars.length,first=phrasePageStart(bar)
 $('phrasePageControls').hidden=count<=4
 $('phrasePageRange').textContent='Bars '+(first+1)+'–'+Math.min(first+4,count)+' of '+count
 $('phraseBackPage').disabled=first===0
 $('phraseNextPage').disabled=first+4>=count
}
function highlightPhrase(){
 rhythmHighlight()
 document.body.classList.toggle('performing',running)
 $('play').innerHTML=icon(running?'pause':'play');$('play').setAttribute('aria-label',running?'Pause':'Play')
 $('phraseStart').textContent=running?'Pause':'Play'
 $('phrasePosition').textContent=countdown?'Count in · '+countdown:beat<0?'Ready':'Bar '+(bar+1)+' · Beat '+(beat+1)+' · '+(phraseHarmony(activePhrase(),phraseKey,bar).findLast(c=>c.beat<=beat)?.label||'')
 if(!running)document.querySelectorAll('#neck .hit').forEach(e=>e.classList.remove('hit'))
 else{
  document.querySelectorAll('#neck .hit').forEach(e=>e.classList.remove('hit'))
  if(noteIndex>=0)document.querySelectorAll('#neck [data-beats~="'+noteIndex+'"]').forEach(e=>e.classList.add('hit'))
 }
}
function tickPhrase(){
 if(!running)return
 const p=activePhrase(),sec=60/tempo()
 beatAt=Math.max(due,ctx.currentTime)
 if(remaining){countdown=remaining--;tone(countdown===p.beats?91:84,'manual',.08,'click');highlightPhrase()}
 else{
  countdown=0
  const previousPage=phrasePageStart(bar)
  if(++beat===p.beats){beat=0;if(++bar===p.bars.length){if(phraseOnce){pause();beat=-1;bar=0;render();$('transportStatus').textContent='Phrase finished';return}bar=0}}
  if(previousPage!==phrasePageStart(bar)){rhythmScore(phraseParts().notes);syncPhrasePage();$('systems').scrollLeft=0}
  const plan=phrasePlan(bar),from=beat*4
  for(const chord of phraseHarmony(p,phraseKey,bar))if(chord.beat===beat)for(const v of chord.tones)tone(48+chord.pc+v,'piano',sec*chord.length*.95,'piano',beatAt,.55)
  tone(beat?84:91,'click',.07,'click')
  for(const e of plan)if(e.t>=from&&e.t<from+4&&phraseMode!=='alone')tone(e.n.m,'bass',sec*e.length/4*.98,'bass',beatAt+(e.t-from)*sec/4,1,true)
  subTimers.forEach(clearTimeout);subTimers=[]
  for(let t=from;t<from+4;t++){
   const update=()=>{pulse=t;noteIndex=plan.find(e=>t>=e.t&&t<e.t+e.length)?.i??-1;highlightPhrase()}
   if(t===from)update();else subTimers.push(setTimeout(()=>{if(running)update()},Math.max(0,(beatAt+(t-from)*sec/4-ctx.currentTime)*1000)))
  }
 }
 due+=sec
 if(due<=ctx.currentTime)due=ctx.currentTime+sec
 timer=setTimeout(tick,Math.max(0,(due-ctx.currentTime-.012)*1000))
}
function phraseRoute(on,shared){
 phrasing=on;document.body.classList.toggle('phrasing',on)
 $('phrasePage').hidden=!on;document.querySelector('main>.grid').hidden=on
 $('phraseLink').setAttribute('aria-current',on?'page':'false')

 $('phraseLink').href='#phrases'
 $('loopButton').setAttribute('aria-haspopup',on?'false':'dialog')
 if(on){
  $('circleLink').setAttribute('aria-current','false');$('scaleLink').setAttribute('aria-current','false')
  const stored=prefs.phrase||{}
  phraseIndex=shared?.phrase??(phraseLibrary[stored.index]?stored.index:0)
  phraseKey=shared?.key??(Number.isInteger(stored.key)&&stored.key>=0&&stored.key<12?stored.key:activePhrase().key)
  phraseMode=shared?'listen':['listen','along','alone'].includes(stored.mode)?stored.mode:'listen';phraseOnce=phraseMode==='listen'
  $('bpm').value=shared?.bpm??stored.bpm??activePhrase().bpm
  $('demo').setAttribute('aria-pressed',phraseMode!=='alone')
  // First lesson visit shows the written music, without modifying the saved display profile.
  if(!show(4))views[4].setAttribute('aria-pressed',true)
  if(!notationOnly&&!show(3))views[3].setAttribute('aria-pressed',true)
  $('now').hidden=true
  document.title='Phrases · TriadLoop'
 }
}
