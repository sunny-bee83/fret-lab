const fs=require('node:fs')
const read=name=>fs.readFileSync('src/'+name,'utf8')
const {name,year,coffeeUrl}=JSON.parse(read('footer.json'))
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
if(coffeeUrl && new URL(coffeeUrl).protocol!=='https:')throw Error('Use an HTTPS support link')
const support=coffeeUrl?`<a href="${escapeHtml(coffeeUrl)}" target="_blank" rel="noopener noreferrer">Buy me a coffee <span aria-hidden="true" class="arrow">↗</span></a>`:''
const footer=`<footer id="credit"><span>© ${escapeHtml(year)} ${escapeHtml(name)}</span><a href="mailto:support@triadloop.com">support@triadloop.com</a>${support}<button id="analyticsSettings" type="button" hidden>Privacy &amp; analytics</button></footer>`
const icon=read('triadloop.svg').trim()
const mark='<img alt="TriadLoop" width="720" height="165" src="data:image/png;base64,'+fs.readFileSync("src/wordmark.png").toString("base64")+'">'
const embeddedIcons='<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,'+fs.readFileSync('src/favicon.png').toString('base64')+'">\n'+'<link rel="icon" sizes="any" type="image/svg+xml" href="data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64')+'">'
for(const ext of ['png','ico'])fs.copyFileSync('src/favicon.'+ext,'favicon.'+ext)
fs.writeFileSync('favicon.svg',icon)
const favicon=`<link rel="icon" href="./favicon.ico?v=1020" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/svg+xml" sizes="any" href="./favicon.svg?v=1020">
<link rel="icon" type="image/png" sizes="64x64" href="./favicon.png?v=1020">`
// Dark theme is derived from the light CSS: neutrals and pale tints flip lightness, accents stay.
const flip=c=>{let h=c==='white'?'fff':c.slice(1),a=''
 if(h.length<6){a=h.slice(3);h=h.slice(0,3).replace(/./g,'$&$&')}else{a=h.slice(6);h=h.slice(0,6)}
 const v=h.match(/../g).map(x=>parseInt(x,16)),hi=Math.max(...v),lo=Math.min(...v),l=(hi+lo)/510
 if(hi-lo>80&&l<.75)return c
 const shift=(1-l)*.86+.07-l
 return '#'+v.map(x=>Math.max(0,Math.min(255,Math.round(x+shift*255))).toString(16).padStart(2,'0')).join('')+(a.length===1?a+a:a)}
const darken=css=>[...css.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([,sel,body])=>{
 const out=body.split(';').filter(d=>/^\s*(--[\w-]+|color|background(-color)?|border[\w-]*|fill|stroke|outline[\w-]*)\s*:/.test(d)&&/#[0-9a-f]{3,8}\b|\bwhite\b|var\(|transparent|:\s*(none|inherit|currentColor)/i.test(d)).map(d=>d.replace(/#[0-9a-f]{3,8}\b|\bwhite\b(?!-)/gi,flip))
 if(!out.length||sel.includes('@'))return ''
 return sel.split(/,(?![^(]*\))/).map(s=>{s=s.trim();return s===':root'?'html[data-theme=dark]':'html[data-theme=dark] '+s}).join(',')+'{'+out.join(';')+'}'}).join('\n')
const light=[read('template.html').match(/<style>([\s\S]*?)<\/style>/)[1],...['theme.css','essential.css','mobile.css','display.css'].map(read)].join('\n')
const dark='@media screen{html[data-theme=dark]{color-scheme:dark}\n'+darken(light)+'html[data-theme=dark] .brand img{filter:invert(1) hue-rotate(180deg)}}\n#clockReadout,#themeToggle{font-size:13px;width:auto;padding:0 8px}\n#themeToggle{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px}\n@media(prefers-reduced-motion:no-preference){.theming *{transition:background-color .2s,color .2s,border-color .2s!important}}'
const html=read('template.html').replace('/* THEME */',read('fonts.css')+'\n'+read('theme.css')).replace('/* PALETTE */',read('palette.js'))
 .replace('/* HARMONY */',read('harmony.js')).replace('/* UI */',read('rhythm.js')+'\n'+read('groove.js')+'\n'+read('essential.js')).replace('<!-- OPTIONS -->',read('options.html')).replace('/* ESSENTIAL */',read('essential.css')+'\n'+read('mobile.css')+'\n'+read('display.css')+'\n'+dark)
 .replace('<!-- RHYTHM -->',read('rhythm.html'))
 .replaceAll('<!-- MARK -->',mark).replace('<!-- ICON -->',favicon)
 .replace('/* PORTABLE_ICONS */', JSON.stringify(embeddedIcons))
 .replace('/* PROGRESSION */',read('progression.js'))
 .replace('<!-- LOOPS -->',read('loops.html')).replace('/* LOOPS */',()=>read('loops.js')+'\n'+read('mode-picker.js'))
 .replace('/* DISPLAY */',()=>read('display.js')).replace('/* SHARE */',()=>read('share.js')).replace('/* SIMPLE */',()=>read('simple.js')).replace('/* MOTION */',()=>read('motion.js')+'\n'+read('mobile.js'))
 .replace('<!-- FOOTER -->',()=>footer).replace('<!-- ANALYTICS OPERATOR -->',()=>escapeHtml(name)).replace('/* ANALYTICS */',()=>read('analytics.js'))
fs.writeFileSync('index.html',html)
const revision=require('node:crypto').createHash('sha256').update(html).digest('hex').slice(0,16)
fs.writeFileSync('sw.js',read('sw.js').replace('BUILD_ID',revision))
