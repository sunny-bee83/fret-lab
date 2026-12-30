// rhythmScore replaces the entire score on every redraw. Key the index by
// its first child so detached DOM nodes and their timing data can be collected.
const scoreIndexes = new WeakMap()
function rhythmHighlight(){
 const area=$('systems'), root=area.firstElementChild
 if(!root || area.hidden){followWrittenRhythm();return}
 let index=scoreIndexes.get(root)
 if(!index){
  index={byBar:new Map(), active:[], hits:new Set()}
  for(const frame of area.querySelectorAll('.measureFrame')){
   const measure=+frame.dataset.measure
   if(!index.byBar.has(measure))index.byBar.set(measure,[])
   const cells=Array.from(frame.querySelectorAll('[data-time]'),node=>({
    node, start:+node.dataset.time, end:+node.dataset.until
   }))
   index.byBar.get(measure).push({frame,cells})
  }
  scoreIndexes.set(root,index)
 }
 const active=running&&!countdown&&beat>=0?index.byBar.get(bar):null
 if(active!==index.active){
  for(const item of index.active||[])item.frame.classList.remove('activeMeasure')
  for(const item of active||[])item.frame.classList.add('activeMeasure')
  index.active=active
 }
 const hits=new Set()
 for(const item of active||[])for(const {node,start,end} of item.cells){
  if(pulse>=start-1e-8&&pulse<end-1e-8)hits.add(node)
 }
 for(const node of index.hits)if(!hits.has(node))node.classList.remove('hit')
 for(const node of hits)if(!index.hits.has(node))node.classList.add('hit')
 index.hits=hits
 followWrittenRhythm()
}
function saveRhythm(p){
 if(!studying&&!scales)p.arc=arc
 p.rhythms??={}
 p.rhythms[studying?'harmony':scales?'scales':'circle']={preset:rhythmIndex(),custom,size:stepSize(),hold:$('sustain').checked,carry:idx('carry'),bars:customBars}
}
function restoreRhythm(p){
 const r=p.rhythms?.[studying?'harmony':scales?'scales':'circle']||{}
 arc=Array.isArray(p.arc)&&p.arc.every(i=>Number.isInteger(i)&&i>=0&&i<12)?p.arc.slice():[]
 if(arc.length&&!arc.includes(pos))pos=arc[0]
 anchor=null;picking=false;carryOffset=0;resetClock()
 $('rhythm').selectedIndex=rhythms[r.preset]?r.preset:0
 committedPreset=idx('rhythm');customBars=validRhythmBars(r.bars)?cloneRhythm(r.bars):null
 custom=r.custom?.length?r.custom:[0,4,8,12]
 $('division').value=r.size===1?'4':'2'
 $('sustain').checked=r.hold??true;$('carry').selectedIndex=r.carry||0
 closeRhythmEditor()
}
