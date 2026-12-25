'use strict';
const assert=require('node:assert/strict');
const {partyPadState,partyFlightBalance}=require('../dist/party.js');
const atm=require('../dist/atm-boss-model.js'),sumo=require('../dist/sumo-model.js');
const button=(pressed=false)=>({pressed,value:pressed?1:0});
const pad={axes:[-.7,.04],buttons:Array.from({length:17},()=>button())};pad.buttons[2]=button(true);pad.buttons[4]=button(true);
assert.equal(partyPadState(pad).left,true);assert.equal(partyPadState(pad).x,true);assert.equal(partyPadState(pad).lb,true);assert.equal(partyPadState(pad).down,false);assert.deepEqual(partyPadState(null),{});
function bank(correct){let f={time:0},hits=0;for(let i=0;i<60*45;i++){f.time+=1/60;f.approach=f.time>35;let steer=correct?Math.max(-1,Math.min(1,-(f.bankWind||0)*.62-(f.bank||0)*1.5-(f.bankV||0)*.9)):0;if(partyFlightBalance(f,1/60,steer))hits++}return {hits,bank:f.bank}}
assert(bank(false).hits>=3);assert.equal(bank(true).hits,0);assert(Math.abs(bank(true).bank)<.34);
function stepA(d,sec){for(let i=0;i<sec*60;i++)atm.atmTick(d,1/60)}
let d=atm.newAtmDuel(23,1,true);atm.atmStart(d);const x0=d.b.x;stepA(d,2);assert.equal(d.b.x,x0);assert.equal(d.b.attack,null);
atm.atmBossPress(d,'left');stepA(d,.5);atm.atmBossRelease(d,'left');assert(d.b.x<x0-60);
d.b.x=360;d.p.x=235;d.b.wait=0;atm.atmBossPress(d,'glove');stepA(d,1);assert(d.p.hp<100);atm.atmBossRelease(d,'glove');
d.p.hp=1;d.p.flash=0;d.b.attack=null;d.b.wait=0;d.b.x=365;d.p.x=235;atm.atmBossPress(d,'glove');stepA(d,1);assert.equal(d.result,'lost');stepA(d,1.3);assert(atm.atmRematch(d,0,24).humanBoss);
d=atm.newAtmDuel(23,1,true);atm.atmStart(d);d.p.x=350;d.b.x=480;d.b.hp=1;atm.atmPress(d,'punch');stepA(d,.5);assert.equal(d.result,'won');
function bout(){const s=sumo.newSumo(91);s.power=45;sumo.sumoStartFight(s,0,true);s.phase='play';s.start=0;return s}
let s=bout();const eX=s.e.x;for(let i=0;i<60;i++)sumo.sumoFightTick(s,1/60,{},{});assert.equal(s.e.x,eX);
for(let i=0;i<30;i++)sumo.sumoFightTick(s,1/60,{}, {up:true});assert(s.e.z<-40);
s=bout();s.p.x=530;s.e.x=530+sumo.sumoContactDist(s)+4;sumo.sumoAttack(s,'grapple',false);for(let i=0;i<35;i++)sumo.sumoFightTick(s,1/60,{},{});assert.equal(s.grip?.owner,'rival');
for(let i=0;i<50;i++)sumo.sumoFightTick(s,1/60,{}, {right:true});assert(s.grip?.pullLoad>.25);for(let i=0;i<45;i++)sumo.sumoFightTick(s,1/60,{}, {up:true});assert(s.grip?.turnLoad>.2);
s=bout();s.p.z=420;for(let i=0;i<90;i++)sumo.sumoFightTick(s,1/60,{},{});assert.equal(s.winner,'rival');assert.equal(s.bouts,1);assert.deepEqual(s.partyWins,[0,1]);
s=bout();s.e.z=420;for(let i=0;i<90;i++)sumo.sumoFightTick(s,1/60,{},{});assert.equal(s.winner,'player');assert.deepEqual(s.partyWins,[1,0]);
console.log('Party: standard gamepad mapping, required co-pilot, manual ATM and both possible winners, manual sumo movement, mawashi, ringouts and scoring verified.');
