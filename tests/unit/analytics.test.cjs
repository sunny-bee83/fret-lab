const { assert, fs, html, script } = require('../fixtures/sources.cjs')

// V24: production hostname gate + explicit consent + sanitized events.
const analyticsFactory=fs.readFileSync('src/analytics.js','utf8').split('const analytics=createAnalytics(')[0]
const makeAnalytics=new Function(analyticsFactory+';return createAnalytics')()
function fakeAnalytics(host='www.triadloop.com',protocol='https:',stored=null){
 const commands=[],tags=[],cookies=[]
 const storage=new Map(stored?[['triadloop.analytics.v1',stored]]:[])
 const win={location:{hostname:host,protocol,origin:protocol+'//'+host,href:protocol+'//'+host+'/?exercise=PRIVATE_CHORD#scales'},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},dataLayer:{push(args){commands.push(Array.from(args))}}}
 const doc={referrer:'https://example.com/private?foo=secret',head:{append(s){tags.push(s)}},createElement(){return{}},get cookie(){return '_ga=abc; _ga_5RTH9BEZ3C=def; unrelated=keep'},set cookie(v){cookies.push(v)}}
 let time=1000,mode='scales',instrument='bass5'
 const service=makeAnalytics(win,doc,()=>({mode,instrument}),()=>time)
 return {service,win,commands,tags,cookies,storage,setTime:t=>time=t,setMode:m=>mode=m}
}
{
 const t=fakeAnalytics(),a=t.service
 assert.equal(a.active,false);assert.equal(a.choice,null)
 a.track('practice_start');a.page();a.playback(true);assert.equal(t.commands.length,0);assert.equal(t.tags.length,0)
 a.setChoice('deny');assert.equal(t.tags.length,0);assert.equal(t.commands.length,0)
 a.setChoice('allow');assert.equal(t.tags.length,1);assert.equal(a.active,true)
 assert.equal(t.tags[0].src,'https://www.googletagmanager.com/gtag/js?id=G-5RTH9BEZ3C')
 assert.deepEqual(t.commands[0].slice(0,2),['consent','default']);assert.equal(t.commands[0][2].analytics_storage,'denied')
 assert.equal(t.commands[1][2].analytics_storage,'granted');assert.equal(t.commands[1][2].ad_storage,'denied')
 assert.equal(t.commands.find(c=>c[0]==='config')[2].send_page_view,false)
 a.page();assert.equal(t.commands.filter(c=>c[1]==='page_view').length,1)
 t.setMode('progression');a.page();assert.equal(t.commands.filter(c=>c[1]==='page_view').length,2)
 a.track('practice_start',{custom_chords:'PRIVATE_CHORD'})
 a.track('share_exercise',{method:'copy',url:'PRIVATE_CHORD'})
 a.track('timer_complete',{timer_minutes:5})
 a.playback(true);t.setTime(6000);a.playback(false)
 assert.equal(t.commands.find(c=>c[1]==='practice_duration')[2].duration_seconds,5)
 assert.equal(t.commands.find(c=>c[1]==='timer_complete')[2].timer_minutes,5)
 assert.equal(t.commands.find(c=>c[1]==='share_exercise')[2].method,'copy')
 assert.ok(!JSON.stringify(t.commands).includes('PRIVATE_CHORD'))
 assert.ok(!JSON.stringify(t.commands).includes('foo=secret'))
 a.setChoice('deny');assert.equal(a.active,false);assert.equal(t.win['ga-disable-G-5RTH9BEZ3C'],true)
 assert.ok(t.cookies.some(c=>c.startsWith('_ga_5RTH9BEZ3C=')))
 assert.ok(!t.cookies.some(c=>c.startsWith('unrelated=')))
 const count=t.commands.length;a.track('practice_start');a.page();assert.equal(t.commands.length,count)
 a.setChoice('allow');assert.equal(t.tags.length,1)
}
for(const [host,protocol] of [['localhost','http:'],['preview.example.com','https:'],['www.triadloop.com','http:'],['','file:']]){
 const t=fakeAnalytics(host,protocol,'allow');t.service.enable();t.service.setChoice('allow')
 assert.equal(t.service.active,false);assert.equal(t.tags.length,0)
}
assert.match(html,/id="analyticsBanner" hidden/)
assert.match(html,/id="analyticsSettings" type="button" hidden/)
assert.match(fs.readFileSync('src/boot.js','utf8'),/initEssential\(\)/)
assert.match(fs.readFileSync('src/boot.js','utf8'),/^initAnalytics\(\)$/m)
assert.ok(!html.includes('<script async src="https://www.googletagmanager.com'))
console.log('V24: opt-in, offline/preview exclusion, routing, event allowlist, sanitized payloads, duration and revocation passed (mocked Google tag).')

