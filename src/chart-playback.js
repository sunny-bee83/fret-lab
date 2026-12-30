function studyTick(sec){
 countdown=0
 if(walking()){
 const step=beat<0?walkStarts[cursor]:(bar*4+beat+1)%8
 bar=Math.floor(step/4);beat=step%4
 const i=Math.floor(step/2)
 if(i!==cursor){cursor=i;render()}
 const c=chart[i]
 if(step===walkStarts[i])c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec*2))
 const n=quarterPlan(item().notes,bar)[beat]?.n;if(n)tone(n.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
 }
 if(quickCadence()){
 // Cue a tapped chord at its actual position in the measure.
 beat=beat<0?cursor:(beat+1)%4
 const i=beat
 if(i!==cursor){cursor=i;render()}
 const c=chart[i]
 c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec))
 const n=quarterPlan(item().notes)[beat]?.n;if(n)tone(n.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
 }
 if(++beat===4){
 materialPass++;beat=0
 if(++bar>=(typeof practiceBars==='function'?practiceBars():+$('bars').value)){bar=0
 if($('figure').value==='Cycle inversions')shape=(shape+1)%3
 if($('figure').value!=='Cycle inversions'||shape===0)cursor=chartNext()
 }
 render()
 }
 const c=chart[cursor]
 if(!beat&&(!rhythmic()||item().notes.length))c.tones.forEach(n=>tone(48+c.pc+n,'piano',sec*4))
 const note=quarterPlan(item().notes)[beat]?.n;if(note)tone(note.m,'bass',sec*.99)
 tone(beat?84:91,'click',.07);highlight()
 return true
}
