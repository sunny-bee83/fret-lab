const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const html = fs.readFileSync('bass/triads/index.html', 'utf8')
const canonical = 'https://www.triadloop.com/bass/triads/'

test('Bass lesson is linked, canonical and included in the generated sitemap', () => {
  const home = fs.readFileSync('index.html', 'utf8')
  const lessons = fs.readFileSync('lessons/index.html', 'utf8')
  const footer = home.match(/<footer id="credit">([\s\S]*?)<\/footer>/)[1]
  assert.ok(footer.includes('<a href="/lessons/">Lessons</a>'))
  assert.doesNotMatch(home, /href="\/bass\/triads\/"/)
  assert.match(lessons, /href="\/bass\/triads\/"/)
  assert.match(html, /href="\/lessons\/"/)
  const library = 'https://www.triadloop.com/lessons/'
  assert.ok(lessons.includes('<link rel="canonical" href="' + library + '">'))
  assert.equal(fs.readFileSync('sitemap.xml','utf8').split('<loc>' + library + '</loc>').length, 2)
  assert.ok(html.includes('<link rel="canonical" href="' + canonical + '">'))
  const article = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(article.mainEntityOfPage, canonical)
  assert.equal(fs.readFileSync('sitemap.xml','utf8').split('<loc>' + canonical + '</loc>').length, 2)
})

test('Five exercise sections, diagram switches and in-page links resolve', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  assert.equal(ids.length, new Set(ids).size)
  for (let n = 1; n <= 5; n++) assert.ok(ids.includes('ex' + n))
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id)
  const switches = [...html.matchAll(/<label for="([^"]+)"/g)]
  assert.equal(switches.length, 6)
  for (const [, id] of switches) assert.ok(ids.includes(id), id)
})

test('Practice links keep all 12 keys, the four patterns and backing chords', () => {
  const patterns = {circle: new Set(), progression: new Set()}
  for (const [, raw] of html.matchAll(/href="([^"]*exercise=[^"]+)"/g)) {
    const url = new URL(raw.replaceAll('&amp;', '&'))
    const q = url.searchParams
    assert.equal(url.origin, 'https://www.triadloop.com')
    assert.equal(q.get('bpm'), '60')
    assert.equal(q.get('loop'), '')
    assert.equal(q.get('key'), 'C')
    const mode = q.get('exercise')
    if (mode === 'progression') assert.equal(q.get('chords'), 'C F G G')
    if (mode === 'progression' && q.has('edits')) {
      assert.equal(q.get('pattern'), 'Triad')
      assert.equal(q.get('start'), '0')
      assert.equal(q.get('bars'), '1')
      assert.equal(q.get('timing'), 'full-bars')
      assert.deepEqual(JSON.parse(q.get('edits')), ['Triad','Triad down','Triad','Triad down'])
      patterns.progression.add('Alternating directions')
    } else {
      patterns[mode].add(q.get('pattern'))
    }
  }
  assert.deepEqual(patterns.circle, new Set(['Triad','First inversion','Second inversion']))
  assert.deepEqual(patterns.progression, new Set(['Triad','Triad down','Up and down','Alternating directions','Chords only']))
})
