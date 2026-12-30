// Optional, production-only analytics. No Google request before opt-in.
function createAnalytics(win,doc,context,now=()=>Date.now()){
 const id='G-5RTH9BEZ3C',key='triadloop.analytics.v1',disable='ga-disable-'+id
 const eligible=win.location.protocol==='https:'&&['triadloop.com','www.triadloop.com'].includes(win.location.hostname)
 let choice=null,loaded=false,active=false,lastPage='',started=null,segmentContext=null
 const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}
 const permitted={...denied,analytics_storage:'granted'}
 try{const v=win.localStorage.getItem(key);if(v==='allow'||v==='deny')choice=v}catch{}
 win[disable]=true
 function gtag(){try{win.dataLayer.push(arguments)}catch{}}
 function safeContext(){
  const c=context()
  return {practice_mode:['scales','circle','progression','phrases'].includes(c.mode)?c.mode:'scales',
   exercise_type:typeof c.exercise==='string'&&/^[a-zA-Z0-9 –+,-]{1,50}$/.test(c.exercise)?c.exercise:'other',
   instrument:['bass','bass5','guitar','notation'].includes(c.instrument)?c.instrument:'bass'}
 }
 function pageInfo(c=safeContext()){
  return {page_location:win.location.origin+'/'+(c.practice_mode==='phrases'?'#phrases':c.practice_mode==='scales'?'#scales':'#circle'),
   page_title:c.practice_mode==='phrases'?'Phrases · TriadLoop':c.practice_mode==='scales'?'Scales & Modes · TriadLoop':'Chords & Progressions · TriadLoop'}
 }
 function referrer(){
  try{const u=new URL(doc.referrer);return ['https:','http:'].includes(u.protocol)?u.origin+'/':''}catch{return ''}
 }
 function track(name,params={},c=safeContext()){
  if(!active)return
  if(!['practice_start','practice_duration','quick_start','timer_start','timer_complete','share_exercise'].includes(name))return
  const extra={}
  if(name==='practice_duration'&&Number.isFinite(params.duration_seconds))extra.duration_seconds=Math.max(0,Math.round(params.duration_seconds))
  if((name==='timer_start'||name==='timer_complete')&&Number.isFinite(params.timer_minutes))extra.timer_minutes=Math.min(120,Math.max(1,Math.round(params.timer_minutes)))
  if(name==='share_exercise'&&['copy','native'].includes(params.method))extra.method=params.method
  gtag('event',name,{...c,...pageInfo(c),...extra,send_to:id})
 }
 function page(){
  if(!active)return
  const c=safeContext(),p=pageInfo(c)
  // Deduplicate route calls caused by editing or reloading a temporary exercise.
  const title=c.practice_mode==='progression'?'Jazz & Chord Progressions · TriadLoop':p.page_title
  if(lastPage===c.practice_mode)return
  const previous=lastPage?win.location.origin+'/'+(lastPage==='scales'?'#scales':'#circle'):referrer()
  lastPage=c.practice_mode
  gtag('set',{...p,page_title:title,page_referrer:previous})
  gtag('event','page_view',{...p,page_title:title,page_referrer:previous,...c,send_to:id})
 }
 function playback(on){
  if(!active)return
  if(on){if(started===null){started=now();segmentContext=safeContext()};return}
  if(started===null)return
  const seconds=Math.round((now()-started)/1000),c=segmentContext
  started=null;segmentContext=null
  if(seconds>=1)track('practice_duration',{duration_seconds:seconds},c)
 }
 function enable(){
  if(!eligible||choice!=='allow'||active)return
  active=true; win[disable]=false
  if(!loaded){
   win.dataLayer=win.dataLayer||[]
   win.gtag=gtag
   gtag('consent','default',denied)
   gtag('consent','update',permitted)
   gtag('js',new Date())
   gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,...pageInfo(),page_referrer:referrer()})
   const tag=doc.createElement('script')
   tag.async=true;tag.referrerPolicy='no-referrer'
   tag.src='https://www.googletagmanager.com/gtag/js?id='+id
   doc.head.append(tag);loaded=true
  }else gtag('consent','update',permitted)
  page()
 }
 function eraseCookies(){
  try{
   for(const part of doc.cookie.split(';')){
    const name=part.trim().split('=')[0]
    if(!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name))continue
    for(const domain of ['', '; domain='+win.location.hostname,'; domain=triadloop.com']){
     doc.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax; Secure'+domain
    }
   }
  }catch{}
 }
 function setChoice(value){
  if(!eligible||!['allow','deny'].includes(value))return
  choice=value
  try{win.localStorage.setItem(key,value)}catch{}
  if(value==='allow')enable()
  else{
   active=false;win[disable]=true;started=null;segmentContext=null;lastPage=''
   if(loaded)gtag('consent','update',denied)
   eraseCookies()
  }
 }
 return {eligible,get choice(){return choice},get active(){return active},enable,setChoice,page,track,playback}
}
const analytics=createAnalytics(window,document,()=>({mode:phrasing?'phrases':scales?'scales':studying?'progression':'circle',instrument:$('visual').value,exercise:analyticsExercise()}))
// Only built-in exercise labels can reach Google. Never read a chart or shared URL.
function analyticsExercise(){
 if(phrasing)return 'phrases'
 if(scales)return ['Full scale','Triad','Seventh arpeggio','Colour tones','Thirds','Groups of 4'][$('drill').selectedIndex]||'other'
 const pattern=$('playPattern').value
 return (pattern==='Chords only'||Object.hasOwn(figureNames,pattern))?pattern:'other'
}
function analyticsPage(){analytics.page()}
function analyticsTrack(name,params){analytics.track(name,params)}
function analyticsPlayback(on){analytics.playback(on)}

