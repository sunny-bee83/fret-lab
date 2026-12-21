const fs=require('node:fs')
const read=name=>fs.readFileSync('src/'+name,'utf8')
const {name,year,coffeeUrl}=JSON.parse(read('footer.json'))
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
if(coffeeUrl && new URL(coffeeUrl).protocol!=='https:')throw Error('Use an HTTPS support link')
const support=coffeeUrl?`<a href="${escapeHtml(coffeeUrl)}" target="_blank" rel="noopener noreferrer">Buy me a coffee <span aria-hidden="true" class="arrow">↗</span></a>`:''
const footer=`<footer id="credit"><span>© ${escapeHtml(year)} ${escapeHtml(name)}</span>${support}</footer>`
const icon=read('fret-lab.svg').trim()
const mark=icon.replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
const favicon='<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,'+fs.readFileSync('src/favicon.png').toString('base64')+'">\n'+'<link rel="icon" sizes="any" type="image/svg+xml" href="data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64')+'">'
const html=read('template.html').replace('/* THEME */',read('fonts.css')+'\n'+read('theme.css')).replace('/* PALETTE */',read('palette.js'))
 .replace('/* HARMONY */',read('harmony.js')).replace('/* UI */',read('rhythm.js')+'\n'+read('groove.js')+'\n'+read('essential.js')).replace('<!-- OPTIONS -->',read('options.html')).replace('/* ESSENTIAL */',read('essential.css'))
 .replace('<!-- RHYTHM -->',read('rhythm.html'))
 .replaceAll('<!-- MARK -->',mark).replace('<!-- ICON -->',favicon)
 .replace('<!-- FOOTER -->',()=>footer)
fs.writeFileSync('index.html',html)
const revision=require('node:crypto').createHash('sha256').update(html).digest('hex').slice(0,16)
fs.writeFileSync('sw.js',read('sw.js').replace('BUILD_ID',revision))
