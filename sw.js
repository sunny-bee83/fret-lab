// Only cache the public app shell at this project path. Never cache unrelated requests.
const prefix='fretlab-'+self.registration.scope+'-',version=prefix+'f3b1438f401dc54b'
const page=new URL('index.html',self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(page,{cache:'reload'})
 if(!response.ok||response.redirected||!response.headers.get('content-type')?.includes('text/html'))throw Error('Unavailable')
 await (await caches.open(version)).put(page,response)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);url.search='';url.hash=''
 if(event.request.mode!=='navigate'||event.request.method!=='GET'||![page,self.registration.scope].includes(url.href))return
 event.respondWith((async()=>{
 try{const res=await fetch(event.request);if(res.ok||res.status<500)return res}catch{}
 return (await caches.open(version)).match(page)
 })())
})
