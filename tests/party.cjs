'use strict';
const assert=require('node:assert/strict');
const {partyPadState,partyFlightBalance,PARTY_PITCH_MAX}=require('../dist/party.js');
const atm=require('../dist/atm-boss-model.js'),sumo=require('../dist/sumo-model.js');
const button=(pressed=false)=>({pressed,value:pressed?1:0});
const pad={axes:[-.7,.04],buttons:Array.from({length:17},()=>button())};pad.buttons[2]=button(true);pad.buttons[4]=button(true);
assert.equal(partyPadState(pad).left,true);assert.equal(partyPadState(pad).x,true);assert.equal(partyPadState(pad).lb,true);assert.equal(partyPadState(pad).down,false);assert.deepEqual(partyPadState(null),{});
const trim=(p1,p2)=>{let f={};for(let i=0;i<60;i++)partyFlightBalance(f,1/60,p1,p2);return f};
assert.equal(trim(1,1).pitch,PARTY_PITCH_MAX);
assert.equal(trim(-1,-1).pitch,-PARTY_PITCH_MAX);
assert.equal(trim(-1,1).pitch,0);
assert.equal(trim(1,0).pitch,PARTY_PITCH_MAX/2);
assert.equal(trim(0,1).pitch,PARTY_PITCH_MAX/2);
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
console.log('Party: standard gamepad mapping, equal weight and pitch, manual ATM and both possible winners, manual sumo movement, mawashi, ringouts and scoring verified.');
