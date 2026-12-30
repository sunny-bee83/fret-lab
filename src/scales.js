let notationOnly=false,guitar=false,scales=false,tonic=0;
const modes=['Ionian','Dorian','Phrygian','Lydian','Mixolydian','Aeolian','Locrian','Harmonic minor','Melodic minor','Major pentatonic','Minor pentatonic','Blues'];
const modeSteps=[[0,2,4,5,7,9,11],[0,2,3,5,7,9,10],[0,1,3,5,7,8,10],[0,2,4,6,7,9,11],[0,2,4,5,7,9,10],[0,2,3,5,7,8,10],[0,1,3,5,6,8,10],[0,2,3,5,7,8,11],[0,2,3,5,7,9,11],[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,3,5,7,8,10]];
const scaleKeys='C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
function scaleRun(pc,mode,order){
 const up=[1,2,3,4,5,6,7,8],down=up.slice().reverse();
 return sequence(pc,scaleKeys[pc],modeSteps[mode],order===2?up.concat(down):order?down:up)
}
let modeRange=[];let lesson=0,parentKey=0,previous=0,stage='demo',leadBeat=0;
const families={3:[7,8],4:[9,10],5:[11]}
const bright=[3,0,4,1,5,2,6],roman=['I','ii','iii','IV','V','vi','vii°'];
const qualityName=['maj7','m7','m7','maj7','7','m7','ø7','m(maj7)','m(maj7)','6','m7','m7'];
const major=modeSteps[0],degrees=[1,2,3,4,5,6,7];
function relative(pc,m){
 const spelled=sequence(pc,scaleKeys[pc],major,degrees);
 return {pc:(pc+major[m])%12,label:spelled[m].name}
}
function rootFor(m){return lesson===0?relative(parentKey,m):{pc:tonic,label:scaleKeys[tonic]}}
function patternFor(m,drill,order){
 if(m>=9){
 const scale=[[1,2,3,5,6,8],[1,3,4,5,7,8],[1,3,4,0,5,7,8]][m-9]
 const up=drill===0?scale:drill===1?[1,3,5,8]:drill===2?[1,3,5,m===9?6:7]:drill===3?[[1,2,3,6],[1,3,4,7],[4,0,5,7]][m-9]:drill===4?scale.slice(0,-2).flatMap((n,i)=>[n,scale[i+2]]):scale.slice(0,-3).flatMap((n,i)=>scale.slice(i,i+4))
 return order===2?up.concat([...up].reverse()):order?[...up].reverse():up
 }
 const up=[[1,2,3,4,5,6,7,8],[1,3,5,8],[1,3,5,7],
 [[1,3,5,7],[1,3,5,6],[1,2,3,1],[1,3,4,5],[1,3,5,7],[1,3,5,6],[1,3,5,1],[1,5,6,7],[1,3,6,7]][m],
 [1,3,2,4,3,5,4,6,5,7,6,8],[1,2,3,4,2,3,4,5,3,4,5,6,4,5,6,7,5,6,7,8]][drill]
 const down=[...up].reverse();
 return order===2?up.concat(down):order?down:up
}
function lineFor(pc,name,mode,pat,zone){
 const notes=sequence(pc,name,modeSteps[mode],pat.map(d=>d||5))
 if(mode===11&&pat.includes(0)){
 const blue=sequence(pc,name,[0,2,3,5,6,8,10],[5])[0]
 pat.forEach((d,i)=>{if(!d)notes[i]={...blue}})
 }
 if(!zone||zone===4)return compactShape(notes,zone===4);
 const lo=(zone-1)*4,hi=lo+7;
 const root=tuning.at(-1)+(pc-tuning.at(-1)%12+12)%12;
 const shift=root<lo+tuning.at(-1)?12:0;
 const opts=[shift,shift+12,shift-12].map(offset=>{
 let cost=0;
 const line=notes.map(n=>{
 const m=n.m+offset;
 const choices=tuning.map((t,string)=>({string,f:m-t})).filter(x=>x.f>=0&&x.f<=15);
 const dist=f=>Math.abs(f-lo-3.5);
 choices.sort((a,b)=>dist(a.f)-dist(b.f));
 const pick=choices[0];
 if(!pick){cost=Infinity;return n}
 cost+=Math.max(0,lo-pick.f,pick.f-hi)*100+dist(pick.f)
 return {...n,m,y:n.y-offset*3.5,...pick}
 });return {cost,line}
 })
 return opts.sort((a,b)=>a.cost-b.cost)[0].line
}
function buildLine(pat){
 const m=idx('mode'),r=rootFor(m);
 return lineFor(r.pc,r.label,m,pat,idx('zone'))
}
const {run, invalidateScale} = (() => {
let cachedPattern='',cachedNotes;
function run(){
 const m=idx('mode'),root=rootFor(m),drill=idx('drill'),order=idx('order');
 const k=[tuning.join(","),root.label,m,drill,order,idx('zone')].join('/');
 if(k!==cachedPattern){cachedNotes=buildLine(patternFor(m,drill,order));cachedPattern=k}
 return cachedNotes
}
return {run, invalidateScale(){cachedPattern='';cachedNotes=undefined}}
})()
const current=()=>scales?run().slice(bar*4,bar*4+4):circleNotes()
function changed(d){return lesson===1&&modeSteps[previous][(d-1)%7]!==modeSteps[idx('mode')][(d-1)%7]}
