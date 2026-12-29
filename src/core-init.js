const portableIcons=/* PORTABLE_ICONS */
const source='<!doctype html>'+document.documentElement.outerHTML.split('<script>')[0].replace(/<link rel="icon"[^>]*>/g,'').replace('</head>',portableIcons+'</head>');
const $=id=>document.getElementById(id),icons={sound:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',prev:'M5 5v14M19 5L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',play:'M6 4l13 8-13 8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(['play','pause','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const keys='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),patterns=[
['Triad up',[1,3,5,8]],['Triad down',[8,5,3,1]],['Up and down',[1,3,5,3]],['Root only',[1,1,1,1]],['Fifth only',[5,5,5,5]],['Third only',[3,3,3,3]],['Hear the fifth',[1,5,1,5]],['Root + third',[1,3,1,3]],['Roots & octaves',[1,8,1,8]],['Root position',[1,3,5,8]],['1st inversion',[3,5,8,10]],['2nd inversion',[5,8,10,12]],['All inversions',[]],['Root, third, seventh',[1,3,7,3]],['Seventh up',[1,3,5,7]],['Seventh down',[7,5,3,1]],['Guide tones',[3,7,3,7]],['Jazz 1–2–3–5',[1,2,3,5]],['Root return',[1,3,5,1]],['Broken triad',[1,5,8,3]],['Alternate',[1,5,3,5]],['Chords only',[]]]
patterns.forEach(([n])=>$('exercise').add(new Option(n)))
const idx=id=>{const i=$(id).selectedIndex;return (id==='area'||id==='zone')&&(notationOnly||tuning.length!==5&&(id==='area'?i===3:i===4))?0:i},pressed=b=>b.getAttribute('aria-pressed')==='true',views=[...$('views').children],show=i=>i===5?true:notationOnly&&i>=2&&i<=4?i===4:(i===1&&fixedDo)||pressed(views[i]),tuning=[43,38,33,28];
// Strings are displayed high to low. Both bass profiles use bass notation.
const stringLabel=r=>(guitar?"eBGDAE":tuning.length===5?"GDAEB":"GDAE")[r];
