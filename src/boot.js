if(!location.hash)location.hash="#circle";
initPhrases()
$('advancedSound').onclick=()=>$('audioSettings').click();$('advancedView').onclick=()=>openSettings(true);
initEssential()
observeNeckSize()

// Keep fixed-player reservation accurate and fit the wheel above it when space allows.
// Keep a readable minimum: on very short screens normal page scrolling remains available.
function wheelFit(available,top,dock){return Math.max(300,Math.min(423,Math.floor(available-top-dock-12)))}
function refreshPracticeLayout(){
 const dock=$('dock'),circle=$('circle')
 const height=Math.ceil(dock.getBoundingClientRect().height)
 if(height)document.documentElement.style.setProperty('--measured-dock',height+'px')
 if(circle.getClientRects().length&&circle.closest('main')){
  const top=circle.getBoundingClientRect().top+window.scrollY
  const fit=wheelFit(window.innerHeight,top,height)
  const value=fit+'px'
  if(circle.style.getPropertyValue('--wheel-fit')!==value)circle.style.setProperty('--wheel-fit',value)
 }
}
let layoutFrame=0
function schedulePracticeLayout(){
 if(layoutFrame)return
 layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;refreshPracticeLayout()})
}
window.addEventListener('resize',schedulePracticeLayout)
window.addEventListener('hashchange',schedulePracticeLayout)
if(typeof ResizeObserver!=='undefined'){
 const layoutObserver=new ResizeObserver(schedulePracticeLayout)
 for(const el of [$('dock'),$('circle'),$('referencePanel'),$('quickStart'),document.querySelector('header'),document.querySelector('main')])if(el)layoutObserver.observe(el)
}
document.fonts?.ready.then(schedulePracticeLayout)
schedulePracticeLayout()

// Analytics disabled in the private preview.