// Public site token from the Cloudflare Web Analytics snippet. Never use an API key.
const cloudflareSiteToken='20d39c8a0545447ca76ccd1d4458b33f'
function loadTraffic(win,doc,token){
 if(win.location.protocol!=='https:'||!['triadloop.com','www.triadloop.com'].includes(win.location.hostname))return false
 if(!/^[a-f0-9]{32}$/i.test(token)||doc.querySelector('script[data-cf-beacon]'))return false
 const tag=doc.createElement('script')
 tag.type='module'
 tag.src='https://static.cloudflareinsights.com/beacon.min.js'
 tag.async=true
 tag.crossOrigin='anonymous'
 tag.referrerPolicy='no-referrer'
 tag.setAttribute('data-cf-beacon',JSON.stringify({token,spa:false}))
 doc.head.append(tag)
 return true
}
function initAnalytics(){
 const banner=$('analyticsBanner'),settings=$('analyticsSettings'),dialog=$('analyticsDialog')
 if(!analytics.eligible)return
 settings.hidden=false
 $('trafficNotice').hidden=!loadTraffic(window,document,cloudflareSiteToken)
 function refresh(){
  banner.hidden=analytics.choice!==null
  $('analyticsStatus').textContent=analytics.choice==='allow'?'Google Analytics is on.':analytics.choice==='deny'?'Google Analytics is off.':'Google Analytics is off until you allow it.'
 }
 function choose(value){
  analytics.setChoice(value)
  if(analytics.active&&running)analytics.playback(true)
  refresh()
  if(dialog.open)dialog.close()
 }
 $('analyticsAllow').onclick=$('analyticsDialogAllow').onclick=()=>choose('allow')
 $('analyticsDecline').onclick=$('analyticsDialogDecline').onclick=()=>choose('deny')
 settings.onclick=$('analyticsDetails').onclick=()=>{refresh();dialog.showModal()}
 if(analytics.choice==='allow')analytics.enable()
 refresh()
 window.addEventListener('pagehide',()=>analytics.playback(false))
 window.addEventListener('pageshow',()=>{if(running)analytics.playback(true)})
 window.addEventListener('storage',e=>{
  if(e.key==='triadloop.analytics.v1'&&['allow','deny'].includes(e.newValue)){analytics.setChoice(e.newValue);refresh()}
 })
}
