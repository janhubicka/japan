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
// Circle, false start and recovery. No instantaneous street-fight hit.
function bout(power,op=0,seed=33){const q=m.newSumo(seed);q.power=power;m.sumoStartFight(q,op);q.phase='play';return q}
{
 const q=bout(44);m.sumoFightTick(q,dt,{drive:true});assert(q.falseStart&&q.p.stamina<100);assert.equal(q.p.x,470);
 while(q.start>0)m.sumoFightTick(q,dt,{});
 assert(q.tachiai>0);
 const z=q.p.z;for(let i=0;i<20;i++)m.sumoFightTick(q,dt,{up:true});assert(q.p.z<z-15);
 q.p.x=640;q.p.z=400;q.p.vx=q.p.vz=0;m.sumoFightTick(q,dt,{});assert(q.ringOut);for(let i=0;i<60;i++)m.sumoFightTick(q,dt,{});assert.equal(q.winner,'rival');assert.match(q.finishTechnique,/mimo kruh/);
}
function contact(q){
 q.start=0;q.p.x=550;q.e.x=550+m.sumoContactDist(q)+4;q.p.z=q.e.z=0;
 q.intent={kind:'recover',time:4,total:4};q.e.open=4;
}
{
 const q=bout(4);contact(q);
 m.sumoAttack(q,'grapple');for(let i=0;i<25;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.grip?.owner,'player');assert(!m.sumoCanThrow(q));
 // Pressing a premature throw cannot defeat a stable opponent.
 while(q.p.cool>0)m.sumoFightTick(q,dt,{});
 m.sumoAttack(q,'grapple');for(let i=0;i<30;i++)m.sumoFightTick(q,dt,{});
 assert(!q.fall);assert(q.p.balance<100);
}
{
 const q=bout(4);contact(q);
 m.sumoAttack(q,'grapple');for(let i=0;i<25;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.grip?.owner,'player');
 // Pull the belt, then angle the hips sideways. Both loads must be present.
 for(let i=0;i<44&&q.grip;i++)m.sumoFightTick(q,dt,{left:true});
 assert(q.grip?.pullLoad>=.38);
 for(let i=0;i<110&&q.grip&&!m.sumoCanThrow(q);i++){
  const n=m.sumoVec(q.p,q.e);m.sumoFightTick(q,dt,{up:n.x>0,down:n.x<0,right:n.z>0,left:n.z<0})
 }
 assert(m.sumoCanThrow(q));
 m.sumoAttack(q,'grapple');for(let i=0;i<40&&!q.fall;i++)m.sumoFightTick(q,dt,{up:true});
 assert.equal(q.fall?.technique,'Uwatenage · hod za mawashi');assert.equal(q.phase,'play');
 for(let i=0;i<84;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.winner,'player');
}
{
 const q=bout(4,2);contact(q);q.e.balance=33;q.e.open=2;
 assert(m.sumoCanTrip(q));m.sumoAttack(q,'sweep');
 for(let i=0;i<40&&!q.fall;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.fall?.technique,'Sotogake · podmet');
 for(let i=0;i<84;i++)m.sumoFightTick(q,dt,{});
 assert.equal(q.winner,'player');
}
{
 const q=bout(44);contact(q);
 q.grip={owner:'rival',age:.4,remaining:4,escape:0,tension:.1,pullLoad:.3,turnLoad:.3,pattern:'',patternAge:0};
 for(let i=0;i<70&&q.grip;i++)m.sumoFightTick(q,dt,{guard:true,up:m.sumoVec(q.p,q.e).x>0,down:m.sumoVec(q.p,q.e).x<0});
 assert(!q.grip,'brace + lateral step escapes');
 q.bootDrop={x:q.p.x,z:q.p.z,ready:true,age:1};m.sumoBoot(q);assert(q.p.boots>4&&q.bootUsed===1);
}
function play(q,smart){
 for(let i=0;i<3600&&q.phase==='play';i++){
  const p=q.p,e=q.e,n=m.sumoVec(p,e),near=m.sumoNear(q,20),kind=q.intent.kind;
  let dx=n.x,dz=n.z,drive=q.start===0,guard=false;
  const lateral=()=>{dx=-n.z;dz=n.x;if(m.sumoRad({x:p.x+dx*40,z:p.z+dz*40})>m.sumoRad(p)){dx=-dx;dz=-dz}};
  if(smart){
   const own=q.grip?.owner==='player',enemy=q.grip?.owner==='rival';
   if(q.start>0){dx=dz=0;drive=false}
   else if(enemy){guard=true;drive=false;lateral()}
   else if(own){
    if(m.sumoCanThrow(q))m.sumoAttack(q,'grapple');
    else if(m.sumoCanTrip(q)&&q.grip.age>.6)m.sumoAttack(q,'sweep');
    drive=false;lateral();if(q.grip.pullLoad<.42){dx=-n.x;dz=-n.z}
   }else if(near&&(kind==='drive'||p.stamina<35)){guard=true;drive=false;lateral()}
   else if(near&&(kind==='recover'||e.open>.2||e.balance<55)){
    drive=p.stamina>55;
    if(m.sumoCanTrip(q))m.sumoAttack(q,'sweep');else if(!e.guard)m.sumoAttack(q,'grapple');
   }else if(near&&['wind','brace','feint'].includes(kind)){drive=false;guard=true;dx=0;dz=0}
   if(q.bootDrop?.ready)m.sumoBoot(q)
  }
  m.sumoFightTick(q,dt,{right:dx>.25,left:dx<-.25,down:dz>.25,up:dz<-.25,drive,guard});
  assert([q.p.x,q.p.z,q.e.x,q.e.z,q.p.stamina,q.e.stamina,q.p.balance,q.e.balance].every(Number.isFinite));
 }
 return q
}
for(const power of [4,44,82])for(let op=0;op<3;op++){
 let wins=0;for(let seed=410;seed<415;seed++)if(play(bout(power,op,seed),true).winner==='player')wins++;
 assert(wins>=3,'timed technique must remain viable at every size and rank: '+power+'/'+op);
 console.log('Technique',power,'rank',op+1,wins+'/5');
}
let bruteWins=0,giantWins=0;
for(let seed=33;seed<43;seed++){
 if(play(bout(44,2,seed),false).winner==='player')bruteWins++;
 if(play(bout(82,2,seed),false).winner==='player')giantWins++;
}
assert(bruteWins<=2);assert(giantWins>bruteWins&&giantWins<=8,'bulk still grants force advantage');
console.log('Blind sustained J:',bruteWins,'medium wins /',giantWins,'giant wins (10 each)');
console.log('Circular footwork, false start, belt pull/turn, throws, trips, escape and boots validated.');
