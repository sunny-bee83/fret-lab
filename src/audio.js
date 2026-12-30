let ctx,buses={};
function audio(){
 if(!ctx){ctx=new AudioContext()
for(let id of ['piano','bass','click','manual','drums']){let g=buses[id]=ctx.createGain();g.connect(ctx.destination)}mix()}
 if(ctx.state==='suspended')ctx.resume()
}
function mix(){if(ctx)for(let id of Object.keys(buses))buses[id].gain.setTargetAtTime(id==='manual'?.65:id==='bass'&&!pressed($('demo'))?0:+$(id).value/100,ctx.currentTime,.01)}
function tone(m,id,duration,kind=id,t=running?beatAt:ctx.currentTime,strength=1,scheduled=false){
 if(id==='bass'&&rhythmic()&&!scheduled)return;
 // Melody, note previews and rhythm previews share a voice. The backing has its own bus.
 if(kind==='bass'){
 if(notationOnly)m+=12
 kind=$('voice').value
 }
 const f=440*2**((m-69)/12),parts=kind==='piano'?[.105,.054,.027,.012,.009]:kind==='guitar'?[.23,.095,.066,.043,.025,.016]:kind==='bass'?[.29,.13,.059,.025]:[.24];
 parts.forEach((amp,j)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(j+1)*(1+j*j*.00009);o.connect(g);g.connect(buses[id]);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp*strength,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.04,duration/(1+j*.45)));o.start(t);o.stop(t+duration+.02)})
}
function silence(){if(ctx){stopDrone();Object.values(buses).forEach(g=>g.disconnect());ctx.close();ctx=null}}
