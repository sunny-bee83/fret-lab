const { assert, html, script } = require('../fixtures/sources.cjs')

assert.ok(script,'main script found')
for(const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)){
 if(m[1]?.includes('type="application/ld+json"')) JSON.parse(m[2])
 else new Function(m[2])
}
new Function(script)
assert.ok(!html.includes('Starting key'))
assert(!/getUserMedia|Plan practice|Ear training|Check answer/.test(html))
