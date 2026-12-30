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
