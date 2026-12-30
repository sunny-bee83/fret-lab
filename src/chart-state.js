// Chart position and exercise selection are shared by playback and rendering.
let studying=false,chart=[],cursor=0,edits=[],resolved=[]
const figureNames={'Walk scale':'Diatonic approach',Roots:'Roots',Octaves:'Root + octave',Fifths:'Root + fifth',Triad:'Triads','First inversion':'First inversion','Second inversion':'Second inversion',Sevenths:'Seventh arpeggios','Guide tones':'Guide tones','Voice leading':'Voice leading',Walk:'Walking · from below','Walk from above':'Walking · from above'}
Object.assign(figureNames,{'Walk descent':'Diatonic descent','Walk chromatic':'Chromatic approach','Walk ascent':'Chromatic ascent','Walk mixed':'Mixed walking patterns'})
for(const [j,k] of patternKeys.entries())figureNames[k]??=patterns[j][0]
const cadence=()=>studying&&idx('song')<2&&chart.length===4
const quickCadence=()=>cadence()&&idx('timing')===0
const walking=()=>cadence()&&idx('timing')===2
const walkStarts=[0,2,4,6]
function cadenceRoots(){
 const area=idx('area'),notes=chart.map((c,i)=>lessonBar(chart,i,'Roots',area).notes[0])
 return tuning.length===5&&(area===0||area===3)?handPositionShape(notes,area):notes
}
const item=()=>walking()?{
 notes:walkingPhrase(chart,idx('walkStyle'),idx('area')),pattern:'Two bars',
 reason:['Keep a steady pulse. Land on each root as the chord changes.','Alternate the root and fifth. Listen for the lowered fifth on half-diminished chords.','Outline each chord with its third. Notice how the third changes on the final chord in minor.','Lead into each root from one fret below. The last note leads back to ii.','Lead into each root from one fret above. The last note leads back to ii.'][idx('walkStyle')]
}:quickCadence()?{notes:cadenceRoots(),pattern:'Roots',reason:'Play one root per beat. Strike the tonic again on beat 4.'}:fullBar()
const symbols=()=>chart.map(c=>c.symbol).join(' ')
const lineData=()=>({chords:symbols(),figure:$('figure').value,edits:JSON.parse(JSON.stringify(edits))})
