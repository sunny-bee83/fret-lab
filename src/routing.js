function applyView(){
 const view=$('visual').value
 notationOnly=view==='notation'
 guitar=view==='guitar'||notationOnly
 tuning.splice(0,tuning.length,...(guitar?[64,59,55,50,45,40]:view==='bass5'?[43,38,33,28,23]:[43,38,33,28]))
 invalidateScale()
}
function demoName(){
 $('demo').textContent=$('voice').selectedOptions[0].text+' demo'
}
$('voice').onchange=demoName
function route(){
 materialPass=0;
 const shared=readSharedRoute()
 restoreSettings()
 endDraft();resetPass();once=false;modeRange=[]
 setFocus(false,false)
 pause();bar=shape=0;beat=-1;stage='demo';leadBeat=0
 const [first,second]=location.hash.slice(1).split('/')
 const old=!shared&&['bass','guitar'].includes(first)
 let practice=shared?(shared.type==='phrase'?'phrases':shared.type==='scale'?'scales':shared.type==='progression'?'harmony':'circle'):(old?second:first==='home'?'':first)||pref().tab||'scales'
 if(practice==='phrases'||practice==='home')practice='circle'
 const lessonGuitar=shared?.instrument==='guitar'
 const view=lessonGuitar?'guitar':old?first:prefs.visual||legacyView
 $('visual').value=view
 applyView()
 $('voice').value=lessonGuitar?'guitar':prefs.voice||(view==='guitar'?'guitar':'bass')
 demoName()
 scales=practice==='scales'
 studying=shared?shared.type==='progression':['lessons','harmony','progressions'].includes(practice)
 try{history.replaceState(null,'',scales?'#scales':studying?'#progressions':'#circle')}catch{} // sandboxed previews (about:srcdoc) block URL changes
 clearRange()
 cursor=0;restore();if(shared&&shared.type!=='phrase')applySharedExercise(shared)
 document.body.classList.toggle('training',studying)

 $('study').hidden=$('coach').hidden=!studying
 $('now').hidden=scales;$('insight').open=false
 for(const id of ['backing','echo'])$(id).parentNode.hidden=!scales
 $('direction').parentNode.hidden=true
 $('demo').disabled=false
 for(const id of ['bass','piano','click','drums'])$(id).value=prefs.levels?.[id]??$(id).defaultValue
 $('circleLink').href=(studying||scales&&pref().progressionOn)?'#progressions':'#circle';$('scaleLink').href='#scales'
 $('circleLink').setAttribute('aria-current',!scales?'page':'false');$('scaleLink').setAttribute('aria-current',scales?'page':'false');
 $('scaleCard').hidden=$('scaleFields').hidden=!scales;$('circle').toggleAttribute('hidden',scales);$('chordFields').hidden=scales||studying;
 $('bars').parentNode.hidden=scales;
 $('prev').ariaLabel=scales?'Previous root':'Previous chord';$('next').ariaLabel=scales?'Next root':'Next chord';
 $('scaleNav').hidden=$('nowScale').hidden=!scales;document.querySelector('.grid').classList.toggle('learning',scales);document.querySelector('.grid').classList.toggle('solo',scales&&lesson===2);
 if(scales){$('prev').ariaLabel=lesson===2?'Previous root':'Previous mode';$('next').ariaLabel=lesson===2?'Next root':'Next mode'}
 document.body.classList.toggle('mono',!show(5));
 document.title=scales?'TriadLoop | Bass & Guitar Scales and Modes':'TriadLoop | Interactive Music Theory Practice for Bass & Guitar';
 phraseRoute(false,null);render();savePrefs();window.scrollTo(0,0);if(typeof analyticsPage==="function")analyticsPage()
}
