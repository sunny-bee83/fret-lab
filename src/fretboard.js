function wheel(){
 $('circle').setAttribute('viewBox','-213 -213 426 426')
 const xy=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)].join(' ');let html='';
 const active=ring(qual()),next=circleNext();

 for(let row=0;row<3;row++){
 const q=active===row?(four()?0:qual()):[0,1,5][row],outer=[198,151,108][row],inner=[152,109,68][row];
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6,b=a-.260,c=a+.260,sel=i===pos&&active===row,label=symbol(i,q);
 const [ringColor,ink]=paint(rings[row][i],!show(5));
 const fill=sel?ringColor:'#fbfaf7',type=sel?ink:'#121210';
 const root=rings[row][i],suffix=label.slice(root.length)
 const split=['maj7','m7','ø7'].includes(suffix)
 const size=split?[18,17,16][row]:Math.min([22,20,17][row],label.length>2?16:22)
 const caption=split?'<tspan x="0" y="-6">'+root+'</tspan><tspan x="0" y="8" font-size="'+(suffix==='maj7'?12:13)+'">'+suffix+'</tspan>':label
 html+='<g tabindex="'+(sel?0:-1)+'" role="button" aria-pressed="'+sel+'" aria-label="'+label+'" data-i="'+i+'" data-row="'+row+'" data-q="'+q+'" fill="'+type+'"><path stroke="'+(sel?'#121210':'#b5b4ac')+'" stroke-width="'+(sel?2:0.8)+'" fill="'+fill+'" d="M'+xy(outer,b)+' A'+outer+' '+outer+' 0 0 1 '+xy(outer,c)+' L'+xy(inner,c)+' A'+inner+' '+inner+' 0 0 0 '+xy(inner,b)+'Z"/><path fill="none" stroke="'+(sel?ink:ringColor)+'" stroke-width="5" d="M'+xy(outer-4,b+.017)+' A'+(outer-4)+' '+(outer-4)+' 0 0 1 '+xy(outer-4,c-.017)+'"/><text text-anchor="middle" dominant-baseline="central" font-size="'+size+'" font-weight="700" transform="translate('+xy((outer+inner)/2-2,a)+')">'+caption+'</text></g>'
 }}
 // The current/next chord cue already displays the selected chord.
 $('circle').innerHTML=html;
}
function style(n){
 const [fill,ink]=paint(n.name,!show(5));
 return "--pitch:"+fill+";background:"+fill+';color:'+ink
}
$('legend').innerHTML=Object.keys(palette).map(name=>'<b style="'+style({name})+'">'+name+'</b>').join('')

// Position markers sit between two strings: one dot, or two at the 12th fret.
function inlay(f,r){
 const rows=f===12?(guitar?[1,3]:tuning.length===5?[0,3]:[0,2]):[3,5,7,9,15].includes(f)?[guitar||tuning.length===5?2:1]:[];
 return rows.includes(r)?' inlay':'';
}

let lastNeckNotes=null,lastNeckWidth=0;
function neckBands(last,width){
 const capacity=Math.max(4,Math.floor((width-24)/30));
 const total=last+1,bands=Math.ceil(total/capacity),perBand=Math.ceil(total/bands);
 return Array.from({length:bands},(_,i)=>[i*perBand,Math.min(last,(i+1)*perBand-1)]);
}
function renderNeck(ns){
 lastNeckNotes=ns;
 const shaped=false;
 $('shapeView').parentNode.hidden=!ns.length;
 $('shapeView').disabled=!ns.length;
 $('neckTools').hidden=true;$('zoneWrap').hidden=true;
 const z=0,lo=0;
 $('zoneHint').hidden=!show(2)||!z||!ns.some(n=>n.f<lo||n.f>lo+7);
 // Cover the usual first 15 frets; never omit a fret the exercise actually uses.
 const last=Math.max(12,...ns.map(n=>n.f).filter(Number.isFinite));
 const tones=scales?buildLine(patternFor(idx('mode'),0,0)):!ns.length?music(pos,qual(),seventh(qual())?14:0,0):ns;
 const el=$('neck');
 const previous=el.querySelector('button[tabindex="0"]')
 const restore=previous&&previous===document.activeElement
 const selectedString=Math.min(tuning.length-1,Number(previous?.dataset.string)||0)
 const selectedFret=Math.min(last,Number(previous?.dataset.fret)||0)
 el.dataset.lastFret=last
 lastNeckWidth=el.clientWidth||$('fret').clientWidth||Math.max(240,window.innerWidth-32);
 let neck='';
 for(const [first,end] of neckBands(last,lastNeckWidth)){
  const cols=end-first+1;
  neck+='<div class="neckBand" role="group" aria-label="Frets '+first+' to '+end+'" style="--fret-count:'+cols+'">';
  tuning.forEach((t,r)=>{
   const str=stringLabel(r);neck+='<b>'+str+'</b>';
   for(let f=first;f<=end;f++){
    const here=x=>x.f===f&&x.string===r;
    const n=shaped?ns.find(here):tones.find(x=>(x.m-t-f)%12===0);
    const active=ns.map((x,i)=>here(x)?i:'').join(' ');
    const inside=z&&f>=lo&&f<=lo+7;
    neck+='<button class="cell '+(inside?'inZone ':'')+(!f?'open ':'')+inlay(f,r)+'" style="--th:'+(guitar?1+r*.65:2+r*.8)+'px" data-string="'+r+'" data-fret="'+f+'" tabindex="'+(r===selectedString&&f===selectedFret?0:-1)+'" data-m="'+(t+f)+'" data-beats="'+active+'" aria-label="'+str+' string fret '+f+(n?', '+n.name:'')+'">'+(n?'<i class="'+(scales&&changed(n.d)?'altered':'')+'" style="'+style(n)+'">'+(show(1)?noteLabel(n.name):show(0)?n.degree:'•')+'</i>':'')+'</button>';
   }
  });
  neck+='<b></b>'+Array.from({length:cols},(_,i)=>'<div class="num">'+(first+i)+'</div>').join('')+'</div>';
 }
 el.classList.toggle('bass',!guitar);
 el.classList.toggle('bass5',!guitar&&tuning.length===5);
 el.innerHTML=neck;
 if(restore)el.querySelector('button[tabindex="0"]')?.focus({preventScroll:true})
}
