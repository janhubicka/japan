'use strict';
// Fictional arcade power and elastic cartoon body size, not actual body weight.
const SUMO_FOODS=[
 {id:'candy',name:'Bonbón',gain:3,color:'#e87896'},{id:'mochi',name:'Mochi',gain:2,color:'#ffdf9a'},
 {id:'broccoli',name:'Brokolice',gain:-3,color:'#68a65d'},{id:'wasabi',name:'Wasabi!',gain:-1,color:'#a2be45'}
];
const SUMO_OPPONENTS=[
 {name:'Blesk z Rjógoku',tag:'Rychlé dlaně',color:'#9b5042',speed:167,push:270,wind:.56},
 {name:'Kamenná hora',tag:'Silný úchop',color:'#496b7b',speed:174,push:325,wind:.59},
 {name:'Velký šampion',tag:'Finta a výpad',color:'#58476b',speed:198,push:355,wind:.44}
];
const sumoClamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Elastic arcade proportions: both the silhouette and match physics follow
// this continuous game value. No relation to real nutrition or body mass.
function sumoBodyWidth(power){return .43+1.64*Math.pow(sumoClamp(power,0,85)/85,.82)}
function sumoFighterStats(power){const b=sumoClamp(power,0,85)/85;return {bulk:b,width:sumoBodyWidth(power),speed:248-108*b,resist:1.55-1.13*b,palm:65+310*b,gripTime:1.45+b*1.0,technique:1.20-.38*b}}
function sumoFear(power,op){return sumoClamp((power-(42+op*7))/27,0,1)}
function sumoPowerSet(s,value){
 const next=sumoClamp(value,0,85),old=s.power;if(next===old)return;
 s.bodyFrom=s.bodyPower??old;s.power=next;s.bodyFX=.52;s.bodySign=Math.sign(next-old);
}
function sumoMorphTick(s,dt){
 if(s.bodyFX>0){s.bodyFX=Math.max(0,s.bodyFX-dt);const q=1-s.bodyFX/.52;
  const eased=1-Math.pow(1-q,3);s.bodyPower=s.bodyFrom+(s.power-s.bodyFrom)*eased;
 }else{s.bodyPower=s.power;s.bodySign=0}
}

