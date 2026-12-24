const assert=require('node:assert/strict');
const {TOKYO_NODES,TOKYO_LINES,RAIL_LEVELS,newRail,railNext,railCorrect,railOccupied,railSignal,railTick}=require('../dist/rail.js');
const dt=.025;
assert(TOKYO_LINES.length>=12);
const links=new Set();
for(const l of TOKYO_LINES)for(const route of l.routes){
 for(const n of route)assert(TOKYO_NODES[n],n);
 for(let i=1;i<route.length;i++)links.add([route[i-1],route[i]].sort().join(':'))
}
for(let level=0;level<RAIL_LEVELS.length;level++){
 const cfg=RAIL_LEVELS[level],r=newRail(level);r.run=true;
 for(const route of [cfg.route,...cfg.traffic.map(tr=>tr.route)])for(let i=1;i<route.length;i++)assert(links.has([route[i-1],route[i]].sort().join(':')),'unmapped link '+route[i-1]+' '+route[i]);
 for(const [at,choices] of Object.entries(cfg.switches))for(const choice of choices)if(!['STOP','AUTO'].includes(choice))assert(links.has([at,choice].sort().join(':')),'unmapped switch '+at+' '+choice);
 let stopped=0;
 for(let k=0;k<10000&&!r.complete&&!r.fault;k++){
  // Dispatch both the background trains and the family in timetable order.
  for(const [at,choices] of Object.entries(cfg.switches)){
   const pending=r.trains.filter(tr=>!tr.done&&!tr.next&&tr.at===at&&tr.dwell<=dt&&choices.includes(railCorrect(r,tr))&&!railOccupied(r,at,railCorrect(r,tr),tr));
   const tr=pending.find(v=>!v.player)||pending[0];if(tr)r.switches[at]=choices.includes('AUTO')?0:choices.indexOf(railCorrect(r,tr));
  }
  for(const tr of r.trains.filter(x=>x.player&&!x.done&&!x.next)){
   const next=railNext(r,tr);tr.hold=next!==railCorrect(r,tr)||!!railOccupied(r,tr.at,next,tr);if(tr.hold)stopped++
  }
  railTick(r,dt);
 }
 assert.equal(r.fault,null);
 assert(r.complete,'route '+level+' not complete');
 assert(r.time<cfg.budget,'too short time limit');
 assert.equal(r.reliability,100,'perfect dispatch should be possible');
 assert(stopped>0,'route never required red-signal stop');
 console.log('Level',level+1,'all passengers arrive in',r.time.toFixed(2),'s; hold ticks:',stopped,'reliability:',r.reliability)
}
{
 const r=newRail(2);r.run=true;r.trains[0].hold=false;r.switches.sugamo=0;
 for(let i=0;i<1000&&!r.fault;i++)railTick(r,dt);
 assert.equal(r.fault.kind,'route');
 assert.equal(r.events.at(-1).kind,'route');
}
{
 const r=newRail(2);r.run=true;r.trains[0].hold=false;r.switches.sugamo=1;
 for(let i=0;i<1000&&!r.fault;i++)railTick(r,dt);
 assert.equal(r.fault.kind,'crash');
 assert.equal(r.events.at(-1).kind,'crash');
 assert.equal(r.crashes,1);
}
{
 const r=newRail(0);r.run=true;
 const npc=r.trains.find(tr=>tr.name==='Ginza 01');
 r.trains=r.trains.filter(tr=>tr.player||tr===npc);
 r.switches.ueno=2;
 assert.equal(r.switches.ueno,2);
 for(let i=0;i<1000&&!npc.done&&!r.fault;i++)railTick(r,dt);
 assert(npc.diverted);assert.equal(npc.at,'aki');assert(npc.done);
 assert.equal(r.diversions,1);assert(r.reliability<100);
 assert(r.events.some(e=>e.kind==='diversion'&&e.train==='Ginza 01'));
 assert(r.events.some(e=>e.kind==='delay'));
 assert(r.events.every(e=>e.joke&&e.time>=0));
}
{
 const r=newRail(0);r.run=true;
 const npc=r.trains.find(tr=>tr.name==='Ginza 01');
 r.trains=r.trains.filter(tr=>tr.player||tr===npc);
 for(let i=0;i<1000&&!npc.done&&!r.fault;i++)railTick(r,dt);
 assert.equal(npc.at,'shibuya');assert(!npc.diverted);
 assert.equal(r.diversions,0);
}
console.log('Route topology, automatic routing, direct diversion, delay, crash, and queued apology events confirmed');