// V24.1: concise first-person copy, neutral equally prominent choices.
const privacyBanner=html.match(/<aside id="analyticsBanner"[\s\S]*?<\/aside>/)[0]
assert.match(privacyBanner,/help me understand how TriadLoop is used/)
assert.match(privacyBanner,/All features remain available without Google Analytics/)
assert.match(privacyBanner,/id="analyticsDecline">Decline Google Analytics<\/button>/)
assert.match(privacyBanner,/id="analyticsAllow">Allow Google Analytics<\/button>/)
assert.ok(!privacyBanner.includes('Sana'))
assert.match(html,/I use optional Google Analytics/)
assert.match(html,/Site operator: Sana Ben Driss/)
assert.ok(!html.includes('helps Sana'))
assert.match(html,/\.analyticsActions button\{[^}]*flex:1 1 0/)
console.log('V24.1: analytics copy, equally styled options and operator details passed.')

const analyticsSource=fs.readFileSync('src/analytics.js','utf8')
testAnalyticsWiring()
function testAnalyticsWiring(){
 const t=fakeAnalytics(),nodes={},tags=[]
 const $=id=>nodes[id]??={hidden:true}
 $("visual").value="bass"
 $('playPattern').value='Triad'
 t.win.addEventListener=()=>{}
 const doc={querySelector:()=>null,head:{append:tag=>tags.push(tag)},createElement:()=>({setAttribute(){}}),cookie:''}
 const init=new Function('window','document','$',`
 const running=false,scales=false,phrasing=false,studying=false,figureNames={Triad:'Triads'}
 ${analyticsSource.replace(/const cloudflareSiteToken='[^']*'/,"const cloudflareSiteToken=''")}
 initAnalytics()
 return {analyticsTrack,analyticsPlayback,analyticsPage,analytics}
 `)
 const api=init(t.win,doc,$)
 assert.equal($('analyticsBanner').hidden,false)
 api.analytics.enable()
 assert.equal(tags.length,0)
 $('analyticsAllow').onclick()
 assert.equal(tags.length,1)
 assert.equal($('analyticsBanner').hidden,true)
 api.analyticsPage()
 assert.equal(t.commands.filter(c=>c[1]==='page_view').length,1)
 api.analyticsPlayback(true)
 api.analyticsTrack('practice_start')
 assert.equal(t.commands.find(c=>c[1]==='practice_start')[2].exercise_type,'Triad')
 $('playPattern').value='PRIVATE'
 api.analyticsTrack('practice_start')
 assert.equal(t.commands.at(-1)[2].exercise_type,'other')
 $('analyticsDialogDecline').onclick()
 const n=t.commands.length
 api.analyticsTrack('practice_start')
 assert.equal(t.commands.length,n)
}
{
 const load=new Function(analyticsSource.slice(analyticsSource.indexOf('function loadTraffic'),analyticsSource.indexOf('function initAnalytics'))+';return loadTraffic')()
 const token='a'.repeat(32),tags=[]
 const doc={querySelector:()=>tags[0],head:{append:t=>tags.push(t)},createElement:()=>({setAttribute(k,v){this[k]=v}})}
 const {win}=fakeAnalytics()
 for(const bad of ['', 'invalid'])assert.equal(load(win,doc,bad),false)
 assert.equal(load(fakeAnalytics('localhost').win,doc,token),false)
 assert.equal(load(fakeAnalytics('www.triadloop.com','http:').win,doc,token),false)
 assert.equal(load(win,doc,token),true)
 assert.equal(load(win,doc,token),false)
 assert.equal(tags.length,1)
 assert.equal(tags[0].type,'module')
 assert.equal(tags[0].src,'https://static.cloudflareinsights.com/beacon.min.js')
 assert.deepEqual(JSON.parse(tags[0]['data-cf-beacon']),{token,spa:false})
}