function sumoRandom(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function sumoRange(s,a,b){return a+(b-a)*sumoRandom(s)}
function newSumo(seed=Date.now()){return {seed:seed>>>0,power:4,bodyPower:4,bodyFX:0,bodySign:0,brothPower:4,broths:0,lostBowls:0,foodScore:0,enemyFood:0,bouts:0,attempts:0,mode:'museum',time:0,phase:'ready',note:'',noteTime:0,events:[]}}
function sumoEvent(s,kind,msg){s.note=msg;s.noteTime=1.55;s.events.push({kind,msg});}
function sumoStartBroth(s){
 Object.assign(s,{mode:'broth',phase:'ready',time:0,clock:30,x:640,v:0,face:1,bowls:[],throws:0,spawn:.9,broths:0,lostBowls:0,power:4,bodyPower:4,bodyFX:0,bodySign:0,brothPower:4,events:[],note:'',noteTime:0,dash:0,dashCool:0,
 rivals:[{x:185,target:185},{x:430,target:430},{x:860,target:860},{x:1095,target:1095}]});return s
}
function sumoSpawnBowl(s){
 const chef=Math.floor(sumoRandom(s)*5);
 const lane=395+chef*126,target=sumoRange(s,125,1155);
 s.bowls.push({chef,from:lane,to:target,age:-sumoRange(s,.53,.78),flight:sumoRange(s,1.10,1.65),caught:false,announced:false});s.throws++;
}
function sumoBrothDash(s){if(s.mode==='broth'&&s.phase==='play'&&s.dashCool<=0){s.dash=.20;s.dashCool=.8}}
function sumoBrothTick(s,dt,held,target=null){
 if(s.phase!=='play')return;
 sumoMorphTick(s,dt);s.time+=dt;s.clock=Math.max(0,30-s.time);s.noteTime=Math.max(0,s.noteTime-dt);s.dash=Math.max(0,s.dash-dt);s.dashCool=Math.max(0,s.dashCool-dt);
 const d=(held.right?1:0)-(held.left?1:0),dir=d||((target!=null&&Math.abs(target-s.x)>9)?Math.sign(target-s.x):0);
 if(dir)s.face=dir;
 s.v+=(dir*(s.dash>0?840:470)-s.v)*Math.min(1,dt*11);s.x=sumoClamp(s.x+s.v*dt,65,1215);
 if(s.clock>1.8){s.spawn-=dt;if(s.spawn<=0){sumoSpawnBowl(s);s.spawn=sumoRange(s,.75,1.30)}}
 s.rivals.forEach((r,i)=>{
  const candidates=s.bowls.filter(b=>!b.caught&&b.age>=0);let nearest=candidates.sort((a,b)=>Math.abs(a.to-r.x)-Math.abs(b.to-r.x))[0];
  const base=185+i*303;
  r.target=nearest?sumoClamp(nearest.to+Math.sin(s.time*3+i)*36,base-145,base+145):base+Math.sin(s.time*1.6+i)*53;
  r.x+=sumoClamp(r.target-r.x,-dt*156,dt*156);
 });
 for(const b of s.bowls){
  if(b.caught)continue;
  b.age+=dt;if(b.age>=0&&!b.announced){b.announced=true;sumoEvent(s,'throw','Kuchař: „DÓZO!“')}
  if(b.age>=b.flight){
   b.caught=true;b.resultAge=0;
   const near=Math.abs(b.to-s.x)<72+Math.min(s.power,32)*.65;
   if(near){s.broths++;sumoPowerSet(s,Math.min(65,s.power+2));b.result='player';sumoEvent(s,'catch',['„Miska přistála!“','„Vývar má vlastní vzdušný koridor!“','„Honza roste jako nafukovací balónek!“'][s.broths%3])}
   else{s.lostBowls++;b.result='rival';sumoEvent(s,'miss','Soupeř: „Itadakimasu!“')}
  }
 }
 for(const b of s.bowls)if(b.caught)b.resultAge+=dt;
 s.bowls=s.bowls.filter(b=>!b.caught||b.resultAge<.42);
 if(s.clock===0){s.brothPower=s.power;s.phase='done'}
}
function sumoStartFood(s){
 const deck=Array.from({length:18},(_,i)=>i<8?'candy':i<11?'mochi':i<16?'broccoli':'wasabi');
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(sumoRandom(s)*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 // Keep the first plate clearly edible, so the first reaction is teachable.
 if(!['candy','mochi'].includes(deck[0])){const j=deck.findIndex(v=>v==='candy');[deck[0],deck[j]]=[deck[j],deck[0]]}
 Object.assign(s,{mode:'food',phase:'ready',deck,index:0,time:0,dishPhase:'covered',slot:Math.floor(sumoRandom(s)*5),dishAge:0,wait:sumoRange(s,.65,1.45),reaction:.9,foodScore:0,enemyFood:0,foodMiss:0,falseStarts:0,lock:0,note:'',noteTime:0,events:[],power:s.brothPower,bodyPower:s.brothPower,bodyFX:0,bodySign:0});return s
}
function sumoFoodResolve(s,who){
 if(s.dishPhase!=='open')return;
 const f=SUMO_FOODS.find(f=>f.id===s.deck[s.index]);
 s.dishPhase='result';s.dishAge=0;s.eatenBy=who;
 if(who==='player'){sumoPowerSet(s,s.power+f.gain);s.foodScore++;sumoEvent(s,f.gain>0?'catch':'miss',f.id==='broccoli'?'PŠŠŠ! Herní balónek splaskl.':f.id==='wasabi'?'KÝCH! Wasabi nebyl bonbón!':f.name+'! +'+f.gain+' sumó síly')}
 else{s.enemyFood++;if(f.gain>0)s.foodMiss++;sumoEvent(s,f.gain>0?'miss':'catch',f.gain>0?'Soupeř byl rychlejší!':'Honza: „Zelený podvod? Tentokrát ne!“')}
}
function sumoEat(s){
 if(s.mode!=='food'||s.phase!=='play'||s.lock>0)return;
 if(s.dishPhase==='open')sumoFoodResolve(s,'player');
 else if(s.dishPhase==='covered'){s.falseStarts++;s.lock=.38;sumoEvent(s,'miss','Prázdný pokus! Tácek je ještě zavřený.')}
}
function sumoFoodTick(s,dt){
 if(s.phase!=='play')return;
 sumoMorphTick(s,dt);s.time+=dt;s.dishAge+=dt;s.lock=Math.max(0,s.lock-dt);s.noteTime=Math.max(0,s.noteTime-dt);
 if(s.dishPhase==='covered'&&s.dishAge>=s.wait){
  s.dishPhase='open';s.dishAge=0;s.reaction=sumoRange(s,.49,.95)-s.index*.009;
  sumoEvent(s,'reveal','TEĎ!')
 }else if(s.dishPhase==='open'&&s.dishAge>=s.reaction)sumoFoodResolve(s,'rival');
 else if(s.dishPhase==='result'&&s.dishAge>=.68){
  s.index++;if(s.index>=s.deck.length){s.phase='done';return}
  s.dishPhase='covered';s.slot=Math.floor(sumoRandom(s)*5);s.dishAge=0;s.wait=sumoRange(s,.53,1.22);s.eatenBy=null;
 }
}
const SUMO_RING_RADIUS=378;
const sumoVec=(a,b)=>{const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)||.001;return {x:x/d,z:z/d,d}};
const sumoRad=a=>Math.hypot(a.x-640,a.z);
const sumoDot=(a,b)=>a.x*b.x+a.z*b.z;
function sumoFeet(s,a,b,player){
 const n=sumoVec(a,b),mass=sumoClamp(((player?sumoBodyWidth(s.power):1.04+s.opponent*.15)-.43)/1.64,0,1);
 const step=Math.sin(a.walk)*Math.min(1,Math.hypot(a.vx,a.vz)/67)*9,spread=18+mass*15+(a.stance||0)*9,side=13+mass*12;
 return [-1,1].map((sg,i)=>({x:a.x+n.x*(sg*(spread+step)-7)-n.z*sg*side,z:a.z+n.z*(sg*(spread+step)-7)+n.x*sg*side,front:i===1}))
}
function sumoFootRadius(s,a,b,player){return Math.max(...sumoFeet(s,a,b,player).map(f=>sumoRad(f)))}

function sumoStartFight(s,opponent=s.bouts,versus=false){
 const o=SUMO_OPPONENTS[opponent];s.opponent=opponent;s.versus=versus;s.partyWins??=[0,0];s.mode='fight';s.phase='ready';s.time=0;s.clock=55;s.note='';s.noteTime=0;s.events=[];s.attempts++;
 s.bodyPower=s.power;s.bodyFX=0;s.bodySign=0;s.stats=sumoFighterStats(s.power);s.fear=sumoFear(s.power,opponent);
 const fighter=(x,z)=>({x,z,vx:0,vz:0,stamina:100,balance:100,attack:null,cool:0,hit:0,guard:false,walk:0,boots:0,drive:false,lean:0,stance:1,open:0,pressure:0,foot:0});
 s.p=fighter(470,0);s.e=fighter(810,0);s.e.fright=s.fear>.45;
 s.grip=null;s.fall=null;s.finishTechnique=null;s.hugoAt=sumoRange(s,14,19);s.bootDrop=null;s.bootUsed=0;s.impact=0;s.impactX=640;s.impactKind='drive';s.result=null;s.winner=null;s.referee=0;s.op=o;
 s.start=sumoRange(s,1.35,2.1);s.tachiai=0;s.falseStart=false;s.driveTime=0;s.guardTime=0;s.clinch=false;s.intent={kind:'approach',time:0,total:0};s.knock=0;s.pulse=0;s.lastPress=false;s.lastHold=false;s.ringOut=null;
 return s
}
function sumoFighterRadius(s,player){return player?43+29*sumoBodyWidth(s.power):79+s.opponent*6}
function sumoNear(s,extra=0){return sumoVec(s.p,s.e).d<=sumoFighterRadius(s,true)+sumoFighterRadius(s,false)+extra}
function sumoContactDist(s){return sumoFighterRadius(s,true)+sumoFighterRadius(s,false)-(s.grip?15:0)}
function sumoCanThrow(s,player=true,resolving=false){
 const a=player?s.p:s.e,b=player?s.e:s.p,owner=player?'player':'rival';
 return s.grip?.owner===owner&&s.grip.age>1.25&&s.grip.tension>=(player?.82+s.opponent*.13:.82)&&s.grip.pullLoad>=.38&&s.grip.turnLoad>=.44&&b.balance<=(player?62-s.opponent*8:54)&&a.balance>=40&&(resolving||a.stamina>=18)
}
function sumoCanTrip(s,player=true,resolving=false){
 const a=player?s.p:s.e,b=player?s.e:s.p,owner=player?'player':'rival';
 return sumoNear(s,20)&&a.balance>37&&(resolving||a.stamina>=14)&&b.balance<(player?(s.grip?.owner==='player'?56-s.opponent*4:48-s.opponent*4):62)&&
  (s.grip?.owner===owner&&s.grip.tension>.68&&s.grip.turnLoad>.60||b.open>.15||b.drive&&b.balance<52);
}
function sumoAttack(s,kind,player=true){
 if(s.mode!=='fight'||s.phase!=='play'||s.fall||s.ringOut||s.start>0)return;
 const p=player?s.p:s.e,owner=player?'player':'rival';
 if(kind==='palm'){p.pulse=.20;return} // compatibility: a short push, not a punch
 if(kind==='grapple'&&s.grip?.owner===owner)kind='throw';
 if(p.attack||p.cool>0||p.guard||p.stamina<({grapple:10,throw:18,sweep:14}[kind]??999))return;
 const speed=player?s.stats.technique:1.04,cost={grapple:10,throw:18,sweep:14}[kind];
 p.stamina-=cost;p.cool=kind==='grapple'?.65:1.04;p.attack={kind,age:0,wind:({grapple:.30,throw:.45,sweep:.37}[kind])/speed,done:false};
}
function sumoBoot(s){
 if(s.mode!=='fight'||s.phase!=='play'||s.fall||s.ringOut||!s.bootDrop)return;
 if(Math.hypot(s.p.x-s.bootDrop.x,s.p.z-s.bootDrop.z)<91&&s.bootDrop.ready){s.p.boots=4.2;s.bootDrop=null;s.bootUsed++;sumoEvent(s,'boots','Hugo: „KOVOVÉ BOTY! Teď se zapři!“')}
}
function sumoFinish(s,winner){if(s.phase!=='play')return;s.phase='done';s.winner=winner;s.result=winner==='player'?'win':'loss';if(s.versus){s.partyWins[winner==='player'?0:1]++;s.bouts=Math.max(s.bouts,s.opponent+1)}else if(winner==='player')s.bouts=Math.max(s.bouts,s.opponent+1);sumoEvent(s,winner==='player'?'win':'loss',s.finishTechnique?(winner==='player'?'勝ち！ ':'負け！ ')+s.finishTechnique:winner==='player'?'勝ち！ Honza vyhrál!':'負け！ Honza prohrál!')}
function sumoBeginFall(s,loser,technique,kind){
 if(s.fall)return;const a=loser==='player'?s.p:s.e,b=loser==='player'?s.e:s.p,n=sumoVec(b,a);
 s.finishTechnique=technique;s.fall={loser,age:0,dir:Math.sign(n.x)||1,dx:n.x,dz:n.z,kind,technique,ax:a.x,az:a.z,bx:b.x,bz:b.z};
 a.vx=a.vz=b.vx=b.vz=0;s.p.attack=s.e.attack=null;s.p.drive=s.e.drive=false;
 sumoEvent(s,'hit',technique+'! Rozhodčí zvedá vějíř!');
}
function sumoGrip(s,owner){
 s.grip={owner,age:0,remaining:4.6+(owner==='player'?s.stats.bulk*.85-s.opponent*.30:0),escape:0,tension:0,pullLoad:0,turnLoad:0,pattern:'',patternAge:0};
 const b=owner==='player'?s.e:s.p;b.balance=Math.max(0,b.balance-9);
 sumoEvent(s,'grip',owner==='player'?'MAWASHI! Táhni zpět nebo vykroč do strany.':'Soupeř drží pás! L + krok do strany.')
}
function sumoIntent(s,kind,duration){
 s.intent={kind,time:duration,total:duration};
 if(kind==='wind')sumoEvent(s,'warn','Soupeř sbírá sílu k náporu!');
 if(kind==='grip')sumoEvent(s,'warn','Soupeř hledá úchop za mawashi!');
 if(kind==='trip')sumoEvent(s,'warn','Pozor! Soupeř mění postoj k podmetu.');
 if(kind==='throw')sumoEvent(s,'warn','Soupeř se snaží otočit těžiště!');
}
function sumoFightTick(s,dt,held={},held2=null){
 if(s.phase!=='play')return;
 const p=s.p,e=s.e,st=s.stats,op=s.opponent,versus=!!s.versus&&!!held2;
 s.noteTime=Math.max(0,s.noteTime-dt);
 if(s.ringOut){s.ringOut.age+=dt;if(s.ringOut.age>=.9)sumoFinish(s,s.ringOut.winner);return}
 if(s.fall){s.fall.age+=dt;if(s.fall.age>=1.32){s.grip=null;sumoFinish(s,s.fall.loser==='player'?'rival':'player')}return}
 const driveKey=!!held.drive||(p.pulse||0)>0;p.pulse=Math.max(0,(p.pulse||0)-dt);
 if(s.start>0){
  if(driveKey&&!s.lastPress&&s.start>.15){s.falseStart=true;p.balance=82;p.stamina=87;sumoEvent(s,'warn','MATTA! Příliš brzy. Počkej na HAKKEYOI!')}
  if(versus&&held2.drive&&!s.lastPress2&&s.start>.15){e.balance=82;e.stamina=87;sumoEvent(s,'warn','P2 MATTA! Počkej na HAKKEYOI!')}s.lastPress2=versus&&held2.drive;
  s.start=Math.max(0,s.start-dt);s.lastPress=driveKey;
  if(s.start===0){s.tachiai=1.0;sumoIntent(s,'wind',sumoRange(s,.32,.66));sumoEvent(s,'start','HAKKEYOI! Tači-ai!')}
  return
 }
 s.time+=dt;s.clock=Math.max(0,55-s.time);s.tachiai=Math.max(0,s.tachiai-dt);s.impact=Math.max(0,s.impact-dt);p.boots=Math.max(0,p.boots-dt);
 const n=sumoVec(p,e),tangent={x:-n.z,z:n.x},contactDist=sumoContactDist(s),near=n.d<contactDist+20;
 s.clinch=n.d<contactDist+25;
 let dx=(held.right?1:0)-(held.left?1:0),dz=(held.down?1:0)-(held.up?1:0),dm=Math.hypot(dx,dz)||1;dx/=dm;dz/=dm;
 const move={x:dx,z:dz},ahead=sumoDot(move,n),side=sumoDot(move,tangent);
 p.guard=!!held.guard&&!p.attack;p.drive=driveKey&&!p.guard&&!p.attack&&p.stamina>5;
 s.driveTime=p.drive?Math.min(5,s.driveTime+dt):Math.max(0,s.driveTime-dt*1.6);s.guardTime=p.guard?Math.min(5,s.guardTime+dt):Math.max(0,s.guardTime-dt*1.1);
 for(const a of [p,e]){a.cool=Math.max(0,a.cool-dt);a.hit=Math.max(0,a.hit-dt);a.open=Math.max(0,a.open-dt)}
 // The rivals alternate deliberate footwork, commitment and recovery.
 const intent=s.intent;intent.time-=dt;
 if(!versus){
 if(intent.kind==='approach'&&near)sumoIntent(s,op>0&&sumoRandom(s)<.26?'grip':'wind',sumoRange(s,.42,.68)-op*.045);
 else if(intent.time<=0){
  const kind=intent.kind;
  if(kind==='wind')sumoIntent(s,op===2&&s.guardTime>.95&&sumoRandom(s)<.35?'grip':'drive',sumoRange(s,1.05,1.70)+op*.13);
  else if(kind==='drive') {e.open=.72-op*.13;sumoIntent(s,'recover',.73-op*.10)}
  else if(kind==='grip'||kind==='trip'||kind==='throw'){
   e.attack={kind,age:0,wind:.18,done:false};sumoIntent(s,'recover',.62-op*.07);
  } else if(kind==='brace'){e.open=.48;sumoIntent(s,'wind',.48-op*.055)}
  else if(kind==='feint'){sumoIntent(s,'grip',.32)}
  else if(!near)sumoIntent(s,'approach',.35);
  else if(s.grip?.owner==='rival'&&sumoCanThrow(s,false))sumoIntent(s,'throw',.38-op*.045);
  else if(s.grip?.owner==='rival'&&p.balance<60&&sumoCanTrip(s,false))sumoIntent(s,'trip',.35-op*.035);
  else if(s.grip?.owner==='player')sumoIntent(s,e.balance<48?'brace':sumoRandom(s)<.48?'wind':'brace',.55+op*.16);
  else if(e.stamina<24)sumoIntent(s,'brace',.85);
  else if(s.driveTime>1.45&&op>0)sumoIntent(s,op===2&&p.balance<65?'trip':'brace',.48);
  else if((p.guard||s.guardTime>1.2)&&sumoRandom(s)<.77)sumoIntent(s,'grip',.46-op*.05);
  else {const r=sumoRandom(s);sumoIntent(s,r<.23+op*.06?'grip':r>.84&&op>0?'feint':'wind',.50-op*.06)}
 }
 }
 const ai=s.intent,enemyGrip=s.grip?.owner==='rival',ownGrip=s.grip?.owner==='player';
 e.fright=s.fear>.30&&(s.time<2.1+s.fear*.8||e.open>.2||e.balance<32);
 e.guard=ai.kind==='brace'||ai.kind==='wind'||ai.kind==='feint';
 e.drive=ai.kind==='drive'&&e.stamina>4;
 let move2={x:0,z:0},ahead2=0,side2=0;
 if(versus){let x=(held2.right?1:0)-(held2.left?1:0),z=(held2.down?1:0)-(held2.up?1:0),m=Math.hypot(x,z)||1;move2={x:x/m,z:z/m};ahead2=-sumoDot(move2,n);side2=sumoDot(move2,tangent);
 e.guard=!!held2.guard&&!e.attack;e.drive=!!held2.drive&&!e.guard&&!e.attack&&e.stamina>5;e.fright=false;
 }
 // In deep contact J sustains a forward pressure; L drops the hips and braces.
 // An unopposed run into an opponent without J does not exert winning pressure.
 let pSpeed=st.speed*(p.guard?.50:p.drive?.64:p.attack?.50:1)*(p.boots?.72:1)*(p.balance<35?.76:1);
 let px=dx*pSpeed,pz=dz*pSpeed;
 if(p.drive&&Math.abs(dx)+Math.abs(dz)<.1){px=n.x*st.speed*.76;pz=n.z*st.speed*.76}
 if(p.drive&&ahead<.1&&Math.abs(side)>.2){px+=n.x*st.speed*.23;pz+=n.z*st.speed*.23}
 // Rival follows in a shallow arc; a committed charge keeps its original heading.
 if(ai.kind==='drive'&&!ai.heading)ai.heading={x:-n.x,z:-n.z};
 const heading=ai.heading||{x:-n.x,z:-n.z};
 let evx=-n.x*(s.op.speed*.83),evz=-n.z*(s.op.speed*.83),orbit=0;
 if(ai.kind==='drive'){evx=heading.x*s.op.speed*.87;evz=heading.z*s.op.speed*.87}
 else if(ai.kind==='approach'){orbit=Math.sin(s.time*1.5+op)*(op?43:15)}
 else if(ai.kind==='recover'){evx=n.x*16;evz=n.z*16;orbit=op?23:0}
 else if(ai.kind==='feint'){evx=n.x*15;evz=n.z*15;orbit=65*(Math.sin(s.time*2)>0?1:-1)}
 else{evx=-n.x*20;evz=-n.z*20;orbit=ai.kind==='brace'?18:0}
 evx+=tangent.x*orbit;evz+=tangent.z*orbit;
 if(e.fright){evx*=.73;evz*=.73}
 if(enemyGrip){evx-=n.x*10;evz-=n.z*10}
 if(versus){const speed=205*(e.guard?.50:e.drive?.64:e.attack?.50:1)*(e.balance<35?.76:1);evx=move2.x*speed;evz=move2.z*speed;orbit=side2*speed;
 if(e.drive&&Math.abs(move2.x)+Math.abs(move2.z)<.1){evx=-n.x*speed;evz=-n.z*speed}
 if(e.drive&&ahead2<.1&&Math.abs(side2)>.2){evx-=n.x*speed*.25;evz-=n.z*speed*.25}
 }
 // Both feet remain anchored in a low stance unless the load transfers.
 const pRate=p.drive?14+st.bulk*3:p.guard?(near&&e.drive?-7:8):15;
 p.stamina=sumoClamp(p.stamina+dt*(p.drive?-pRate:pRate),0,100);
 e.stamina=sumoClamp(e.stamina+dt*(e.drive?-13:e.guard?versus?8:21:12),0,100);
 const pRecover=p.guard?18:p.drive?2:p.attack?2:10,eRecover=e.guard?(s.grip?.owner==='player'?9:21):e.drive?2:ai.kind==='recover'?9:12;
 p.balance=sumoClamp(p.balance+dt*pRecover,0,100);e.balance=sumoClamp(e.balance+dt*eRecover,0,100);
 // Reach is checked against physical feet/hips, not a ranged attack box.
 if(s.grip){
  const g=s.grip,b=enemyGrip?p:e,a=enemyGrip?e:p;g.age+=dt;g.remaining-=dt;
  const tug=ownGrip?Math.max(0,-ahead):versus?Math.max(0,-ahead2):.65,turn=ownGrip?Math.abs(side):versus?Math.abs(side2):.65;
  const pull=ownGrip||versus?tug+turn*1.05:ai.kind==='brace'||ai.kind==='throw'?1:.45;
  const pattern=tug>turn?'pull':'turn';
  if(pattern===g.pattern&&pull>.25)g.patternAge+=dt;else{g.patternAge=0;g.pattern=pattern}
  const counter=(ownGrip||versus)&&g.patternAge>1.15&&op>0;
  g.pullLoad=sumoClamp(g.pullLoad+dt*tug*.72,0,1.1);g.turnLoad=sumoClamp(g.turnLoad+dt*turn*.67,0,1.1);
  g.tension=sumoClamp(g.tension+dt*(pull*(counter?.32:.60)-(pull<.25?.52:0)),0,1.35);
  if(p.guard&&enemyGrip)g.escape+=dt*(.24+Math.abs(side)*1.8);
  else if(versus&&ownGrip&&e.guard)g.escape+=dt*(.24+Math.abs(side2)*1.8);
  else if(!versus&&ownGrip&&(e.guard||op===2&&ai.kind==='recover'))g.escape+=dt*(.16+op*.19)*(pull>.7?.85:1.55)*(counter?1.65:1);
  else g.escape=Math.max(0,g.escape-dt*.3);
  b.balance=sumoClamp(b.balance-dt*(pull*(13+(enemyGrip?op*5:st.technique*5))*(counter?.60:1)+g.tension*8),0,100);
  a.stamina=Math.max(0,a.stamina-dt*(2+g.tension*2));
  if(g.remaining<=0||g.escape>=1||n.d>contactDist+62){s.grip=null;sumoEvent(s,'warn','Úchop povolil!')}
 }
 // For each wrestling technique, a wrong timing costs balance and stamina.
 for(const [a,b,player] of [[p,e,true],[e,p,false]]){
  const at=a.attack;if(!at)continue;at.age+=dt;
  if(!at.done&&at.age>=at.wind){
   at.done=true;const owner=player?'player':'rival',other=player?'rival':'player',grip=s.grip?.owner===owner;
   if(at.kind==='grapple'){
    if(sumoNear(s,20)&&(!s.grip||s.grip.owner!==owner&&b.balance<39)&&(!b.guard||b.open>.1||b.balance<55)&&(!player||op<2||b.balance<70||b.stamina<48||b.open>.045)){
     sumoGrip(s,owner)
    }else if(player){a.balance=Math.max(0,a.balance-15);a.open=.30;sumoEvent(s,'miss',s.grip?'Pás je sevřený! Nejdřív se uvolni.':'Úchop odražen. Využij otevřený postoj.')}
   }else if(at.kind==='throw'||at.kind==='sweep'){
    // A belt throw is set up by pulling/turning the rival's center of gravity.
    // A leg trip is possible only when the rival's weight is actually shifting.
    const ok=sumoNear(s,24)&&(at.kind==='throw'?sumoCanThrow(s,player,true):sumoCanTrip(s,player,true))&&!(b.boots>0&&b.balance>42);
    if(ok){sumoBeginFall(s,other,at.kind==='throw'?'Uwatenage · hod za mawashi':'Sotogake · podmet',at.kind);return}
    a.balance=Math.max(0,a.balance-(at.kind==='throw'?23:19));a.open=.65;
    if(at.kind==='throw'&&grip){s.grip.tension*=.35;s.grip.remaining-=.65}
    if(player)sumoEvent(s,'miss',at.kind==='throw'?'Soupeř stále stojí pevně. Nejdřív ho vychyl!':'Podmet netrefil zatíženou nohu!')
   }
  }
  if(at.age>=at.wind+.22)a.attack=null
 }
 // Acceleration and momentum are gentle, not knockback from punches.
 const follow=(a,x,z)=>{a.vx+=(x-a.vx)*Math.min(1,dt*9);a.vz+=(z-a.vz)*Math.min(1,dt*9)};
 if(near){
  // Lateral footwork can evade a fully committed charge, opening the belt.
  if(!versus&&e.drive&&Math.abs(side)>.65&&Math.abs(sumoDot(n,{x:-heading.x,z:-heading.z}))<.87){
   e.open=Math.max(e.open,.65);e.balance=Math.max(0,e.balance-dt*(15-op*2));
  }
  // Body-to-body pressure, stronger with mawashi but never instantaneous.
  let pForce=p.drive?(58+st.bulk*104)*(p.stamina/100*.45+.55)*(p.balance/100*.65+.35):0;
  let eForce=e.drive?(versus?105+st.bulk*60:91+op*21)*(e.stamina/100*.40+.60)*(e.balance/100*.47+.53):0;
  if(s.tachiai>0&&!s.falseStart&&p.drive)pForce*=1.24;
  if(p.drive&&s.driveTime>1.8&&e.guard){pForce*=.47;p.balance=Math.max(0,p.balance-dt*(14+op*5))}
  if(p.drive&&s.grip?.owner==='player')pForce*=1.30;
  if(e.drive&&s.grip?.owner==='rival')eForce*=1.23;
  if(e.fright)eForce*=.86;
  if(p.guard||p.boots>0)eForce*=p.boots>0?.27:.42;
  if(e.guard)pForce*=.43;
  if(p.open>.1)eForce*=1.35;
  if(e.open>.1)pForce*=1.35;
  // Passive opponents can't be marched across the ring merely with arrows.
  const shove=(pForce-eForce*(1.30-st.bulk*.55)),pairSpeed=sumoClamp(shove*.52,-98,98);
  p.pressure=pForce;e.pressure=eForce;
  const lateralP=(dx*tangent.x+dz*tangent.z)*pSpeed*.70,lateralE=orbit*(versus?.65:.40);
  const shared=s.grip?((ownGrip?lateralP:lateralE)*.72):0;
  // During a grip retreat/turn, interlocked wrestlers move and turn as a pair.
  const retreat=s.grip?(ownGrip?Math.min(0,ahead)*42:enemyGrip?versus?-Math.min(0,ahead2)*42:15:0):0;
  const close=(p.drive||e.drive||s.grip)?Math.max(0,n.d-contactDist)*2.7:0;
  px=n.x*(pairSpeed+retreat+close*.5+(ahead<0&&!s.grip?ahead*pSpeed*.7:0))+tangent.x*(lateralP+shared*.25);
  pz=n.z*(pairSpeed+retreat+close*.5+(ahead<0&&!s.grip?ahead*pSpeed*.7:0))+tangent.z*(lateralP+shared*.25);
  evx=n.x*(pairSpeed+retreat-close*.5+(versus&&ahead2<0&&!s.grip?-ahead2*110:0))+tangent.x*(lateralE+shared);
  evz=n.z*(pairSpeed+retreat-close*.5+(versus&&ahead2<0&&!s.grip?-ahead2*110:0))+tangent.z*(lateralE+shared);
  if(pForce>0&&!e.guard)e.balance=Math.max(0,e.balance-dt*(pForce/14+(ownGrip?7:0)));
  if(eForce>0&&!p.guard)p.balance=Math.max(0,p.balance-dt*(eForce/11+(enemyGrip?7:0)));
  if(p.drive&&p.stamina<20)p.balance=Math.max(0,p.balance-dt*12);
  if(e.drive&&e.stamina<20)e.balance=Math.max(0,e.balance-dt*9);
  // A low stance converts an attacking lunge into a counter opportunity.
  if(p.guard&&e.drive&&Math.abs(side)>.55){e.balance=Math.max(0,e.balance-dt*(6+st.technique*4))}
  if(versus&&e.guard&&p.drive&&Math.abs(side2)>.55)p.balance=Math.max(0,p.balance-dt*10);
  if(e.guard&&p.drive){p.balance=Math.max(0,p.balance-dt*(12+op*3))}
 }else{p.pressure=e.pressure=0}
 follow(p,px,pz);follow(e,evx,evz);for(const a of [p,e]){a.x+=a.vx*dt;a.z+=a.vz*dt;a.walk+=Math.hypot(a.vx,a.vz)*dt/15}
 const nn=sumoVec(p,e),limit=sumoContactDist(s);
 if(nn.d<limit){const d=limit-nn.d,weight=p.boots>0?.16:sumoClamp(.56-st.bulk*.14,.38,.56);
  p.x-=nn.x*d*weight;p.z-=nn.z*d*weight;e.x+=nn.x*d*(1-weight);e.z+=nn.z*d*(1-weight)
 }
 if(s.grip){const nn=sumoVec(p,e);if(nn.d>limit+9&&nn.d<limit+62){const d=nn.d-(limit+9);p.x+=nn.x*d*.48;p.z+=nn.z*d*.48;e.x-=nn.x*d*.52;e.z-=nn.z*d*.52}}
 for(const a of [p,e]){a.stance+=( (a.guard?.98:a.drive?.76:near?.70:.47)-a.stance)*Math.min(1,dt*7);a.lean+=((a.guard?.04:a.drive?.34:near?.24:.12)-a.lean)*Math.min(1,dt*8)}
 if(!s.bootDrop&&s.time>=s.hugoAt){const r=sumoRad(p)||1;s.bootDrop={x:640+(p.x-640)*Math.min(1,270/r),z:p.z*Math.min(1,270/r),age:0,ready:false};s.hugoAt=s.time+sumoRange(s,19,24);sumoEvent(s,'boots','Hugo běží s kovovými botami!')}
 if(s.bootDrop){s.bootDrop.age+=dt;s.bootDrop.ready=s.bootDrop.age>=.9;if(s.bootDrop.age>7.5)s.bootDrop=null}
 const pf= sumoFootRadius(s,p,e,true),ef=sumoFootRadius(s,e,p,false);
 if(pf>SUMO_RING_RADIUS||ef>SUMO_RING_RADIUS){
  const winner=pf>ef?'rival':'player',gripping=s.grip?.owner===winner;
  s.finishTechnique=gripping?'Yorikiri · vytlačení v úchopu':s.clinch?'Oshidashi · vytlačení dlaněmi':'Vlastní krok mimo kruh';
  s.ringOut={winner,age:0};p.vx=p.vz=e.vx=e.vz=0;p.drive=e.drive=false;p.attack=e.attack=null;s.grip=null;sumoEvent(s,'hit',s.finishTechnique);return
 }
 // Collapse requires genuinely depleted balance; never an invisible damage KO.
 if(p.balance<=.1&&e.drive){sumoBeginFall(s,'player','Oshitaoshi · ztráta rovnováhy','sweep');return}
 if(e.balance<=.1&&p.drive){sumoBeginFall(s,'rival','Oshitaoshi · ztráta rovnováhy','sweep');return}
 if(s.clock===0){s.finishTechnique='Čas vypršel · rozhodnutí rozhodčího (hra)';sumoFinish(s,versus?(p.balance+ p.stamina*.25-sumoRad(p)*.08>=e.balance+e.stamina*.25-sumoRad(e)*.08?'player':'rival'):sumoRad(e)>sumoRad(p)+30&&p.balance>e.balance-12?'player':'rival')}
}
if(typeof module!=='undefined')module.exports={SUMO_FOODS,SUMO_OPPONENTS,newSumo,sumoStartBroth,sumoBrothTick,sumoBrothDash,sumoStartFood,sumoEat,sumoFoodTick,sumoStartFight,sumoAttack,sumoBoot,sumoFightTick,sumoNear,sumoFighterRadius,sumoBodyWidth,sumoFighterStats,sumoFear,sumoPowerSet,sumoMorphTick,sumoVec,sumoRad,sumoCanThrow,sumoCanTrip,sumoContactDist,sumoFeet,sumoFootRadius};
