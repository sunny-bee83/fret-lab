// Written measures use the same sixteenth-slot event plans as playback.
// Complete every 4/4 bar. Use dots when grouping is clear; split offbeat sustains with ties.
const durationName={16:'whole',12:'dotted half',8:'half',6:'dotted quarter',4:'quarter',3:'dotted eighth',2:'eighth',1:'sixteenth'}
function writtenBar(plan,slots=16){
 const parts=[]
 for(let t=0;t<slots;){
  const event=plan.find(x=>x.n&&t>=x.t&&t<x.t+x.length)
  const end=event?event.t+event.length:plan.find(x=>x.n&&x.t>t)?.t??slots
  const len=[16,12,8,6,4,3,2,1].find(d=>t+d<=end&&(
   d===12?!!event&&t===0:d===6?!!event&&t%8===0:d===3?!!event&&t%4===0:t%d===0))
  parts.push({t,len,n:event?.n,i:event?.i,tied:!!event&&event.t<t,toNext:!!event&&t+len<end})
  t+=len
 }
 return parts
}
// Eighths and sixteenths are beamed only within a beat, without bridging rests.
function beamGroups(parts){
 const result=parts.map(()=>null)
 for(let i=0;i<parts.length;){
  const f=parts[i]
  if(!f.n||f.len>3){i++;continue}
  const beat=Math.floor(f.t/4);let j=i+1
  while(j<parts.length&&parts[j].n&&parts[j].len<=3&&Math.floor(parts[j].t/4)===beat&&parts[j].t+parts[j].len<=beat*4+4+1e-8)j++
  if(j-i>=2){
   const group=parts.slice(i,j),ys=group.map(x=>x.n.y)
   const down=ys.reduce((a,b)=>a+b,0)/ys.length<=76
   const y=down?Math.max(...ys)+33:Math.min(...ys)-33
   for(let k=i;k<j;k++){
    const second=parts[k].len===1,next=k+1<j&&parts[k+1].len===1,prev=k>i&&parts[k-1].len===1
    result[k]={down,y,next:k+1<j,second:second&&next,hook:second&&!next&&!prev?(k+1<j?'right':'left'):''}
   }
  }
  i=j
 }
 return result
}
function scoreNote(f,seen,beam){
 const {n,len}=f,base=f.tuplet?2:len===12?8:len===6?4:len===3?2:len,dotted=!f.tuplet&&base!==len
 let ink=''
 if(n){
  const down=beam?beam.down:n.y<=76,x=down?-6:6,sign=n.name.slice(1),acc=(seen.get(n.y)||'')===sign?'':sign||'♮'
  seen.set(n.y,sign)
  for(let y=112;y<=n.y;y+=12)ink+='<path d="M-12 '+y+'h24"/>'
  for(let y=40;y>=n.y;y-=12)ink+='<path d="M-12 '+y+'h24"/>'
  if(acc)ink+='<text x="-10" y="'+(n.y+6)+'" text-anchor="end" font-size="18" stroke="none">'+acc+'</text>'
  // Filled/open noteheads and stems reflect the notated duration, not pitch colour.
  ink+='<ellipse rx="7" ry="5" transform="translate(0 '+n.y+') rotate(-20)" fill="'+(base>=8?'var(--paper)':paint(n.name,!show(5))[0])+'"/>'
  if(base<16){
   const stem=beam?beam.y:n.y+(down?33:-33)
   ink+='<path d="M'+x+' '+n.y+'V'+stem+'"/>'
   if(!beam)for(let j=0;j<(base===1?2:base===2?1:0);j++)ink+='<path fill="none" stroke-width="3" d="M'+x+' '+(stem+(down?-1:1)*j*7)+'q13 '+(down?-11:11)+' 8 '+(down?-19:19)+'"/>'
  }
  if(dotted)ink+='<circle cx="11" cy="'+(n.y%12===4?n.y-6:n.y)+'" r="2.2" stroke="none"/>'
 }else if(base>=8)ink='<rect x="-6" y="'+(base===16?64:70)+'" width="12" height="6"/>'
 else if(base===4)ink='<path stroke-width="3" fill="none" d="M-3 59l7 10-7 8 7 8q-13-7-6 8"/>'
 else ink='<path stroke-width="2" d="M5 67L-2 87M5 67Q-5 76-5 66"/><circle cx="-5" cy="66" r="3"/>'+(base===1?'<path d="M2 76Q-7 85-7 75"/><circle cx="-7" cy="75" r="3"/>':'')
 return ink
}
function rhythmScore(ns){
 const area=$('systems')
 area.hidden=!ns.length||(!show(3)&&!show(4));area.replaceChildren()
 if(area.hidden)return
 const activeRhythm=phrasing||rhythmic(),sequential=phrasing||scales||walking()
 const mixed=!phrasing&&activeRhythm&&typeof mixedRhythm==='function'&&mixedRhythm()
 const count=phrasing?activePhrase().bars.length:mixed?(scales?scaleRhythmBars(ns):walking()?2:quickCadence()?1:practiceBars()):sequential?Math.ceil(ns.length/(activeRhythm&&scales?hits().length:4)):1
 const pages=document.createElement('div'),tabPages=phrasing&&show(3)&&!notationOnly?document.createElement('div'):null,widths=[]
 pages.className='measureSet'+(activeRhythm?' subdivided':'')
 if(tabPages)tabPages.className='measureSet phraseMeasureSet'
 if(phrasing)pages.classList.add('phraseMeasureSet')
 const activeBar=Math.max(0,bar)
 const first=activeRhythm&&count>4?Math.floor(activeBar/4)*4:0
 const end=activeRhythm&&count>4?Math.min(count,first+4):count
 for(let measure=first;measure<end;measure++){
  const index=sequential||mixed?measure:activeBar
  const plan=phrasing?phrasePlan(index):activeRhythm?rhythmPlan(ns,index):quarterPlan(ns,sequential?measure:0)
  const frame=document.createElement('div'),fragments=mixed?mixedSlots(index).map(slot=>{
   const hit=plan.find(e=>e.ticks===slot.ticks)
   return {...slot,len:slot.length,n:hit?.n,i:hit?.i,tied:false,toNext:false}
  }):writtenBar(plan,phrasing?activePhrase().beats*4:16)
  frame.className='pulseScore measureFrame'
  frame.dataset.measure=index
  const width=Math.max(220,62+Math.max(...fragments.map(f=>16/f.len*34)))
  frame.style.minWidth=width+'px';widths.push(width)
  frame.innerHTML=$('musicTemplate').innerHTML
  frame.querySelector('.notation').hidden=!show(4);frame.querySelector('.tabs').hidden=!show(3)
  for(const f of fragments)if(f.n)f.n=staffNote(f.n)
  const meter=phrasing?activePhrase().beats:4
  const context=' · '+meter+'/4 · Bar '+(index+1)+(!phrasing&&activeRhythm&&rhythmIndex()===5?' · Swing 2:1':'')
  setScoreClef(frame,fragments.map(f=>f.n).filter(Boolean),context)
  const score=frame.querySelector('.staff'),tab=frame.querySelector('.tab')
  // Meter is outside the note grid. Each frame is one full measure, never a midpoint guess.
  frame.querySelector('.score').insertAdjacentHTML('beforeend','<span class="meter44" aria-label="'+(meter===4?'Four':'Two')+' four time"><b>'+meter+'</b><b>4</b></span>')
  const cols=fragments.map(f=>'minmax(0,'+f.len+'fr)').join(' ')
  score.style.gridTemplateColumns=cols
  const seen=new Map(),beams=beamGroups(fragments)
  const data=f=>'data-time="'+f.t+'" data-until="'+(f.ticks!==undefined?f.end/3:f.t+f.len)+'"'
  score.innerHTML=fragments.map((f,i)=>{
   const {n,len}=f,b=beams[i],ink=scoreNote(f,seen,b)
   // All noteheads are 21px from their cell start. Link stems across cell widths.
   const stemLeft=b?.down?15:27
   const line=(y,cls='')=>'<span aria-hidden="true" class="beamLink '+cls+'" style="left:'+stemLeft+'px;top:'+y+'px"></span>'
   const secondary=b?b.y+(b.down?-7:7):0
   const tieAbove=n&&(b?b.down:n.y<=76)
   const links=b?(b.next?line(b.y):'')+(b.second?line(secondary):'')+(b.hook?line(secondary,'hook '+b.hook):''):''
   return '<div '+data(f)+' class="writtenSlot"><svg role="img" aria-label="Bar '+(index+1)+', '+(n?n.name:'Rest')+', '+(f.tuplet?'eighth-note triplet':durationName[len])+(f.tied?', tied from previous note':'')+(f.toNext?', tied to next note':'')+'" viewBox="-20 0 40 166" stroke="currentColor" stroke-width="1.5" fill="currentColor">'+ink+'</svg>'+links+(f.tuplet&&f.sub===0?'<span class="tupletMark" aria-hidden="true"><b>3</b></span>':'')+(f.toNext?'<span aria-hidden="true" class="writtenTie'+(tieAbove?' above':'')+'" style="top:'+(n.y+(tieAbove?-15:6))+'px"></span>':'')+'</div>'
  }).join('')
  if(notationOnly)frame.querySelector('.tabs').remove()
  else {
   // Each string is a real row, not a run of auto-placed grid cells.
   // Percent widths keep attacks aligned to the staff's proportional slots.
   const total=fragments.reduce((sum,f)=>sum+f.len,0)
   tab.innerHTML=tuning.map((_,s)=>'<div class="tabString"><b>'+stringLabel(s)+'</b><div class="tabNotes">'+fragments.map(f=>'<div class="cell" style="--th:1px;width:'+(100*f.len/total)+'%" '+data(f)+'>'+(f.n?.string===s?'<i style="'+style(f.n)+'">'+(f.tied?'–':f.n.f)+'</i>':'')+'</div>').join('')+'</div></div>').join('')
  }
  if(phrasing){
   const label='Bar '+(index+1)+' · '+phraseChordLabel(index)
   if(show(4)){frame.querySelector('.clefName').textContent=(staffClef==='treble'?'Treble':'Bass')+' clef · '+meter+'/4 · '+label;pages.append(frame)}
   if(tabPages){
    const tabFrame=document.createElement('div'),tabs=frame.querySelector('.tabs')
    tabFrame.className='pulseScore measureFrame phraseTabFrame';tabFrame.dataset.measure=index;tabFrame.style.minWidth=width+'px'
    const title=tabs.querySelector('h2');title.textContent=label;title.className='phraseBarLabel';title.removeAttribute('style')
    tabFrame.append(tabs);tabPages.append(tabFrame)
   }
  }else pages.append(frame)
 }
 if(phrasing){
  const cols=widths.map(w=>'minmax('+w+'px,1fr)').join(' ')
  if(show(4)){pages.style.gridTemplateColumns=cols;area.append(pages)}
  if(tabPages){const heading=document.createElement('h2');heading.className='phraseTabHeading';heading.textContent='Tablature';tabPages.style.gridTemplateColumns=cols;area.append(heading,tabPages)}
 }else{
  if(widths.length>1){
   // One scrolling system. Keep measures separate for timing and highlighting.
   pages.className+=' continuousScore'
   pages.style.gridTemplateColumns=widths.map(w=>'minmax('+w+'px,1fr)').join(' ')
   const frames=Array.from(pages.children)
   const scores=frames.map(f=>f.querySelector('.score'))
   const top=Math.max(...scores.map(s=>parseFloat(s.style.marginTop)||0))
   const bottom=Math.max(...frames.map(f=>parseFloat(f.querySelector('.notation').style.paddingBottom)||0))
   frames.forEach((f,i)=>{
    scores[i].style.marginTop=top+'px'
    f.querySelector('.notation').style.paddingBottom=bottom+'px'
    if(!i)return
    const caption=f.querySelector('.clefName')
    caption.textContent='Bar '+(+f.dataset.measure+1)
    caption.disabled=true
    if(!notationOnly){
     const heading=f.querySelector('.tabs h2')
     heading.textContent=show(4)?'':'Bar '+(+f.dataset.measure+1)
     heading.className='continuationTitle'
    }
   })
  }
  area.append(pages)
 }
}
// Follow the horizontal playhead only, without pulling the page away from the player.
let lastWrittenPosition=''
function followWrittenRhythm(){
 const area=$('systems')
 if(!running||area.hidden){lastWrittenPosition='';return}
 const key=bar+':'+pulse
 if(lastWrittenPosition===key)return
 const note=area.querySelector(show(4)?'.activeMeasure .staff .hit':'.activeMeasure .tab .hit')
 if(!note)return
 lastWrittenPosition=key
 const bounds=area.getBoundingClientRect(),n=note.getBoundingClientRect()
 if(n.right>bounds.right-12)area.scrollLeft+=n.right-bounds.right+12
 else if(n.left<bounds.left+12)area.scrollLeft-=bounds.left+12-n.left
}
