function playBand(b,sec){
 const events=grooveAt(idx('groove'),b)
 if(!events.length)return
 for(const [name,offset,accent] of events){
 const at=ctx.currentTime+offset*sec
 if(name==='keys'){
 if(scales&&idx('backing')!==3)continue
 const tones=studying?chart[cursor].tones:scales?[0,2,4,6].map(i=>idx('mode')===9&&i===6?9:modeSteps[idx('mode')][i]):intervals(qual())
 const root=48+(studying?chart[cursor].pc:scales?tonic:pitch(pos,qual()))
 for(const v of tones.slice(1))tone(root+v,'piano',sec*.31,'piano',at,.68)
 continue
 }
 const env=ctx.createGain(),kick=name==='kick',hat=name==='hat',length=kick?.18:hat?.07:.125
 let src
 if(kick){
 src=ctx.createOscillator();src.frequency.setValueAtTime(139,at);src.frequency.exponentialRampToValueAtTime(53,at+.09);src.connect(env)
 }else{
 if(!ctx.drumNoise){
 ctx.drumNoise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.2),ctx.sampleRate)
 const data=ctx.drumNoise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 }
 src=ctx.createBufferSource();src.buffer=ctx.drumNoise
 const filter=ctx.createBiquadFilter();filter.type=hat?'highpass':'bandpass';filter.frequency.value=hat?6700:1750
 src.connect(filter);filter.connect(env)
 }
 env.connect(buses.drums);env.gain.setValueAtTime(.0001,at)
 env.gain.linearRampToValueAtTime(accent*(kick?.42:hat?.16:.32),at+.002)
 env.gain.exponentialRampToValueAtTime(.0001,at+length)
 src.start(at);src.stop(at+length+.01)
 }
}
