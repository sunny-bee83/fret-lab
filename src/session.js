// Mutable practice position shared across the player and views.
let pos=0,shape=0,bar=0,beat=-1,running=false,countdown=0;
let triadIndex=0;const four=()=>idx('quality')===8,triads=[0,9,8,7];
const dir=()=>idx('direction')?1:-1,qual=()=>four()?triads[triadIndex]:idx('quality'),ex=()=>idx('exercise');
