const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const lesson=read('guitar/modes/index.html')
const origin='https://www.triadloop.com'
const path='/guitar/modes/'
test('Guitar modes is linked and indexed in the generated sitemap',()=>{
  assert.ok(read('lessons/index.html').includes('href="'+path+'"'))
  assert.ok(lesson.includes('rel="canonical" href="'+origin+path+'"'))
  assert.equal(read('sitemap.xml').split('<loc>'+origin+path+'</loc>').length,2)
})
test('All five loops keep C as home and preserve the selected mode order',()=>{
  const loops=['ionian,aeolian','ionian,lydian,mixolydian','aeolian,dorian,phrygian','phrygian,locrian','lydian,ionian,mixolydian,dorian,aeolian,phrygian,locrian']
  const urls=Array.from(lesson.matchAll(/href="([^"]*exercise=[^"]+)"/g),m=>new URL(m[1].replaceAll('&amp;','&'),origin))
  assert.equal(urls.length,6)
  const intro=urls.shift()
  assert.equal(intro.origin,origin)
  assert.equal(intro.hash,'#scales')
  for(const [key,value] of Object.entries({exercise:'scale',family:'relative',key:'C',mode:'ionian',loop:'ionian,dorian',backing:'chord-first',instrument:'guitar',bpm:'60',cycle:'repeat'})){
    assert.deepEqual(intro.searchParams.getAll(key),[value])
  }
  urls.forEach((url,i)=>{
    assert.equal(url.origin,origin)
    assert.equal(url.pathname,'/')
    assert.equal(url.hash,'#scales')
    const expected={instrument:'guitar',exercise:'scale',key:'C',bpm:'60',family:'parallel',pattern:'full-scale',direction:'up-down',cycle:'repeat',backing:'scale-only',natural:'0',once:'0',mode:loops[i].split(',')[0],loop:loops[i]}
    for(const [key,value] of Object.entries(expected))assert.deepEqual(url.searchParams.getAll(key),[value])
  })
})
test('All seven fretboards match standard guitar tuning and the brightness sequence',()=>{
  const shapes=JSON.parse(lesson.match(/const shapes=(.*);/)[1])
  const offsets=[52,47,43,38,33,28]
  const names=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']
  const expected=[0,2,4,6,7,9,11,12]
  const degrees=[3,6,2,5,1,4]
  for(const [i,mode] of ['Lydian','Ionian','Mixolydian','Dorian','Aeolian','Phrygian','Locrian'].entries()){
    if(i)expected[degrees[i-1]]--
    assert.equal(shapes[mode].length,8)
    shapes[mode].forEach(([n,r,f],j)=>{
      assert.equal(offsets[r]+f,36+expected[j])
      assert.equal(n,mode==='Lydian'&&j===3?'F♯':names[expected[j]%12])
    })
  }
})
test('Minor shapes use the fifth-string root box and fit the displayed frets',()=>{
  const shapes=JSON.parse(lesson.match(/const shapes=(.*);/)[1])
  assert.deepEqual(shapes.Aeolian.map(n=>n.slice(1)),[[4,3],[4,5],[4,6],[3,3],[3,5],[3,6],[2,3],[2,5]])
  assert.deepEqual([...lesson.matchAll(/y="250"[^>]*>(\d+)</g)].map(m=>Number(m[1])),[2,3,4,5,6])
  for(const [mode,notes] of Object.entries(shapes)){
    const frets=notes.map(n=>n[2])
    assert.ok(frets.every(f=>f>=2&&f<=6))
    assert.ok(Math.max(...frets)-Math.min(...frets)<=(mode==='Dorian'?4:3))
    for(let i=1;i<notes.length;i++)assert.ok(Math.abs(frets[i]-frets[i-1])<=3)
  }
})
