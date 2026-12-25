'use strict';
// An original spatial arcade fighter. Model is independent of DOM and rendering.
const ATM_ARENA={left:54,right:906,floor:422,limit:65};
const ATM_FIGHTERS={
  0:{name:'Honza',speed:269,jump:590,damage:1.07,reach:1,energy:1.15,tag:'Vyvážený boj · rychlé Kiai'},
  1:{name:'Eva',speed:288,jump:600,damage:1,reach:1,energy:1,tag:'Rychlé nohy'},
  2:{name:'Tomáš',speed:245,jump:565,damage:1.16,reach:1,energy:1,tag:'Silnější zásahy'},
  3:{name:'Hugo',speed:314,jump:635,damage:.96,reach:.96,energy:1.15,tag:'Rychlý skok a úhyb'},
  4:{name:'Ema',speed:330,jump:655,damage:.91,reach:.91,energy:1.48,tag:'Hbitost · Kiai expertka'}
};
const ATM_STRIKES={
 punch:{name:'ÚDER',wind:.10,live:.13,end:.17,reach:147,damage:9,push:105,meter:12},
 kick:{name:'KOP',wind:.20,live:.18,end:.25,reach:191,damage:14,push:200,meter:17},
 special:{name:'KIAI!',wind:.16,live:.30,end:.38,reach:248,damage:30,push:290,meter:0}
};
const ATM_ATTACKS={
 glove:{name:'RAZÍTKO!',wind:.48,live:.18,end:.56,reach:194,damage:12,push:175},
 charge:{name:'EXPRESNÍ PŘEVOD!',wind:.64,live:.46,end:.69,reach:139,damage:19,push:390},
 coins:{name:'MINCOVÁ LAVINA!',wind:.53,live:.20,end:.64,damage:13},
 receipt:{name:'ÚČTENKA NINJA!',wind:.49,live:.14,end:.56,damage:13},
 slam:{name:'STORNO!',wind:.62,live:.20,end:.70,reach:224,damage:22,push:300}
};
const atmClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const atmSign=(v)=>v<0?-1:1;
function newAtmDuel(seed=1,person=1,humanBoss=false){
 return {seed:(seed|0)||1,person,profile:ATM_FIGHTERS[person]||ATM_FIGHTERS[1],
 humanBoss,bossHeld:{},bossQueue:[],phase:'intro',time:0,total:0,remaining:ATM_ARENA.limit,result:null,accum:0,
 p:{x:235,y:0,vy:0,face:1,hp:100,max:100,meter:0,attack:null,stun:0,knock:0,guard:false,crouch:false,walk:0,combo:0,comboTime:0,flash:0},
 b:{x:728,y:0,face:-1,hp:humanBoss?125:215,max:humanBoss?125:215,attack:null,stun:0,knock:0,guard:false,walk:0,wait:.75,turn:0,flash:0,enraged:false,guardKind:null,lastHit:null,repeat:0},
 held:{},queue:[],projectiles:[],effects:[],audioEvents:[],event:0,lastEvent:null,hitstop:0,shake:0,remark:'BANKOMAT SE ROZČÍLIL!',remarkTime:3
 }
}
const ATM_ROSTER_DELAY=1.1;
function atmRosterReady(d){return d.phase==='lost'&&d.time>=ATM_ROSTER_DELAY}
function atmRematch(d,person,seed){return atmRosterReady(d)&&Number.isInteger(person)&&Object.hasOwn(ATM_FIGHTERS,person)?newAtmDuel(seed,person,d.humanBoss):null}
function atmRand(d){d.seed=(Math.imul(d.seed,1664525)+1013904223)|0;return (d.seed>>>0)/4294967296}
function atmStart(d){if(d.phase!=='intro')return false;d.phase='fight';d.time=0;d.remark='DO BOJE!';d.remarkTime=1.35;return true}
function atmPress(d,key){
 if(d.phase!=='fight'||d.held[key])return;
 d.held[key]=true;
 if(['jump','punch','kick','special'].includes(key))d.queue.push({key,ttl:.18});
}
function atmRelease(d,key){delete d.held[key]}
function atmBossPress(d,key){if(!d.humanBoss||d.phase!=='fight'||d.bossHeld[key])return;d.bossHeld[key]=true;if(ATM_ATTACKS[key])d.bossQueue.push({key,ttl:.24})}
function atmBossRelease(d,key){delete d.bossHeld[key]}
function atmClear(d){d.held={};d.queue=[];d.bossHeld={};d.bossQueue=[]}
function atmEvent(d,kind,x,y,label){d.effects.push({kind,x,y,label,age:0});d.event++;d.lastEvent={kind,label};d.shake=Math.max(d.shake,kind==='special'?13:kind==='hit'?7:kind==='block'?3:0)}
function atmSound(d,cue){d.audioEvents.push(cue);if(d.audioEvents.length>32)d.audioEvents.shift()}
function atmEnd(d,result){d.phase=result;d.result=result;d.time=0;atmClear(d);d.p.attack=null;d.b.attack=null;d.p.guard=false;d.b.guard=false;d.p.crouch=false;d.projectiles=[];d.remark=result==='won'?'SUMIMASEN!':'BANKOMAT VÍTĚZÍ!';d.remarkTime=99;atmEvent(d,result,d.b.x,200,d.remark);atmSound(d,result==='won'?'surrender':'rage')}
function atmAttackPlayer(d,kind){
 const p=d.p,m=ATM_STRIKES[kind];
 if(!m||p.stun>0||p.attack||p.guard)return false;
 if(kind==='special'&&p.meter<60){d.remark='Kiai potřebuje 60 energie.';d.remarkTime=.9;return true}
 if(kind==='special')p.meter-=60;
 if(Math.abs(d.b.x-p.x)>1)p.face=atmSign(d.b.x-p.x);
 p.attack={kind,t:0,spent:false,face:p.face,crouch:p.crouch};p.guard=false;p.crouch=false;
 atmSound(d,'whoosh');return true
}
function atmPlayerHit(d,a,m){
 const {p,b}=d,dir=a.face,dist=(b.x-p.x)*dir;
 if(dist<0||dist>m.reach*d.profile.reach||p.y>174)return false;
 a.spent=true;
 let damage=m.damage*d.profile.damage;
 if(b.guard&&(d.humanBoss||a.kind===b.guardKind)){damage=2;atmSound(d,'block');atmEvent(d,'block',b.x-dir*65,ATM_ARENA.floor-110,'KRYT!');p.meter=Math.min(100,p.meter+5);b.knock=dir*48;b.wait=Math.max(b.wait,.40)}
 else{
  // Kicking cracks the cash drawer's guard; a committed heavy ATM attack has armor.
  if(b.guard){damage+=3;b.guard=false;b.guardKind=null}
  b.flash=.20;b.knock=dir*m.push;b.stun=.15;
  if(b.attack&&b.attack.kind!=='charge'&&b.attack.kind!=='slam'&&b.attack.t<b.attack.wind*.58){b.attack=null;b.wait=.28}
  b.wait=Math.max(b.wait,.20);
  b.repeat=b.lastHit===a.kind?b.repeat+1:1;b.lastHit=a.kind;
  if(!d.humanBoss&&b.repeat>=2&&a.kind!=='special'&&!b.attack){b.guard=true;b.guardKind=a.kind;b.wait=.72;b.repeat=0}
  p.combo=p.comboTime>0?p.combo+1:1;p.comboTime=1.16;
  p.meter=Math.min(100,p.meter+m.meter*d.profile.energy);d.hitstop=a.kind==='special'?.075:.045;
  atmSound(d,a.kind);atmEvent(d,a.kind==='special'?'special':'hit',b.x-dir*63,ATM_ARENA.floor-(a.kind==='kick'?72:135),p.combo>1?p.combo+'× KOMBO!':a.kind==='special'?'KIAI!':a.kind==='kick'?'PRÁSK!':'BUM!');
 }
 b.hp=Math.max(0,b.hp-damage);
 if(b.hp<=0){atmEnd(d,'won');return true}
 if(!b.enraged&&b.hp<=b.max*.45){b.enraged=true;b.wait=.15;d.remark='ATM: REŽIM BEZ LIMITU!';d.remarkTime=2;atmSound(d,'rage');atmEvent(d,'rage',b.x,130,'BEZ LIMITU!')}
 return true
}
function atmHurt(d,damage,dir,push,low=false){
 const p=d.p;if(p.flash>0||d.phase!=='fight')return;
 const blocks=p.guard&&p.face===-dir;
 p.hp=Math.max(0,p.hp-(blocks?Math.max(1,Math.round(damage*.17)):damage));
 p.knock=dir*push*(blocks?.53:1);p.stun=blocks?.13:.34;p.flash=blocks?.13:.37;p.attack=null;
 p.meter=Math.min(100,p.meter+(blocks?15:9)*d.profile.energy);
 if(!blocks){p.vy=p.y>0?Math.max(p.vy,100):0;p.combo=0;p.comboTime=0;d.hitstop=.045}
 atmSound(d,blocks?'block':push>=300?'kick':'punch');atmEvent(d,blocks?'block':'hit',p.x,p.y?ATM_ARENA.floor-p.y-80:ATM_ARENA.floor-90,blocks?'KRYT!':'AU!');
 if(p.hp<=0)atmEnd(d,'lost');
}
function atmBossChoose(d){
 const {p,b}=d,dist=Math.abs(p.x-b.x);b.face=atmSign(p.x-b.x);
 if(dist>290){
  const kinds=b.enraged?['charge','coins','receipt','charge']:['coins','receipt','charge'];
  atmBossAttack(d,kinds[Math.floor(atmRand(d)*kinds.length)]);return;
 }
 if(dist<200&&b.turn%5===3&&atmRand(d)>.22){b.guard=true;b.guardKind=b.lastHit==='kick'?'kick':'punch';b.wait=.67;b.turn++;return}
 const kinds=dist>210?['charge','receipt','coins']:b.enraged?['glove','slam','coins','slam']:['glove','slam','coins'];
 atmBossAttack(d,kinds[Math.floor(atmRand(d)*kinds.length)]);
}
function atmBossAttack(d,kind){
 const b=d.b,m=ATM_ATTACKS[kind],factor=b.enraged?.79:1;
 b.guard=false;b.guardKind=null;b.attack={kind,t:0,wind:m.wind*factor,live:m.live,end:m.end*factor,spent:false,face:b.face};b.turn++;
 if(kind==='charge'||kind==='slam')atmSound(d,'charge');
 else if(kind==='glove')atmSound(d,'whoosh');
}
function atmProjectile(d,kind,dir){
 const b=d.b,isCoin=kind==='coins',speed=b.enraged?440:365;
 d.projectiles.push({kind,x:b.x+dir*70,y:isCoin?25:135,v:dir*speed,life:3,damage:ATM_ATTACKS[kind].damage});atmSound(d,kind);
}
function atmStep(d,dt){
 d.total+=dt;d.time+=dt;
 d.effects=d.effects.filter(e=>(e.age+=dt)<1.02);d.shake=Math.max(0,d.shake-29*dt);d.remarkTime=Math.max(0,d.remarkTime-dt);
 if(d.phase!=='fight')return;
 if(d.hitstop>0){d.hitstop=Math.max(0,d.hitstop-dt);return}
 const {p,b}=d;
 d.remaining=Math.max(0,d.remaining-dt);
 if(!d.remaining){atmEnd(d,d.humanBoss&&p.hp/p.max>b.hp/b.max?'won':'lost');return}
 for(const f of [p,b]){f.stun=Math.max(0,f.stun-dt);f.flash=Math.max(0,f.flash-dt);f.x+=f.knock*dt;f.knock*=Math.pow(.008,dt)}
 p.comboTime=Math.max(0,p.comboTime-dt);if(!p.comboTime)p.combo=0;
 const dx=(d.held.right?1:0)-(d.held.left?1:0);
 if(!p.attack&&!p.stun)p.face=atmSign(b.x-p.x);
 p.guard=!!d.held.guard&&p.y===0&&!p.attack&&!p.stun;
 p.crouch=!!d.held.down&&p.y===0&&!p.attack;
 for(const k of d.queue){
  if(k.ttl<=0)continue;
  if(k.key==='jump'&&p.y===0&&!p.stun&&!p.guard&&!p.attack){p.vy=d.profile.jump;p.y=.01;k.ttl=0;p.crouch=false;atmSound(d,'whoosh')}
  else if(k.key!=='jump'&&atmAttackPlayer(d,k.key))k.ttl=0;
 }
 d.queue=d.queue.filter(k=>(k.ttl-=dt)>0);
 const moveFactor=p.stun?0:p.attack?(p.attack.kind==='special'?.65:p.y>0?.6:.15):p.guard?.33:p.crouch?.22:1;
 p.x+=dx*d.profile.speed*moveFactor*dt;p.walk+=Math.abs(dx*moveFactor)*dt*11;
 if(p.y>0||p.vy>0){p.y+=p.vy*dt;p.vy-=1500*dt;if(p.y<=0){p.y=0;p.vy=0}}
 if(p.attack){
  const a=p.attack,m=ATM_STRIKES[a.kind];a.t+=dt;
  if(a.t>=m.wind&&a.t<m.wind+m.live&&!a.spent){
   if(a.kind==='special')p.x+=a.face*260*dt;
   atmPlayerHit(d,a,m);
   if(d.phase!=='fight')return;
  }
  if(a.t>=m.wind+m.live+m.end)p.attack=null;
 }
 if(!b.attack){
  b.face=atmSign(p.x-b.x);b.wait-=dt;
  if(d.humanBoss){
   b.guard=!!d.bossHeld.guard&&!b.stun;
   const move=(d.bossHeld.right?1:0)-(d.bossHeld.left?1:0);
   if(!b.stun){b.x+=move*(b.guard?68:b.enraged?235:205)*dt;b.walk+=Math.abs(move)*dt*10;
    if(!b.guard&&b.wait<=0&&d.bossQueue.length){atmBossAttack(d,d.bossQueue.shift().key)}
   }
   d.bossQueue=d.bossQueue.filter(a=>(a.ttl-=dt)>0);
  }else if(b.guard){if(b.wait<=0){b.guard=false;b.guardKind=null;b.wait=.14}}
  else if(!b.stun){
   const dist=Math.abs(p.x-b.x);
   if(dist>153){const speed=b.enraged?178:138;b.x+=b.face*speed*dt;b.walk+=dt*9}
   if(b.wait<=0)atmBossChoose(d);
  }
 }else{
  const a=b.attack,m=ATM_ATTACKS[a.kind];a.t+=dt;
  if(a.t>=a.wind&&a.t<a.wind+a.live){
   if(a.kind==='charge'){b.x+=a.face*(b.enraged?510:440)*dt;b.walk+=dt*18}
   if(!a.spent){
    if(a.kind==='receipt'||a.kind==='coins'){atmProjectile(d,a.kind,a.face);a.spent=true}
    else if((p.x-b.x)*a.face>=-18&&Math.abs(p.x-b.x)<m.reach&&p.y<(a.kind==='glove'?95:a.kind==='charge'?125:62)){
     a.spent=true;atmHurt(d,m.damage,a.face,m.push,a.kind==='slam');if(d.phase!=='fight')return;
    }
   }
  }
  if(a.t>=a.wind+a.live+a.end){b.attack=null;b.wait=b.enraged?.15:.26}
 }
 // No overlapping on the ground; a sufficiently high jump can vault the machine.
 p.x=atmClamp(p.x,ATM_ARENA.left,ATM_ARENA.right);
 b.x=atmClamp(b.x,ATM_ARENA.left+29,ATM_ARENA.right-29);
 const space=98-Math.min(55,p.y*.35);
 if(Math.abs(p.x-b.x)<space&&p.y<145){
  const dir=atmSign(b.x-p.x);const mid=(p.x+b.x)/2;
  p.x=atmClamp(mid-dir*space/2,ATM_ARENA.left,ATM_ARENA.right);
  b.x=atmClamp(p.x+dir*space,ATM_ARENA.left+29,ATM_ARENA.right-29);
  p.x=atmClamp(b.x-dir*space,ATM_ARENA.left,ATM_ARENA.right);
 }
 for(const o of d.projectiles){
  const old=o.x;o.x+=o.v*dt;o.life-=dt;
  if(Math.min(old,o.x)-30<p.x&&Math.max(old,o.x)+30>p.x){
   const low=o.kind==='coins',hit=low?p.y<52:!p.crouch&&p.y<155;
   if(hit){o.life=0;atmHurt(d,o.damage,atmSign(o.v),185,low);if(d.phase!=='fight')return}
  }
 }
 d.projectiles=d.projectiles.filter(o=>o.life>0&&o.x>-80&&o.x<1040);
}
function atmTick(d,dt){
 if(d.phase==='intro')return;
 d.accum+=Math.max(0,Math.min(.15,dt));
 while(d.accum>=1/60){d.accum-=1/60;atmStep(d,1/60)}
}
if(typeof module!=='undefined')module.exports={ATM_ARENA,ATM_FIGHTERS,ATM_STRIKES,ATM_ATTACKS,newAtmDuel,atmRosterReady,atmRematch,atmStart,atmPress,atmRelease,atmClear,atmTick,atmBossPress,atmBossRelease}
