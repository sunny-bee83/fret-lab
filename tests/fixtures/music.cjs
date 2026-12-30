// Load complete classic scripts in browser order, without booting the UI.
// Each call creates independent tuning, instrument state and color cache.
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { compileFunction } = require('node:vm')
const files = ['patterns', 'selectors', 'palette', 'session', 'theory', 'scales', 'harmony']
const source = files.map(name =>
  readFileSync(join(__dirname, '../../src', name + '.js'), 'utf8')
).join('\n')

const instantiate = compileFunction(source + `
return {
  music, patterns, pitch, intervals, scaleRun, tuning, compactShape,
  paint, palette, luminance, parseChart, lessonBar, transposeChart,
  songs, flats, sharps, chordsDB, figures, naturalPC, triads,
  lineFor, patternFor, validLine, scaleKeys, relative, sequence,
  modeSteps, degrees, major,
  setGuitar(value) { guitar = value }
}
`, ['$', 'prefs'], { filename: 'triadloop-music.js' })

function createMusic() {
  return instantiate(id => {
    if (id === 'views') return { children: [] }
    throw new Error('Unexpected UI access in music test: ' + id)
  }, { guideVoice: 0 })
}

module.exports = { createMusic, source }
