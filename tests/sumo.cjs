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
// Body morph is progressive in both directions and never changes the real
// physique of a person: power is an elastic cartoon stat.
{
 const q=m.newSumo(9),initial=m.sumoBodyWidth(q.bodyPower);
 m.sumoPowerSet(q,42);assert.equal(q.bodyPower,4);m.sumoMorphTick(q,.14);
 assert(q.bodyPower>4&&q.bodyPower<42);
 m.sumoMorphTick(q,.52);assert.equal(q.bodyPower,42);assert(m.sumoBodyWidth(q.bodyPower)>initial);
 q.brothPower=42;m.sumoStartFood(q);q.phase='play';q.deck=['broccoli'];q.dishPhase='open';m.sumoEat(q);
 assert.equal(q.power,39);assert.equal(q.bodyPower,42);m.sumoFoodTick(q,.15);assert(q.bodyPower<42&&q.bodyPower>39);
 m.sumoFoodTick(q,.52);assert.equal(q.bodyPower,39);
 const slim=m.sumoFighterStats(4),giant=m.sumoFighterStats(82);
 assert(slim.width<.6&&giant.width>2);assert(slim.speed>giant.speed);assert(slim.technique>giant.technique);
 assert(slim.resist>giant.resist&&slim.palm<giant.palm);
 m.sumoStartFight(q,2);assert(!q.e.fright);q.power=82;m.sumoStartFight(q,2);assert(q.e.fright&&q.fear>.6);
}
// An actual belt grip, followed by pulling the opponent off balance and a
// delayed throw. The bout does not end until the fall animation has run.
{
 const q=m.newSumo(36);m.sumoStartFight(q,0);q.phase='play';
 q.p.x=550;q.e.x=690;q.e.cool=50;
 m.sumoAttack(q,'grapple');for(let i=0;i<20;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.grip?.owner,'player');
 for(let i=0;i<33;i++)m.sumoFightTick(q,dt,{left:true});
 assert(q.grip&&q.grip.age>.52);assert(q.e.balance<78);
 m.sumoAttack(q,'grapple');for(let i=0;i<25&&!q.fall;i++)m.sumoFightTick(q,dt,{left:true});
 assert.equal(q.fall?.technique,'Uwatenage · hod za mawashi');assert.equal(q.phase,'play');
 for(let i=0;i<70;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.winner,'player');
}
// Counter a committed charge with a leg trip (lean Honza).
{
 const q=m.newSumo(42);m.sumoStartFight(q,2);q.phase='play';
 q.p.x=550;q.e.x=690;q.e.cool=50;q.e.attack={kind:'charge',age:0,wind:.56,done:false};
 m.sumoAttack(q,'sweep');for(let i=0;i<20&&!q.fall;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.fall?.technique,'Sotogake · podmet');
 for(let i=0;i<70;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.winner,'player');
}
function palmOnly(power,seed){
 const q=m.newSumo(seed);q.power=power;m.sumoStartFight(q,2);q.phase='play';
 for(let i=0;i<2400&&q.phase==='play';i++){
  if(m.sumoNear(q,28))m.sumoAttack(q,'palm');
  m.sumoFightTick(q,dt,{right:q.p.x<q.e.x,left:q.p.x>q.e.x});
 }return q.winner==='player'?1:0
}
let leanWins=0,giantWins=0;
for(let seed=32;seed<42;seed++){leanWins+=palmOnly(4,seed);giantWins+=palmOnly(82,seed)}
assert(giantWins>=8&&giantWins>leanWins+4);
console.log('Body morph, fear, named belt throw and trip, and palm-only difficulty:',leanWins,'lean wins /',giantWins,'giant wins (10 each)');
