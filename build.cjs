const fs=require('node:fs')
const read=name=>fs.readFileSync('src/'+name,'utf8')
const {name,year,coffeeUrl}=JSON.parse(read('footer.json'))
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
if(coffeeUrl && new URL(coffeeUrl).protocol!=='https:')throw Error('Use an HTTPS support link')
const support=coffeeUrl?`<a href="${escapeHtml(coffeeUrl)}" target="_blank" rel="noopener noreferrer">Buy me a coffee <span aria-hidden="true" class="arrow">↗</span></a>`:''
const footer=`<footer id="credit"><span>© ${escapeHtml(year)} ${escapeHtml(name)}</span>${support}</footer>`
const icon=read('triadloop.svg').trim()
const mark='<img alt="TriadLoop" width="720" height="165" src="data:image/png;base64,'+fs.readFileSync("src/wordmark.png").toString("base64")+'">'
const embeddedIcons='<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,'+fs.readFileSync('src/favicon.png').toString('base64')+'">\n'+'<link rel="icon" sizes="any" type="image/svg+xml" href="data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64')+'">'
for(const ext of ['png','ico'])fs.copyFileSync('src/favicon.'+ext,'favicon.'+ext)
fs.writeFileSync('favicon.svg',icon)
const favicon=`<link rel="icon" href="./favicon.ico?v=1020" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/svg+xml" sizes="any" href="./favicon.svg?v=1020">
<link rel="icon" type="image/png" sizes="64x64" href="./favicon.png?v=1020">`
const html=read('template.html').replace('/* THEME */',read('fonts.css')+'\n'+read('theme.css')).replace('/* PALETTE */',read('palette.js'))
 .replace('/* HARMONY */',read('harmony.js')).replace('/* UI */',read('rhythm.js')+'\n'+read('groove.js')+'\n'+read('essential.js')).replace('<!-- OPTIONS -->',read('options.html')).replace('/* ESSENTIAL */',read('essential.css')+'\n'+read('mobile.css')+'\n'+read('display.css'))
 .replace('<!-- RHYTHM -->',read('rhythm.html'))
 .replaceAll('<!-- MARK -->',mark).replace('<!-- ICON -->',favicon)
 .replace('/* PORTABLE_ICONS */', JSON.stringify(embeddedIcons))
 .replace('/* PROGRESSION */',read('progression.js'))
 .replace('<!-- LOOPS -->',read('loops.html')).replace('/* LOOPS */',()=>read('loops.js')+'\n'+read('mode-picker.js'))
 .replace('/* DISPLAY */',()=>read('display.js')).replace('/* SIMPLE */',()=>read('simple.js')).replace('/* MOTION */',()=>read('motion.js')+'\n'+read('mobile.js'))
 .replace('<!-- FOOTER -->',()=>footer)
fs.writeFileSync('index.html',html)
const revision=require('node:crypto').createHash('sha256').update(html).digest('hex').slice(0,16)
fs.writeFileSync('sw.js',read('sw.js').replace('BUILD_ID',revision))
