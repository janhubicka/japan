const assert=require('node:assert/strict');
const m=require('../dist/sumo-model.js');
const dt=1/60;
let s=m.newSumo(2512);m.sumoStartBroth(s);s.phase='play';
for(let n=0;n<31*60&&s.phase==='play';n++){
 const next=s.bowls.filter(b=>!b.caught).sort((a,b)=>(a.flight-a.age)-(b.flight-b.age))[0];
 const target=next?next.to:640;const diff=target-s.x;
 if(Math.abs(diff)>250)m.sumoBrothDash(s);
 m.sumoBrothTick(s,dt,{left:diff<-8,right:diff>8},target)
}
assert.equal(s.phase,'done');assert(s.broths>=8);assert(s.lostBowls>0);assert.equal(s.power,4+2*s.broths);
console.log('Broth:',s.broths,'caught,',s.lostBowls,'rivals, power',s.power);
m.sumoStartFood(s);s.phase='play';let positives=0,negatives=0;
for(let n=0;n<70*60&&s.phase==='play';n++){
 const f=m.SUMO_FOODS.find(f=>f.id===s.deck[s.index]);
 if(s.dishPhase==='open'&&f.gain>0){m.sumoEat(s);positives++}
 if(s.dishPhase==='open'&&f.gain<0&&s.dishAge===0)negatives++;
 m.sumoFoodTick(s,dt)
}
assert.equal(s.phase,'done');assert.equal(positives,11);assert.equal(s.foodScore,11);assert.equal(s.enemyFood,7);assert(s.power>s.brothPower);
console.log('Food:',s.foodScore,'first grabs,',s.enemyFood,'rival grabs, power',s.power);
{
 let q=m.newSumo(123);q.brothPower=20;m.sumoStartFood(q);q.phase='play';q.deck=['broccoli'];q.dishPhase='open';m.sumoEat(q);assert.equal(q.power,17);
 q.dishPhase='covered';q.lock=0;m.sumoEat(q);assert.equal(q.falseStarts,1);
}
for(let op=0;op<3;op++){
 m.sumoStartFight(s,op);s.phase='play';
 for(let n=0;n<38*60&&s.phase==='play';n++){const guard=!!s.e.attack&&!s.e.attack.done&&s.e.attack.age>.01;if(m.sumoNear(s,28)&&!guard)m.sumoAttack(s,s.e.guard?'grapple':'palm');if(s.bootDrop?.ready)m.sumoBoot(s);m.sumoFightTick(s,dt,{right:!guard&&s.p.x<s.e.x,left:!guard&&s.p.x>s.e.x,guard})}
 assert.equal(s.result,'win');assert.equal(s.bouts,op+1);console.log('Bout',op+1,'won in',s.time.toFixed(2),'seconds')
}
{
 let q=m.newSumo(33);q.power=44;m.sumoStartFight(q,2);q.phase='play';
 for(let n=0;n<38*60&&q.phase==='play';n++)m.sumoFightTick(q,dt,{right:true});
 assert.equal(q.result,'loss','blind rushing must not win championship');
 q=m.newSumo(33);m.sumoStartFight(q,0);q.phase='play';q.bootDrop={x:q.p.x,ready:true};m.sumoBoot(q);assert.equal(q.p.boots,5);assert.equal(q.bootUsed,1);
}
console.log('Food discrimination, false starts, all three wins, loss, and boots validated.');
