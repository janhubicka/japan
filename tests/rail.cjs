const assert=require('node:assert/strict');
const {RAIL_LEVELS,newRail,railNext,railCorrect,railOccupied,railSignal,railTick}=require('../dist/rail.js');
for(let level=0;level<RAIL_LEVELS.length;level++){
 const cfg=RAIL_LEVELS[level],r=newRail(level);r.run=true;
 for(const [at,choices] of Object.entries(cfg.switches)){
  const correct=cfg.route[cfg.route.indexOf(at)+1]||'STOP';
  r.switches[at]=choices.indexOf(correct);assert(r.switches[at]>=0);
 }
 let stopped=0;
 for(let k=0;k<10000&&!r.complete&&!r.fault;k++){
  for(const tr of r.trains.filter(x=>x.player&&!x.done)){
   if(!tr.next){const next=railNext(r,tr);tr.hold=!!railOccupied(r,tr.at,next,tr);if(tr.hold)stopped++}
  }
  railTick(r,.025)
 }
 assert.equal(r.fault,null);
 assert(r.complete,'route '+level+' not complete');
 assert(r.time<cfg.budget,'too short time limit');
 assert(stopped>0,'route never required red-signal stop');
 console.log('Level',level+1,'all passengers arrive in',r.time.toFixed(2),'s; hold ticks:',stopped)
}
{
 const r=newRail(2);r.run=true;r.trains[0].hold=false;r.switches.sugamo=0;
 for(let i=0;i<1000&&!r.fault;i++)railTick(r,.025);
 assert.equal(r.fault.kind,'route');
}
{
 const r=newRail(2);r.run=true;r.trains[0].hold=false;r.switches.sugamo=1;
 for(let i=0;i<1000&&!r.fault;i++)railTick(r,.025);
 assert.equal(r.fault.kind,'signal');
}
console.log('Wrong-switch and occupied-track failures confirmed');
