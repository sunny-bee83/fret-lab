const { assert, fs, html, roots, rhythm, wheelCode, chordTheory } = require('../fixtures/sources.cjs')
const simple=fs.readFileSync('src/simple.js','utf8')

// Minimal visual labels with meaningful accessible names, preserving circular order.
assert.doesNotMatch(html,/Up fifths|Down fifths|Choose chord|id="keyHint"/);
assert.match(html,/<select id="quality" aria-label="Chord type"/);
assert.doesNotMatch(fs.readFileSync('src/simple.js','utf8'),/appendControlLabel\((scaleButton|b),/);
const circleControls=fs.readFileSync('src/circle-loop.js','utf8');
new Function('assert',circleControls.slice(0,circleControls.indexOf('function selectArc('))+
 simple.slice(simple.indexOf('function svgPath('),simple.indexOf('function appendControlLabel('))+`
const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}},setAttribute(k,v){this[k]=v},querySelectorAll(){return []},insertAdjacentHTML(where,html){this.arcMarkup=html}});return nodes.get(id)};
let direction=1,pos=0,scales=false,studying=false;
const dir=()=>direction,ring=()=>0,qual=()=>0,symbol=i=>['C','G','D'][i];
loopUI();
assert.equal(circleNext(),1);
assert.match($('arcDir').innerHTML,/<svg/);
assert.doesNotMatch($('arcDir').innerHTML,/<span/);
assert.equal($('arcDir')['aria-label'],'Clockwise. Switch to counterclockwise');
direction=-1;
loopUI();
assert.equal(circleNext(),11);
assert.equal($('arcDir')['aria-label'],'Counterclockwise. Switch to clockwise');
assert.equal($('arcHint').textContent,'');
picking=true;anchor=null;loopUI();
assert.equal($('arcHint').textContent,'Tap first chord');
anchor=0;loopUI();
assert.equal($('arcHint').textContent,'Tap last chord');
picking=false;anchor=null;direction=1;arc=[0,1,2];loopUI();
assert.equal($('arcHint').textContent,'');
assert.equal(circleNext(),1);
assert.match($('circle').arcMarkup,/<path/);
pos=2;assert.equal(circleNext(),0);
console.log('Circle direction: icon only, accessible direction names, correct chord order and contextual instructions passed.');
`)(assert)


// No extra current-chord readout in the circle: selected sectors retain their labels.
new Function('assert',wheelCode+`
const node={innerHTML:'',setAttribute(){}},$=()=>node;
const roots='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),rings=[roots,roots,roots];
const ring=()=>0,qual=()=>0,four=()=>false,circleNext=()=>1,show=()=>true,paint=()=>['#fedcba','#111'],pos=0;
const symbol=(i,q)=>roots[i]+(q===1?'m':q===5?'°':'');
wheel();
assert.equal((node.innerHTML.match(/role="button"/g)||[]).length,36);
assert.match(node.innerHTML,/aria-pressed="true" aria-label="C"/);
assert.doesNotMatch(node.innerHTML,/<g text-anchor="middle">/);
console.log('Circle: all selectable chord cells preserved, no duplicate central readout.');
`)(assert)

const progressionRender=fs.readFileSync('src/progression.js','utf8').split('function progressionWheel(){')[1].split('\n}')[0]
new Function('assert',fs.readFileSync('src/palette.js','utf8')+wheelCode+'function progressionWheel(){'+progressionRender+'\n}\n'+`
const node={setAttribute(k,v){this[k]=v}},$=()=>node,show=()=>true
const keys='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),scaleKeys=keys,range=[],idx=()=>0
`+ 'const rings='+chordTheory+`
const qual=()=>0,four=()=>false,circleNext=()=>1,pos=0
const chart=[{pc:2,q:'m7',root:'D',symbol:'Dm7'},{pc:7,q:'7',root:'G',symbol:'G7'},{pc:0,q:'maj7',root:'C',symbol:'Cmaj7'}]
wheel()
const view=node.viewBox
let cursor
for(cursor=0;cursor<3;cursor++){
 progressionWheel()
 assert.equal(node.viewBox,view)
 assert.equal(node.innerHTML.split('role="button"').length-1,36)
 assert.equal(node.innerHTML.split('stroke-width="5"').length-1,36)
 assert.equal(node.innerHTML.split('aria-pressed="true"').length-1,1)
 assert.ok(node.innerHTML.includes('--pitch:'+paint(chart[cursor].root)[0]))
}
wheel();assert.equal(node.viewBox,view)
`)(assert)
console.log('Both wheels: matching viewBox, pitch rims and 36 sectors passed.')
