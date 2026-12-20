// Bundle locally so the website and its saved offline copy use the same resources.
const fs=require('node:fs')
const read=name=>fs.readFileSync('src/'+name,'utf8')
const html=read('template.html').replace('<!-- RESEARCH -->',read('roadmap.html')).replace('/* THEME */',read('fonts.css')+'\n'+read('theme.css')).replace('/* PALETTE */',read('palette.js'))
fs.writeFileSync('index.html',html)
