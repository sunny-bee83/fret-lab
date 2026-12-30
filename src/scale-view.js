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
