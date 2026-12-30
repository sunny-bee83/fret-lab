process.chdir(require('node:path').resolve(__dirname, '../..'))
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8'),script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const portableIcons='))
const lib=script.slice(script.indexOf('const keys='),script.indexOf('patterns.forEach'))+script.slice(script.indexOf('const idx='),script.indexOf('function wheel')).replace("views=[...$('views').children]","views=[]")
const player=script.slice(script.indexOf('function nextMode('),script.indexOf('function tick()'))
const ui=fs.readFileSync('src/essential.js','utf8')
const roots='let materialPass=0;'+ui.slice(ui.indexOf('let studying'),ui.indexOf('const symbols='))
const quarterCode=script.slice(script.indexOf('function quarterPlan('),script.indexOf('function scaleTick('))
const tick=quarterCode+ui.slice(ui.indexOf('function studyTick'),ui.indexOf('function editBar'))
const rhythm=fs.readFileSync('src/rhythm.js','utf8')
const extract=(a,b)=>rhythm.slice(rhythm.indexOf(a),b?rhythm.indexOf(b,rhythm.indexOf(a)):undefined)
const picker=fs.readFileSync('src/mode-picker.js','utf8')
const helpers=picker.slice(picker.indexOf('function orderedModes'),picker.indexOf('function restoreModes'))
const displayCode=fs.readFileSync('src/display.js','utf8')
const practiceTimerCode=fs.readFileSync('src/essential.js','utf8')
const v25Plan=extract('const rhythms=','function resetClock')+
 extract('function rhythmPlan','function phraseNotes')+
 extract('function scheduleRhythm','function rhythmHighlight')+
 extract('const durationName=','function rhythmScore')
const wheelCode=fs.readFileSync('src/fretboard.js','utf8').split('function style(n)')[0];
const chordTheory=fs.readFileSync('src/theory.js','utf8').split('const rings=')[1].split('const seventh=')[0]

module.exports = { assert, fs, html, script, lib, player, ui, roots, quarterCode, tick, rhythm, extract, picker, helpers, displayCode, practiceTimerCode, v25Plan, wheelCode, chordTheory }
