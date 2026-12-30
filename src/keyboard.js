// One Tab stop for the wheel. Navigation does not transpose or play a chord.
function wheelDestination(row, column, key) {
 switch (key) {
  case 'ArrowRight': return [row, (column + 1) % 12]
  case 'ArrowLeft': return [row, (column + 11) % 12]
  case 'ArrowUp': return [Math.max(0, row - 1), column]
  case 'ArrowDown': return [Math.min(2, row + 1), column]
  case 'Home': return [row, 0]
  case 'End': return [row, 11]
  default: return null
 }
}

function installWheelKeyboard(wheel) {
 // A focus listener on the SVG can make #circle take focus on URL navigation.
 wheel.parentElement.addEventListener('focusin', event => {
  if (!wheel.contains(event.target)) return
  const cell = event.target.closest('g[data-i]')
  if (!cell) return
  const previous = wheel.querySelector('g[tabindex="0"]')
  if (previous === cell) return
  previous?.setAttribute('tabindex','-1')
  cell.setAttribute('tabindex','0')
 })
 wheel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const cell = event.target.closest('g[data-i]')
  if (!cell) return
  if (event.key === 'Enter' || event.key === ' ') {
   event.preventDefault()
   if (!event.repeat) choose(event)
   return
  }
  const next = wheelDestination(+cell.dataset.row, +cell.dataset.i, event.key)
  if (!next) return
  event.preventDefault()
  wheel.querySelector('g[data-row="'+next[0]+'"][data-i="'+next[1]+'"]')?.focus({preventScroll:true})
 })
}

function installFretKeyboard(neck) {
 neck.addEventListener('focusin', event => {
  const cell=event.target.closest('button[data-fret]')
  if(!cell)return
  const old=neck.querySelector('button[tabindex="0"]')
  if(old===cell)return
  old?.setAttribute('tabindex','-1')
  cell.tabIndex=0
 })
 neck.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
  const cell=event.target.closest('button[data-fret]')
  if(!cell)return
  let row=+cell.dataset.string, fret=+cell.dataset.fret
  switch(event.key){
   case 'ArrowLeft': fret--;break
   case 'ArrowRight': fret++;break
   case 'ArrowDown': row++;break
   case 'ArrowUp': row--;break
   case 'Home': fret=0;break
   case 'End': fret=+neck.dataset.lastFret;break
   default:return
  }
  event.preventDefault()
  neck.querySelector('[data-string="'+row+'"][data-fret="'+fret+'"]')?.focus()
 })
}
