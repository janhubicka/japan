const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
let box={document:{body:{classList:{add(){},remove(){}}},querySelectorAll:()=>[]},S:{},$:()=>({classList:{add(){}},innerHTML:'',open:false,textContent:''}),update(){},openModal(){},play(){},jingle(){},danger(){},setHot(){},started:true,active:0,hot:[],console,assert,profile:0,profileIs(i){return box.profile===i}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/flight.js'),'utf8')+`
const lanes = formations.map(g=>({at:g.at,band:safeLane(g),target:(safeLane(g)[0]+safeLane(g)[1])/2}));
console.log('Obstacle count',weather.length, 'lanes',JSON.stringify(lanes));
for(const {band} of lanes)assert.ok(band[1]-band[0]>=60,'gate too narrow');
for(let p of [0,2]){
 profile=p;
 for(let mode of ['win','hard','timeout','idle','ceiling']){
  startFlight(mode==='hard'||mode==='timeout');flight.paused=false;
  let min=999,max=-999,hit=[];
  for(let k=0;k<6000&&!flight.done&&!flight.paused;k++){
   const f=flight;
   if(mode==='win'){
    if(!f.approach){
      const next=lanes.find(g=>g.at>=f.time-.36)||lanes[lanes.length-1];
      let target=next.target;
      control=Math.abs(target-f.y-f.v*.32)<14?0:Math.sign(target-f.y-f.v*.32);
    }else control=f.y<378?1:0;
   }else control=mode==='hard'?1:mode==='ceiling'?-1:0;
   let prev=f.hits;fly(1/90);if(f.hits>prev)hit.push([f.time.toFixed(2),f.y.toFixed(1),f.hits]);
   min=Math.min(min,f.y);max=Math.max(max,f.y)
  }
  console.log(p,mode,flight.done,flight.paused,flight.hits,flight.time.toFixed(2),flight.speed,min.toFixed(2),max.toFixed(2),JSON.stringify(hit));
  assert.ok(min>=FLIGHT_CEILING&&max<=FLIGHT_FLOOR);
  if(mode==='win'){assert.ok(flight.done&&flight.hits===0,'expected a perfect flight')}
  if(mode==='idle'||mode==='ceiling')assert.ok(flight.paused&&!flight.done&&flight.hits===3);
  if(mode==='ceiling')assert.equal(min,FLIGHT_CEILING);
  if(mode==='hard'||mode==='timeout')assert.ok(flight.paused&&!flight.done)
 }
}
`,box)
