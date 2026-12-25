'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const party=require('../dist/party.js');
let box={document:{body:{classList:{add(){},remove(){}}},querySelectorAll:()=>[]},S:{},$:()=>({classList:{add(){}},innerHTML:'',open:false,textContent:''}),update(){},openModal(){},play(){},jingle(){},danger(){},setHot(){},started:true,active:0,hot:[],console,assert,profileIs:()=>false,partyMode:true,...party};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/flight.js'),'utf8')+`
const lanes = partyFormations.map(g=>({at:g.at,band:safeLane(g),target:(safeLane(g)[0]+safeLane(g)[1])/2}));
for(let i=0;i<lanes.length;i+=2){
 const [a,b]=partyFormations.slice(i,i+2),g=b.at-a.at;
 const top=a.hazards[0][0]>200?a:b,bottom=top===a?b:a;
 const maxTop=top.hazards[0][0]-hazardRadius({vortex:top.hazards[0][1]});
 const minBottom=bottom.hazards[1][0]+hazardRadius({vortex:bottom.hazards[1][1]});
 // At each gate centre a collision-free aircraft must be on the indicated side.
 // One stationary pilot cannot traverse even the unpadded gap at full speed.
 assert.ok(minBottom-maxTop>(PARTY_FLIGHT_SPEED/2+5.4)*g);
 if(i)assert.ok(a.at-partyFormations[i-1].at>3);
}
for (const mode of ['both','P1 only','P2 only','P2 aft','P2 fore']){
 startFlight();flight.paused=false;
 let hit=[],min=999,max=-999;
 for(let k=0;k<6000&&!flight.done&&!flight.paused;k++){
  const f=flight;
  let cmd;
  if(!f.approach){
   const next=lanes.find(g=>g.at>=f.time-.16)||lanes[lanes.length-1];
   const error=next.target-f.y-f.v*.22;
   cmd=Math.abs(error)<8?0:Math.sign(error);
  }else cmd=f.y<377?1:0;
  control=mode==='P2 only'?0:cmd;
  f.partySteer=mode==='P1 only'?0:mode==='P2 aft'?-1:mode==='P2 fore'?1:cmd;
  const prev=f.hits;fly(1/90);if(f.hits>prev)hit.push([f.time.toFixed(2),f.y.toFixed(1),f.hits]);
  min=Math.min(min,f.y);max=Math.max(max,f.y);
 }
 console.log(mode,flight.done,flight.hits,flight.time.toFixed(2),flight.speed,JSON.stringify(hit));
 assert(min>=FLIGHT_CEILING&&max<=FLIGHT_FLOOR);
 if(mode==='both')assert(flight.done&&flight.hits===0,'coordinated controls must complete a clean flight');
 else assert(!flight.done&&flight.hits===3,'one fixed pilot must fail the storm');
}
`,box);
