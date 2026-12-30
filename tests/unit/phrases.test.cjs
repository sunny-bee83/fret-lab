const { assert, fs, html, lib } = require('../fixtures/sources.cjs')
const shareSource=fs.readFileSync('src/share.js','utf8')

// The current release retains the phrase library even while its unfinished tab is hidden.
// Validate the provided material across all supported keys/instruments, not just the tab label.
const phraseCode=fs.readFileSync('src/phrases.js','utf8');
new Function('assert',lib+phraseCode.slice(0,phraseCode.indexOf('function phraseSelect('))+shareSource.slice(0,shareSource.indexOf('let sharePlayOrigin='))+`
assert.equal(phraseLibrary.length,4);
let checked=0;
for(const [label,strings] of [
 ['bass',[43,38,33,28]],['bass5',[43,38,33,28,23]],['guitar',[64,59,55,50,45,40]]
]){
 guitar=label==='guitar';tuning.splice(0,tuning.length,...strings);
 for(let i=0;i<phraseLibrary.length;i++)for(let key=0;key<12;key++){
  const p=phraseLibrary[i];
  phraseIndex=i;phraseKey=key;
  const material=phraseParts();
  assert.equal(material.bars.length,p.bars.length);
  assert.equal(material.notes.length,p.bars.flat().length);
  for(const [barIndex,bar] of material.bars.entries()){
   let end=0;
   for(const event of bar){
    assert.ok(event.t>=end && event.t+event.length<=p.beats*4);
    end=event.t+event.length;
    assert.equal(strings[event.n.string]+event.n.f,event.n.m);
    assert.ok(event.n.f>=0&&event.n.f<=15);
   }
   const harmony=phraseHarmony(p,key,barIndex);
   assert.equal(harmony.reduce((n,c)=>n+c.length,0),p.beats);
  }
  const shared={type:'phrase',phrase:i,key,bpm:p.bpm};
  const url=new URL(sharedExerciseURL(shared));
  assert.equal(url.hash,'#phrases');
  assert.deepEqual(decodeSharedExercise(url.search),shared);
  checked++;
 }
}
assert.deepEqual([0,3,4,7,8,11].map(phrasePageStart),[0,0,4,4,8,8]);
console.log('Phrases: '+checked+' key/instrument combinations, measure timing, playable fingerings, harmony, pagination and URL encoding passed.');
`)(assert)
assert.match(html,/id="phraseLink" hidden aria-hidden="true"/);
assert.ok(html.includes('id="phrasePage"'));
assert.ok(html.includes('id="globalSoundOpen"'));
assert.ok(html.includes('id="globalHelpOpen"'));
assert.ok(html.includes('id="circleLink" href="#circle">Chords &amp; Progressions</a>'))
assert.ok(!html.includes('id="progressionLink"'))
assert.match(html,/id="ux-v3-polish"/);
assert.match(html,/id="darkTheme294"/);
