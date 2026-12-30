const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {compileFunction} = require('node:vm')
const source = name => readFileSync(join(__dirname, '../../src', name + '.js'), 'utf8')

test('Music calculations stay independent of browser and storage APIs', () => {
  for (const name of ['theory', 'harmony', 'palette', 'patterns']) {
    assert.doesNotMatch(source(name), /\b(document|window|localStorage|AudioContext)\b|\$\(/, name)
  }
})

test('Timer instances keep deadlines and wake locks private', () => {
  const factory = compileFunction(source('practice-timer') + `
    return {createPracticeTimer, deadline:typeof endTime, lock:typeof practiceWakeLock}
  `)()
  assert.equal(factory.deadline, 'undefined')
  assert.equal(factory.lock, 'undefined')
  const first = factory.createPracticeTimer()
  assert.deepEqual(Object.keys(first).sort(), ['clearPracticeTimer','initPracticeTimer','syncPracticeWakeLock'])
  assert.notEqual(first.clearPracticeTimer, factory.createPracticeTimer().clearPracticeTimer)
})

test('Scale cache reuses a line until the instrument changes or it is invalidated', () => {
  const load = compileFunction(require('../fixtures/music.cjs').source + `
    return {run, invalidateScale, tuning}
  `, ['$'])
  const session = load(() => ({selectedIndex:0, children:[]}))
  const initial = session.run()
  assert.ok(initial.length)
  assert.equal(session.run(),initial)
  session.invalidateScale()
  const rebuilt = session.run()
  assert.notEqual(rebuilt,initial)
  assert.deepEqual(rebuilt,initial)
  session.tuning.push(23)
  assert.notEqual(session.run(),rebuilt)
})
