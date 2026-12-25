'use strict';
// Arena rig. x,z are positions on the dohyo, h is height above it.
// Every joint uses the same camera projection; the rig does not change physics.
const sumoRig={
 clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
 add:(a,b)=>({x:a.x+b.x,z:a.z+b.z,h:a.h+b.h}),
 sub:(a,b)=>({x:a.x-b.x,z:a.z-b.z,h:a.h-b.h}),
 mul:(a,k)=>({x:a.x*k,z:a.z*k,h:a.h*k}),
 dot:(a,b)=>a.x*b.x+a.z*b.z+a.h*b.h,
 len:a=>Math.hypot(a.x,a.z,a.h),
 smooth:q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},
 order:(a,b)=>a.z-b.z||Number(a.player)-Number(b.player)
};
// Two fixed-length bones, with the bend pushed toward a chosen pole.
// Clamp the hand/foot reach instead of stretching the limb to its target.
function sumoRigLimb(start,goal,l1,l2,pole){
 const R=sumoRig,v=R.sub(goal,start),d0=R.len(v),d=R.clamp(d0,Math.abs(l1-l2)+.001,l1+l2-.001);
 const u=d0>.0001?R.mul(v,1/d0):{x:0,z:0,h:-1};
 let bend=R.sub(pole,R.mul(u,R.dot(pole,u)));
 if(R.len(bend)<.0001){const p=Math.abs(u.h)<.8?{x:0,z:0,h:1}:{x:1,z:0,h:0};bend=R.sub(p,R.mul(u,R.dot(p,u)))}
 bend=R.mul(bend,1/R.len(bend));
 const along=(l1*l1-l2*l2+d*d)/(2*d),offset=Math.sqrt(Math.max(0,l1*l1-along*along));
 const joint=R.add(start,R.add(R.mul(u,along),R.mul(bend,offset))),end=R.add(start,R.mul(u,d));
 return {start,joint,end,l1,l2,d};
}
function sumoRigFrame(x,z,n,scale,angle=0,drop=0,pivotH=60){
 const side={x:-n.z,z:n.x};
 const local=(f,l,h)=>({x:x+n.x*f+side.x*l,z:z+n.z*f+side.z*l,h});
 const pivot=[x,574+z*.25-pivotH*scale];
 const project=p=>{
  const px=p.x,py=574+p.z*.25-p.h*scale;
  if(!angle)return [px,py+drop];
  const dx=px-pivot[0],dy=py-pivot[1],cs=Math.cos(angle),sn=Math.sin(angle);
  return [pivot[0]+dx*cs-dy*sn,pivot[1]+drop+dx*sn+dy*cs];
 };
 return {local,project,side};
}
// Foot sweep can only travel within the leg's physical reach.
function sumoRigSweep(foot,target,q){const R=sumoRig;return {x:foot.x+(target.x-foot.x)*q,z:foot.z+(target.z-foot.z)*q,h:4+Math.sin(q*Math.PI)*9}}
if(typeof module!=='undefined')module.exports={sumoRig,sumoRigLimb,sumoRigFrame,sumoRigSweep};
