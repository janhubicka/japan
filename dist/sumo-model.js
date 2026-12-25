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
function sumoStartFight(s,opponent=s.bouts){
 const o=SUMO_OPPONENTS[opponent];s.opponent=opponent;s.mode='fight';s.phase='ready';s.time=0;s.clock=38;s.note='';s.noteTime=0;s.events=[];s.attempts++;
 s.bodyPower=s.power;s.bodyFX=0;s.bodySign=0;s.stats=sumoFighterStats(s.power);s.fear=sumoFear(s.power,opponent);
 s.p={x:435,v:0,stamina:100,balance:100,attack:null,cool:0,hit:0,guard:false,walk:0,boots:0};
 s.e={x:845,v:0,stamina:100,balance:100,attack:null,cool:1+s.fear*.65,hit:0,guard:false,walk:0,fright:s.fear>.45};
 s.grip=null;s.fall=null;s.finishTechnique=null;s.hugoAt=sumoRange(s,3.8,5.9);s.bootDrop=null;s.bootUsed=0;s.impact=0;s.impactX=640;s.impactKind='palm';s.result=null;s.winner=null;s.referee=0;s.op=o;return s
}
function sumoFighterRadius(s,player){return player?38+51*sumoBodyWidth(s.power):85+s.opponent*6}
function sumoNear(s,extra=0){return Math.abs(s.e.x-s.p.x)<=sumoFighterRadius(s,true)+sumoFighterRadius(s,false)+extra}
function sumoAttack(s,kind){
 if(s.mode!=='fight'||s.phase!=='play'||s.fall)return;
 const p=s.p,activeGrip=s.grip?.owner==='player';
 if(kind==='grapple'&&activeGrip)kind='throw';
 const cost={palm:10,grapple:13,throw:23,sweep:17}[kind];
 if(cost===undefined||p.attack||p.cool>0||p.stamina<cost||p.guard||p.hit>.18)return;
 const agile=s.stats.technique;
 p.stamina-=cost;p.attack={kind,age:0,wind:({palm:.12,grapple:.25,throw:.28,sweep:.25}[kind])/agile,done:false};
 p.cool=kind==='palm'?(.57-s.stats.bulk*.19):({grapple:.46,throw:.9,sweep:.75}[kind])/agile;
}
function sumoBoot(s){
 if(s.mode!=='fight'||s.phase!=='play'||s.fall||!s.bootDrop)return;
 if(Math.abs(s.p.x-s.bootDrop.x)<115&&s.bootDrop.ready){s.p.boots=5;s.bootDrop=null;s.bootUsed++;sumoEvent(s,'boots','Hugo: „KOVOVÉ BOTY! Teď ani krok zpět!“')}
}
function sumoFinish(s,winner){if(s.phase!=='play')return;s.phase='done';s.winner=winner;s.result=winner==='player'?'win':'loss';if(winner==='player')s.bouts=Math.max(s.bouts,s.opponent+1);sumoEvent(s,winner==='player'?'win':'loss',s.finishTechnique?(winner==='player'?'勝ち！ ':'負け！ ')+s.finishTechnique:winner==='player'?'勝ち！ Honza vyhrál!':'負け！ Honza skončil za kruhem!')}
function sumoBeginFall(s,loser,technique){
 if(s.fall)return;s.finishTechnique=technique;s.fall={loser,age:0,dir:Math.sign((loser==='player'?s.p.x-s.e.x:s.e.x-s.p.x))||1,technique};
 s.grip=null;s.p.v=s.e.v=0;sumoEvent(s,'hit',technique.toUpperCase()+'! Rozhodčí zvedá vějíř!');
}
function sumoGrip(s,owner){
 s.grip={owner,age:0,remaining:owner==='player'?s.stats.gripTime:1.56,escape:0};
 const b=owner==='player'?s.e:s.p;b.balance=Math.max(0,b.balance-19);
 s.impact=.38;s.impactKind='grapple';s.impactX=(s.p.x+s.e.x)/2;
 sumoEvent(s,'hit',owner==='player'?'MAWASHI! Honza drží pás. K = hod, U = podmet!':'Soupeř drží Honzův pás! Krytem se vymaníš.')
}
function sumoFightTick(s,dt,held){
 if(s.phase!=='play')return;
 if(s.fall){s.fall.age+=dt;s.impact=Math.max(0,s.impact-dt);if(s.fall.age>=1.05)sumoFinish(s,s.fall.loser==='player'?'rival':'player');return}
 const p=s.p,e=s.e,o=s.op,st=s.stats;s.time+=dt;s.clock=Math.max(0,38-s.time);s.noteTime=Math.max(0,s.noteTime-dt);s.impact=Math.max(0,s.impact-dt);p.boots=Math.max(0,p.boots-dt);
 for(const a of [p,e]){a.cool=Math.max(0,a.cool-dt);a.hit=Math.max(0,a.hit-dt);a.stamina=Math.min(100,a.stamina+dt*(a.guard?8:19));a.balance=Math.min(100,a.balance+dt*(a.hit>0?3:12))}
 p.guard=!!held.guard&&!p.attack&&p.hit<=0;
 const dir=(held.right?1:0)-(held.left?1:0),face=Math.sign(e.x-p.x)||1,near=sumoNear(s,20);
 // A big arcade wrestler gets weight & stability, a slim one has agility.
 const pf=p.guard?.25:p.attack?.32:p.hit>0?.2:1,heldGrip=s.grip?.owner==='rival';
 const target=dir*(p.boots>0?105:st.speed)*(near?.74:1)*pf*(heldGrip?.50:1);
 p.v+=(target-p.v)*Math.min(1,dt*(p.hit>0?2.1:8));
 // Large opponents visibly hesitate; fear grows relative to the rival's rank.
 const fearWindow=(s.time<1.6+s.fear*.7||s.time%5.1<.8+s.fear*.75);
 e.fright=s.fear>.27&&(fearWindow||e.hit>0||s.grip?.owner==='player');
 e.guard=!e.attack&&((e.cool>.15&&e.cool<.46&&near&&s.opponent>0)||e.fright&&near);
 let aiTarget=-face*(near?o.speed*.76:o.speed)*(1-s.fear*.24);
 if(e.fright&&!e.attack&&!s.grip)aiTarget=Math.abs(e.x-640)>280?-face*o.speed*.35:near?face*(25+40*s.fear):-face*o.speed*.29;
 if(s.grip?.owner==='player')aiTarget*=.40;
 if(e.attack)aiTarget=e.attack.done?0:-face*o.speed*.34;
 e.v+=(aiTarget-e.v)*Math.min(1,dt*(e.hit>0?2.1:7));
 if(s.grip){
  const g=s.grip;g.age+=dt;g.remaining-=dt;
  const heldByRival=g.owner==='rival',victim=heldByRival?p:e;
  if(heldByRival&&p.guard)g.escape+=dt;else g.escape=Math.max(0,g.escape-dt*.7);
  const escapeLimit=heldByRival?.36-st.bulk*.13:.50;
  if(g.remaining<=0||(g.escape>=escapeLimit)||!sumoNear(s,65)){
   s.grip=null;sumoEvent(s,'warn','Pás je volný!')
  }else if(g.age>.18){
   victim.balance=Math.max(0,victim.balance-dt*(heldByRival?13:18+st.bulk*14+(dir===-face?24:0)));
  }
 }
 if(!e.attack&&e.cool<=0&&e.hit<=0&&!e.fright&&sumoNear(s,53)){
  let kind='charge';const r=sumoRandom(s);
  if(s.grip?.owner==='rival')kind='throw';
  else if(!s.grip&&r<.28+s.opponent*.08&&sumoNear(s,15))kind='grapple';
  else if(r>.77&&s.opponent>0)kind='sweep';
  e.stamina=Math.max(0,e.stamina-16);e.attack={kind,age:0,wind:(kind==='charge'?o.wind:kind==='grapple'?.55:kind==='throw'?.52:.48)*(1+s.fear*.38),done:false};
  e.cool=(sumoRange(s,1.15,1.65)-s.opponent*.09)*(1+s.fear*.55);
  sumoEvent(s,'warn',kind==='grapple'?'Pozor! Soupeř sahá po mawashi.':kind==='sweep'?'Pozor! Soupeř chystá podmet.':kind==='throw'?'Soupeř se chystá k hodu!':'Soupeř se chystá k výpadu!')
 }
 for(const [a,b,isPlayer] of [[p,e,true],[e,p,false]]){
  const at=a.attack;if(!at)continue;at.age+=dt;
  if(!at.done&&at.age>=at.wind){
   at.done=true;const owner=isPlayer?'player':'rival',opponent=isPlayer?'rival':'player',hasGrip=s.grip?.owner===owner;
   const reach=at.kind==='grapple'?23:at.kind==='throw'?28:at.kind==='sweep'?29:isPlayer?42:66;
   if(sumoNear(s,reach)){
    if(at.kind==='grapple'){
     if(!s.grip&&(!b.guard||isPlayer&&st.bulk>.55||b.balance<68)){sumoGrip(s,owner)}
     else{sumoEvent(s,'miss',s.grip?'Pás je už v sevření!':'Soupeř úchop odrazil!');a.cool+=.16}
    }else if(at.kind==='throw'||at.kind==='sweep'){
     // Distinct techniques: sweeps counter a committed attack, throws require
     // a belt grip. A planted, guarding opponent can resist.
     const committed=!!b.attack&&!b.attack.done,unbalanced=b.balance<66||b.hit>.10;
     let success=at.kind==='throw'?hasGrip&&(unbalanced||committed||isPlayer&&st.bulk>.69):(!b.guard&&committed||hasGrip&&(unbalanced||committed));
     if(b.guard&&!hasGrip)success=false;
     if(isPlayer&&at.kind==='throw'&&s.grip?.age<.52)success=false;
     if(!isPlayer&&p.boots>0)success=false;
     if(!isPlayer&&st.bulk>.70&&p.balance>41&&b.guard)success=false;
     if(success){
      sumoBeginFall(s,opponent,at.kind==='throw'?'Uwatenage · hod za mawashi':'Sotogake · podmet');return
     }
     b.balance=Math.max(0,b.balance-(at.kind==='sweep'?25:35));b.hit=.20;
     const sign=Math.sign(b.x-a.x)||1;b.v+=sign*(isPlayer?90+st.bulk*105:145)*(!isPlayer?st.resist:1);b.x+=sign*8;
     if(at.kind==='throw')s.grip=null;
     s.impact=.38;s.impactKind=at.kind;s.impactX=(a.x+b.x)/2;sumoEvent(s,'hit',at.kind==='sweep'?'Podmet: soupeř zavrávoral!':'Hod nedokončen — drž rovnováhu!');
    }else{
     let push=isPlayer?st.palm:o.push;if(b.guard)push*=.23;if(!isPlayer){push*=st.resist;if(p.boots>0)push*=.18}
     if(isPlayer&&p.boots>0)push*=1.24;
     const sign=Math.sign(b.x-a.x)||1;b.v+=sign*push;b.hit=b.guard?.12:.36;
     b.balance=Math.max(0,b.balance-(b.guard?6:20+push*.054));
     b.x+=sign*push*.068;s.impact=.38;s.impactKind=at.kind;s.impactX=(a.x+b.x)/2;
     if(s.grip&&s.grip.owner!==owner&&push>165)s.grip=null;
     sumoEvent(s,'hit',b.guard?'KRYT!':'PLÁC!')
    }
   }else if(isPlayer)sumoEvent(s,'miss','Mimo dosah!')
  }
  if(at.age>=at.wind+.24)a.attack=null
 }
 p.x+=p.v*dt;e.x+=e.v*dt;
 const minDist=sumoFighterRadius(s,true)+sumoFighterRadius(s,false)-(s.grip?31:20);
 if(Math.abs(e.x-p.x)<minDist){const wrong=minDist-Math.abs(e.x-p.x),sg=Math.sign(e.x-p.x)||1;
  const weight=p.boots>0?.10:sumoClamp(.63-st.bulk*.40,.20,.63);p.x-=wrong*sg*weight;e.x+=wrong*sg*(1-weight);
  p.v*=.75;e.v*=.75
 }
 p.walk+=Math.abs(p.v)*dt/24;e.walk+=Math.abs(e.v)*dt/24;
 if(!s.bootDrop&&s.time>=s.hugoAt){s.bootDrop={x:sumoClamp(p.x-100,295,970),age:0,ready:false};s.hugoAt=s.time+sumoRange(s,10,14);sumoEvent(s,'boots','Hugo běží s kovovými botami!')}
 if(s.bootDrop){s.bootDrop.age+=dt;s.bootDrop.ready=s.bootDrop.age>=.9;if(s.bootDrop.age>6.5)s.bootDrop=null}
 if(p.x<262||p.x>1018){sumoFinish(s,'rival');return}
 if(e.x<262||e.x>1018){sumoFinish(s,'player');return}
 if(s.clock===0)sumoFinish(s,Math.abs(e.x-640)>Math.abs(p.x-640)+15?'player':'rival');
}
if(typeof module!=='undefined')module.exports={SUMO_FOODS,SUMO_OPPONENTS,newSumo,sumoStartBroth,sumoBrothTick,sumoBrothDash,sumoStartFood,sumoEat,sumoFoodTick,sumoStartFight,sumoAttack,sumoBoot,sumoFightTick,sumoNear,sumoFighterRadius,sumoBodyWidth,sumoFighterStats,sumoFear,sumoPowerSet,sumoMorphTick};
