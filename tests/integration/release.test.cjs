process.chdir(require('node:path').resolve(__dirname, '../..'))
// Offline worker contract. Use an isolated fake cache and never call the network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { createHash } = require('node:crypto')
const html = fs.readFileSync('index.html', 'utf8')
const worker = fs.readFileSync('sw.js', 'utf8')
assert.equal(fs.readFileSync('CNAME', 'utf8').trim(), 'www.triadloop.com')
assert.ok(worker.includes(createHash('sha256').update(html).digest('hex').slice(0,16)))
for (const [,code] of html.matchAll(/<script(?: data-boot)?>([\s\S]*?)<\/script>/g)) new vm.Script(code)
const scope = 'https://example.invalid/practice/'
const handlers = {}, data = new Map()
const keys = new Set(['unrelated', 'fretlab-'+scope+'-old'])
let online = true
vm.runInNewContext(worker, {
  URL, self: {registration:{scope}, addEventListener:(k,f)=>handlers[k]=f,
    skipWaiting:async()=>{},clients:{claim:async()=>{}}},
  caches:{keys:async()=>[...keys], delete:async k=>keys.delete(k),
    open:async k=>{keys.add(k);return {put:(url,r)=>data.set(url,r),match:url=>data.get(url)}}},
  fetch:async()=>{if(!online) throw Error('offline')
    return new Response('shell',{headers:{'Content-Type':'text/html'}})}
})
async function check(){
  for(const key of ['install','activate']){
    let task
    handlers[key]({waitUntil:p=>task=p})
    assert.ok(task)
    await task
  }
  assert.ok(keys.has('unrelated'))
  assert.ok(!keys.has('fretlab-'+scope+'-old'))
  assert.deepEqual([...data.keys()],[scope+'index.html'])
  online=false
  function request(url,method='GET',mode='navigate'){
    let result
    handlers.fetch({request:{url,method,mode},respondWith:p=>result=p})
    return result
  }
  assert.equal(await (await request(scope+'?exercise=circle')).text(),'shell')
  assert.equal(request(scope+'other'),undefined)
  assert.equal(request(scope,'POST'),undefined)
  assert.equal(request(scope,'GET','cors'),undefined)
  assert.equal(request('https://other.invalid/'),undefined)
  console.log('Release domain, worker revision, cache isolation and offline navigation passed.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
