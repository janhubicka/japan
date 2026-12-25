'use strict';
const assert=require('node:assert/strict');
const {sumoRig:R,sumoRigLimb:limb,sumoRigFrame:frame,sumoRigSweep:sweep}=require('../dist/sumo-pose.js');
const {partyKeyMaps,partyKeyAction}=require('../dist/party.js');
const dist=(a,b)=>R.len(R.sub(a,b));
for(let i=0;i<360;i+=3){
 const a=i*Math.PI/180,n={x:Math.cos(a),z:Math.sin(a)},f=frame(600,0,n,1.12);
 const hip=f.local(-12,17,58),foot=f.local(36,20,4),target=f.local(290,35,4);
 for(const q of [0,.25,.5,.75,1]){
  const v=limb(hip,sweep(foot,target,q),48,48,{x:n.x,z:n.z,h:-.2});
  assert(Math.abs(dist(v.start,v.joint)-48)<1e-7);
  assert(Math.abs(dist(v.joint,v.end)-48)<1e-7);
  assert(dist(hip,v.end)<96);
  assert(v.end.h>=-1);
  assert(f.project(v.joint).every(Number.isFinite));
 }
 const end=f.local(0,0,0);assert.equal(f.project(end)[1],574);
 const next=frame(600,0,{x:Math.cos(a+.001),z:Math.sin(a+.001)},1.12);
 const u=f.project(f.local(35,17,100)),v=next.project(next.local(35,17,100));
 assert(Math.hypot(u[0]-v[0],u[1]-v[1])<.1,'continuous rotation');
}
for(const [a,b] of [[-60,40],[40,-60],[1,0],[0,1]]){
 const order=[{player:true,z:a},{player:false,z:b}].sort(R.order);
 assert.equal(order[0].z,Math.min(a,b));assert.equal(order[1].z,Math.max(a,b));
}
const p1=Object.values(partyKeyMaps[0]).flat(),p2=Object.values(partyKeyMaps[1]).flat();
assert(!p1.some(c=>p2.includes(c)));
assert(!p1.concat(p2).some(c=>/Numpad|Comma|Period|Space|Enter|Slash|Key[YZ]/.test(c)));
assert.deepEqual(partyKeyAction('KeyQ'),{player:0,action:'x'});
assert.deepEqual(partyKeyAction('KeyE'),{player:0,action:'y'});
assert.deepEqual(partyKeyAction('KeyO'),{player:1,action:'y'});
assert.deepEqual(partyKeyAction('KeyJ'),{player:1,action:'left'});
assert.deepEqual(partyKeyAction('ArrowLeft'),{player:1,action:'left'});
console.log('Sumo rig: continuous headings, bounded joints/sweeps, strict rear/front order; split compact keyboard mapping verified.');
