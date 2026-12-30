const { assert, html, script } = require('../fixtures/sources.cjs')

assert.ok(script,'main script found')
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new Function(m[1])
new Function(script)
assert.ok(!html.includes('Starting key'))
assert(!/getUserMedia|Plan practice|Ear training|Check answer/.test(html))
