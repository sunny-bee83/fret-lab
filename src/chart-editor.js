function editBar(){
 const i=idx('barEdit'),entry=edits[i],custom=Array.isArray(entry)
 $('override').value=custom?'Custom':entry||''
 $('compose').hidden=!custom
 if(!custom)return
 const c=chart[i],notes=chordNotes(c,c.tones.length===4?[1,3,5,7,8]:[1,3,5,8])
 $('compose').replaceChildren(...entry.map((degree,j)=>{
 const label=document.createElement('label'),menu=document.createElement('select')
 label.append('Beat '+(j+1),menu)
 notes.forEach(n=>menu.add(new Option(n.degree+' · '+n.name,n.d)))
 menu.value=degree;menu.onchange=()=>{entry[j]=+menu.value;render();savePrefs()}
 return label
 }))
}
function fillEditor(){
 $('chartInput').value=symbols()
 $('barEdit').replaceChildren(...chart.map((c,i)=>new Option((i+1)+' · '+c.symbol,i)))
 $('barEdit').selectedIndex=cursor;editBar()
}
function useChart(){
 const bars=parseChart($('chartInput').value)
 if(cadence())$('timing').selectedIndex=1
 if(bars.map(c=>c.symbol).join(' ')!==symbols()){
 clearRange();chart=bars;cursor=0;edits=[];$('keyOf').selectedIndex=0;$('song').selectedIndex=songs.length-1
 }
 fillEditor();render();savePrefs()
}
