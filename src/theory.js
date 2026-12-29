let pos=0,shape=0,bar=0,beat=-1,running=false,countdown=0;
let triadIndex=0;const four=()=>idx('quality')===8,triads=[0,9,8,7];
const dir=()=>idx('direction')?1:-1,qual=()=>four()?triads[triadIndex]:idx('quality'),ex=()=>idx('exercise');
const rings=[keys,'A E B F♯ C♯ G♯ D♯ B♭ F C G D'.split(' '),'B F♯ C♯ G♯ D♯ A♯ E♯ C G D A E'.split(' ')];
const ring=q=>[0,1,0,1,0,2,2,0,0,0][q],pitch=(i,q)=>(7*i+[0,9,11][ring(q)])%12;
const symbol=(i,q=qual())=>rings[ring(q)][i]+['','m','maj7','m7','7','°','ø7','+','°','m'][q];
const seventh=q=>[2,3,4,6].includes(q);
function intervals(q){return [0,q===1||q===3||q===5||q===6||q===8||q===9?3:4,q===7?8:q===9?7:q>=5?6:7,...(seventh(q)?[q===2?11:10]:[])]}
function music(i,q,e,s,area=0){
 const pc=pitch(i,q),ch=intervals(q),steps=[0,2,ch[1],5,ch[2],9,ch[3]??(q===0?11:10)];return handPositionShape(sequence(pc,rings[ring(q)][i],steps,patterns[e===12?9+s:e][1].map(d=>q===7&&d===12&&pc===3&&!guitar&&tuning.length===4?5:d)),area)
}
function compactShape(notes,lowB=false){
 if(!notes.length)return notes
 const five=tuning.length===5
 let best=notes,bestCost=Infinity,bestWidth=Infinity,bestB=null,bestBCost=Infinity,bestBWidth=Infinity;
 // Score the complete phrase: keep repeated pitches on the same string/fret.
 const pitches=[...new Set(notes.map(n=>n.m))].sort((a,b)=>a-b)
 const choices=pitches.map(m=>tuning.map((t,string)=>({string,f:m-t})).filter(p=>p.f>=0&&p.f<=15))
 if(choices.some(a=>!a.length))return notes
 for(let half=0;half<=30;half++){
 const centre=half/2,points=new Map()
 for(const [i,m] of pitches.entries()){
 const pick=choices[i].reduce((a,b)=>Math.abs(a.f-centre)<=Math.abs(b.f-centre)?a:b)
 points.set(m,pick)
 }
 const picked=[...points.values()],fs=picked.map(p=>p.f),low=Math.min(...fs),high=Math.max(...fs)
 const width=high-low,bCount=five?picked.filter(p=>p.string===4).length:0
 // One fret of additional stretch costs more than the automatic low-B bonus.
 const cost=width*12+high*.35+(low===0?3:0)+fs.reduce((sum,f)=>sum+Math.abs(f-centre)*.15,0)-(bCount?4+Math.min(bCount,4)*.1:0)
 if(cost<bestCost){bestCost=cost;bestWidth=width;best=notes.map(n=>({...n,...points.get(n.m)}))}
 // In Low B practice, prefer the start note on B and use more B-string
 // pitches when the same compact position allows it.
 const practiceCost=cost-(points.get(notes[0].m).string===4?4:0)-Math.min(bCount,5)*1.25
 if(bCount&&practiceCost<bestBCost){bestBCost=practiceCost;bestBWidth=width;bestB=notes.map(n=>({...n,...points.get(n.m)}))}
 }
 // Dedicated practice may use an alternative compact hand position, but never
 // transpose the exercise or force an excessive reach merely to touch B.
 return five&&lowB&&bestB&&bestBWidth<=Math.max(5,bestWidth+1)?bestB:best
}
function handPositionShape(notes,area=0){
 if(!area||area===3)return compactShape(notes,area===3)
 const target=area===1?3:9
 return notes.map(n=>{
 const pick=tuning.map((t,string)=>({f:n.m-t,string})).filter(x=>x.f>=0&&x.f<=15).sort((a,b)=>Math.abs(a.f-target)-Math.abs(b.f-target))[0]
 return {...n,...pick}
 })
}
function sequence(pc,keyName,steps,pat){
 const base=tuning.at(-1),root=base+(pc-base%12+12)%12,letters='CDEFGAB';
 return pat.map(d=>{
 const j=(d-1)%7,interval=steps[j]+12*Math.floor((d-1)/7),m=root+interval,l=(letters.indexOf(keyName[0])+j)%7,a=(pc+interval-[0,2,4,5,7,9,11][l]+18)%12-6;
 const name=letters[l]+(a<0?'♭':'♯').repeat(Math.abs(a)),degree=(steps[j]<[0,2,4,5,7,9,11][j]?'♭':steps[j]>[0,2,4,5,7,9,11][j]?'♯':'')+d;
 const writtenOctave=(m-[0,2,4,5,7,9,11][l]-a)/12;
 const y=100-6*(writtenOctave*7+l-(guitar?30:18));
 const possible=tuning.map((t,string)=>({string,f:m-t})).filter(x=>x.f>=0&&x.f<=15);
 const target=Math.min(9,Math.max(2,root-base-2));
 possible.sort((x,y)=>Math.abs(x.f-target)-Math.abs(y.f-target));
 return {d,degree,name,m,y,...possible[0],color:paint(name)}
 })
}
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
let cachedPattern='',cachedNotes;
function run(){
 const m=idx('mode'),root=rootFor(m),drill=idx('drill'),order=idx('order');
 const k=[tuning.join(","),root.label,m,drill,order,idx('zone')].join('/');
 if(k!==cachedPattern){cachedNotes=buildLine(patternFor(m,drill,order));cachedPattern=k}
 return cachedNotes
}
const current=()=>scales?run().slice(bar*4,bar*4+4):circleNotes()
function changed(d){return lesson===1&&modeSteps[previous][(d-1)%7]!==modeSteps[idx('mode')][(d-1)%7]}
function setLesson(l){
 modeRange=[]
 let mode=idx('mode');
 if(l<2&&mode>=7)mode=mode===9?0:5
 if(families[l]&&!families[l].includes(mode))mode=families[l][0]
 if(l===0&&lesson!==0){parentKey=tonic;mode=0}
 lesson=l;$('mode').selectedIndex=mode;
 previous=mode===0?3:bright[(bright.indexOf(mode)+6)%7];
 $('modeLabel').hidden=l!==2;
 $('rootTitle').textContent=l===0?'Major key':'Root';
 $('lessonHint').textContent=['Same notes, different roots.','Same root, different notes.','','Harmonic and melodic minor.','Major and minor pentatonic.','Minor blues scale.'][l];
 $('family').value=String(l)

 $('cycle').replaceChildren(...(l===2?['Repeat root','Transpose up a fifth','Transpose down a fifth']:['Repeat this mode','All modes','All 7, then up a fifth','All 7, then down a fifth']).map(n=>new Option(n)));
 $('cycle').selectedIndex=l===2?0:1
 $('scaleKey').replaceChildren(...scaleKeys.map(k=>new Option(k+(l===0?' major':''))));
 $('prev').ariaLabel=l===2?'Previous root':'Previous mode';$('next').ariaLabel=l===2?'Next root':'Next mode';
}
function displayScale(){
 const mode=idx('mode'),r=rootFor(mode),steps=modeSteps[mode],ns=run();
 tonic=r.pc;$('scaleKey').selectedIndex=lesson===0?parentKey:tonic;
 $('drill').options[2].text=mode===9?'Sixth arpeggio':'Seventh arpeggio';
 $('modeName').textContent=r.label+' '+(lesson!==2?modes[mode]:mode===0?'Major':mode===5?'Natural minor':modes[mode]);
 $('modeChord').textContent='Chord · '+r.label+qualityName[mode];
 $('scaleHeading').textContent=lesson===0?scaleKeys[parentKey]+' major · Relative modes':r.label+' · '+$('family').selectedOptions[0].text;
 $('scaleRows').hidden=lesson===2;document.querySelector('.grid').classList.toggle('solo',lesson===2);
 if(lesson!==2){
 const active=document.activeElement?.closest('#scaleRows [data-mode]')?.dataset.mode
 $('scaleRows').innerHTML=modeList().map((m,i)=>{
 const rr=rootFor(m),notes=lineFor(rr.pc,rr.label,m,patternFor(m,0,0).slice(0,-1),0);
 return '<button data-mode="'+m+'" aria-pressed="'+(m===mode)+'"><span class="pickNumber" aria-hidden="true" hidden></span><strong>'+(lesson===0?'<em>'+roman[m]+'</em>':'')+rr.label+' '+modes[m]+'</strong><small>'+rr.label+qualityName[m]+'</small><div class="series">'+notes.map(n=>'<span style="--pitch:'+paint(n.name,!show(5))[0]+'" class="'+(m===mode&&changed(n.d)?'altered':'')+'">'+(show(1)?n.name:show(0)?n.degree:'·')+'</span>').join('')+'</div></button>'
 }).join('')
 if(active!==undefined)$('scaleRows').querySelector('[data-mode="'+active+'"]')?.focus({preventScroll:true})
 }
 let hint=lesson===0?'':lesson===2?'Tap a note to hear it.':'';
 if(lesson===1){
 const old=sequence(tonic,r.label,modeSteps[previous],degrees),now=sequence(tonic,r.label,steps,degrees);
 hint='From '+modes[previous]+' · '+now.filter(n=>changed(n.d)).map(n=>show(1)?old[n.d-1].name+' becomes '+n.name:old[n.d-1].degree+' becomes '+n.degree).join(', ');
 if(previous===mode)hint='Choose a different mode to compare notes.';else if(!show(1)&&!show(0))hint='Outlines mark the notes that changed.'
 }
 $('formula').textContent=hint;
}
