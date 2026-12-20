const palette=Object.freeze({C:'#D96D57',D:'#DF963E',E:'#D8B73F',F:'#69A67B',G:'#458FAF',A:'#9276BD',B:'#BE648C'});
const paintCache=new Map();
function luminance(rgb){
 return rgb.reduce((total,v,i)=>{
 const c=v/255
 return total+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
 },0)
}
function paint(name,mono=false){
 if(mono)return ['#e4e2dd','#000000'];
 if(paintCache.has(name))return paintCache.get(name)
 const base=palette[name[0]].slice(1).match(/../g).map(v=>parseInt(v,16))
 const rgb=base.map(v=>name.includes('♯')?Math.round(v*.72**(name.length-1)):Math.round(255-(255-v)*.62**(name.length-1)))
 const hex='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
 const pair=[hex,luminance(rgb)>.179?'#000000':'#FFFFFF']
 paintCache.set(name,pair)
 return pair
}
