const portableIcons=/* PORTABLE_ICONS */
const source='<!doctype html>'+document.documentElement.outerHTML.split('<script>')[0].replace(/<link rel="icon"[^>]*>/g,'').replace('</head>',portableIcons+'</head>');
const $=id=>document.getElementById(id),icons={sound:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',prev:'M5 5v14M19 5L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',play:'M6 4l13 8-13 8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(['play','pause','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
