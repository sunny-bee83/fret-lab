const idx=id=>{const i=$(id).selectedIndex;return (id==='area'||id==='zone')&&(notationOnly||tuning.length!==5&&(id==='area'?i===3:i===4))?0:i},pressed=b=>b.getAttribute('aria-pressed')==='true',views=[...$('views').children],show=i=>i===5?true:notationOnly&&i>=2&&i<=4?i===4:(i===1&&fixedDo)||pressed(views[i]),tuning=[43,38,33,28];
// Strings are displayed high to low. Both bass profiles use bass notation.
const stringLabel=r=>(guitar?"eBGDAE":tuning.length===5?"GDAEB":"GDAE")[r];
