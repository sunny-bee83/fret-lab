const { assert, fs, html, rhythm, chordTheory } = require('../fixtures/sources.cjs')

// V23: UI labels and progressive disclosure keep the underlying controls.
assert.match(html,/id="familyLabel"><span class="visuallyHidden">Scale type/)
assert.match(html,/id="shapeView" aria-pressed="false">Played shape/)
assert.match(html,/aria-labelledby="exerciseEdit exerciseName"/)
assert.match(html,/id="editModes" hidden/)
assert.match(html,/<section id="rhythmDetails" aria-label="Rhythm">/)
assert.match(html,/id="rhythmSummary" role="status" hidden>Quarter notes/)
assert.match(html,/id="pulseEditor" hidden/)
assert.ok(!fs.readFileSync('src/settings.css','utf8').includes('main #rhythmDetails,main #neckTools'))
assert.match(html,/<div id="practiceToolbar" role="group" aria-label="Exercise options" data-layout="chords">/)
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('.panel>#rhythmDetails,#coach'))
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('#scaleNav,#rhythmDetails,#scaleFields,#unified,#study'))
assert.ok(!fs.readFileSync('src/mobile.css','utf8').includes('header{display:none}'))
assert.ok(!fs.readFileSync('src/display.css','utf8').includes('header{display:none}'))
console.log('V23: explicit edit controls, single loop entry, visible rhythm selector, collapsed custom editor and playback timer visibility checked.')

// Value-only toolbar preserves the underlying musical selection and custom rhythm state.
const toolbarSource=fs.readFileSync('src/simple.js','utf8').split('function chordOptionLabel')[1].split("glyph($('editPulse')")[0]
new Function('assert','const keys="C G D A E B F♯ D♭ A♭ E♭ B♭ F".split(" ");const rings='+chordTheory+'function chordOptionLabel'+toolbarSource+`
let scales=false,studying=false,lesson=0,pos=0,customBars=null
const CUSTOM=10
const select=(names,index=0)=>({options:names.map(text=>({text,value:text})),selectedIndex:index,get selectedOptions(){return [this.options[this.selectedIndex]]},style:{setProperty(key,value){this[key]=value}}})
const controls={practiceToolbar:{dataset:{}},timingLabel:{hidden:true},quality:select(['Major','Minor','maj7','m7','7','Diminished','ø7','Augmented','Four triad sounds'],2),
rhythm:select(Array.from({length:11},(_,i)=>i===10?'Custom':i===4?'Straight eighths':'Preset '+i),10)}
for(const id of ['qualityField','patternField','modeLabel','drillField'])controls[id]={hidden:false}
for(const id of ['playPattern','mode','drill','timing','family','scaleKey','progression'])controls[id]=select(['Triads'])
const $=id=>controls[id]
const validRhythmBars=bars=>Array.isArray(bars)&&bars.length>0
const oldValues=controls.quality.options.map(o=>o.value)
syncPracticeToolbar()
assert.equal(controls.quality.selectedOptions[0].text,'Cmaj7')
assert.equal(controls.quality.options[1].text,'A minor')
assert.equal(controls.quality.options[6].text,'Bø7')
assert.deepEqual(controls.quality.options.map(o=>o.value),oldValues)
assert.equal(controls.quality.selectedIndex,2)
assert.equal(controls.qualityField.hidden,false)
assert.equal(controls.modeLabel.hidden,true)
assert.equal(controls.practiceToolbar.dataset.layout,'chords')
assert.equal(controls.rhythm.options[4].text,'Straight 8ths')
assert.equal(controls.rhythm.options[4].value,'Straight eighths')
for(pos=0;pos<12;pos++)for(let q=0;q<9;q++){assert.ok(chordOptionLabel(pos,q));if(q!==8)assert.ok(chordOptionLabel(pos,q).startsWith(rings[ring(q)][pos]))}
pos=1;customBars=[[],[]];syncPracticeToolbar()
assert.equal(controls.quality.selectedOptions[0].text,'Gmaj7')
assert.equal(controls.rhythm.selectedOptions[0].text,'Custom · 2 bars')
assert.equal(controls.rhythm.selectedOptions[0].value,'Custom')
assert.equal(controls.rhythm.selectedIndex,CUSTOM)
studying=true;syncPracticeToolbar()
assert.equal(controls.qualityField.hidden,true);assert.equal(controls.patternField.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'progression')
controls.timingLabel.hidden=false;syncPracticeToolbar();assert.equal(controls.practiceToolbar.dataset.layout,'cadence')
controls.timingLabel.hidden=true
studying=false;scales=true;syncPracticeToolbar()
assert.equal(controls.patternField.hidden,true);assert.equal(controls.drillField.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'scale')
lesson=2;syncPracticeToolbar();assert.equal(controls.modeLabel.hidden,false)
assert.equal(controls.practiceToolbar.dataset.layout,'mode')
`)(assert)
const toolbarCss=fs.readFileSync('src/ux-polish.css','utf8')
assert.ok(!toolbarCss.includes('--control-width'))
assert.ok(!toolbarSource.includes('style.setProperty'))
assert.match(toolbarCss,/container:practice \/ inline-size/)
assert.match(toolbarCss,/grid-template-areas:"quality pattern rhythm"/)
assert.match(toolbarCss,/grid-template-areas:"quality pattern" "rhythm rhythm"/)
assert.match(toolbarCss,/grid-template-columns:44px 44px/)
assert.match(toolbarCss,/@container practice \(max-width:279px\)/)
assert.match(toolbarCss,/@container practice \(min-width:550px\)/)
console.log('Stable grid toolbar: five practice contexts, fixed-width action tracks, responsive grid areas, option identifiers and custom rhythm selection passed.')

// Compact instrument panel: grouped outline, fixed-size secondary controls, no dead action slot.
assert.match(toolbarCss,/border:1px solid var\(--control-line\);border-radius:3px/)
assert.match(toolbarCss,/grid-template-columns:repeat\(3,44px\)/)
assert.match(toolbarCss,/grid-template-columns:repeat\(4,48px\)/)
assert.match(toolbarCss,/html\[data-theme=dark\] #exerciseControls\{--control-line:/)
assert.match(html,/id="editPulse" type="button" aria-label="Customize rhythm"/)
assert.ok(!fs.readFileSync('src/rhythm-editor.js','utf8').includes("hidden=r!==CUSTOM&&!rhythmDraft"))
console.log('Grouped control strip: visible outline in both themes, compact controls, custom rhythm shortcut and fixed grid preserved.')
