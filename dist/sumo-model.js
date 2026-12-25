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
function sumoRandom(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function sumoRange(s,a,b){return a+(b-a)*sumoRandom(s)}
function newSumo(seed=Date.now()){return {seed:seed>>>0,power:4,brothPower:4,broths:0,lostBowls:0,foodScore:0,enemyFood:0,bouts:0,attempts:0,mode:'museum',time:0,phase:'ready',note:'',noteTime:0,events:[]}}
function sumoEvent(s,kind,msg){s.note=msg;s.noteTime=1.55;s.events.push({kind,msg});}
function sumoStartBroth(s){
 Object.assign(s,{mode:'broth',phase:'ready',time:0,clock:30,x:640,v:0,face:1,bowls:[],throws:0,spawn:.9,broths:0,lostBowls:0,power:4,brothPower:4,events:[],note:'',noteTime:0,dash:0,dashCool:0,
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
 s.time+=dt;s.clock=Math.max(0,30-s.time);s.noteTime=Math.max(0,s.noteTime-dt);s.dash=Math.max(0,s.dash-dt);s.dashCool=Math.max(0,s.dashCool-dt);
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
   if(near){s.broths++;s.power=Math.min(65,s.power+2);b.result='player';sumoEvent(s,'catch',['„Miska přistála!“','„Vývar má vlastní vzdušný koridor!“','„Honza roste jako nafukovací balónek!“'][s.broths%3])}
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
 Object.assign(s,{mode:'food',phase:'ready',deck,index:0,time:0,dishPhase:'covered',slot:Math.floor(sumoRandom(s)*5),dishAge:0,wait:sumoRange(s,.65,1.45),reaction:.9,foodScore:0,enemyFood:0,foodMiss:0,falseStarts:0,lock:0,note:'',noteTime:0,events:[],power:s.brothPower});return s
}
function sumoFoodResolve(s,who){
 if(s.dishPhase!=='open')return;
 const f=SUMO_FOODS.find(f=>f.id===s.deck[s.index]);
 s.dishPhase='result';s.dishAge=0;s.eatenBy=who;
 if(who==='player'){s.power=sumoClamp(s.power+f.gain,0,85);s.foodScore++;sumoEvent(s,f.gain>0?'catch':'miss',f.id==='broccoli'?'PŠŠŠ! Herní balónek splaskl.':f.id==='wasabi'?'KÝCH! Wasabi nebyl bonbón!':f.name+'! +'+f.gain+' sumó síly')}
 else{s.enemyFood++;if(f.gain>0)s.foodMiss++;sumoEvent(s,f.gain>0?'miss':'catch',f.gain>0?'Soupeř byl rychlejší!':'Honza: „Zelený podvod? Tentokrát ne!“')}
}
function sumoEat(s){
 if(s.mode!=='food'||s.phase!=='play'||s.lock>0)return;
 if(s.dishPhase==='open')sumoFoodResolve(s,'player');
 else if(s.dishPhase==='covered'){s.falseStarts++;s.lock=.38;sumoEvent(s,'miss','Prázdný pokus! Tácek je ještě zavřený.')}
}
function sumoFoodTick(s,dt){
 if(s.phase!=='play')return;
 s.time+=dt;s.dishAge+=dt;s.lock=Math.max(0,s.lock-dt);s.noteTime=Math.max(0,s.noteTime-dt);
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
 s.p={x:435,v:0,stamina:100,attack:null,cool:0,hit:0,guard:false,walk:0,boots:0};
 s.e={x:845,v:0,stamina:100,attack:null,cool:1,hit:0,guard:false,walk:0};
 s.hugoAt=sumoRange(s,3.8,5.9);s.bootDrop=null;s.bootUsed=0;s.impact=0;s.impactX=640;s.result=null;s.winner=null;s.referee=0;s.op=o;return s
}
function sumoFighterRadius(s,player){return player?75+Math.min(s.power,70)*.39:70+s.opponent*6}
function sumoNear(s,extra=0){return Math.abs(s.e.x-s.p.x)<=sumoFighterRadius(s,true)+sumoFighterRadius(s,false)+extra}
function sumoAttack(s,kind){
 if(s.mode!=='fight'||s.phase!=='play')return;
 const p=s.p,cost=kind==='grapple'?22:10;
 if(p.attack||p.cool>0||p.stamina<cost||p.guard)return;
 p.stamina-=cost;p.attack={kind,age:0,wind:kind==='grapple'?.23:.12,done:false};p.cool=kind==='grapple'?.82:.38;
}
function sumoBoot(s){
 if(s.mode!=='fight'||s.phase!=='play'||!s.bootDrop)return;
 if(Math.abs(s.p.x-s.bootDrop.x)<115&&s.bootDrop.ready){s.p.boots=5;s.bootDrop=null;s.bootUsed++;sumoEvent(s,'boots','Hugo: „KOVOVÉ BOTY! Teď ani krok zpět!“')}
}
function sumoFinish(s,winner){if(s.phase!=='play')return;s.phase='done';s.winner=winner;s.result=winner==='player'?'win':'loss';if(winner==='player')s.bouts=Math.max(s.bouts,s.opponent+1);sumoEvent(s,winner==='player'?'win':'loss',winner==='player'?'勝ち！ Honza vyhrál!':'負け！ Honza skončil za kruhem!')}
function sumoFightTick(s,dt,held){
 if(s.phase!=='play')return;
 const p=s.p,e=s.e,o=s.op;s.time+=dt;s.clock=Math.max(0,38-s.time);s.noteTime=Math.max(0,s.noteTime-dt);s.impact=Math.max(0,s.impact-dt);p.boots=Math.max(0,p.boots-dt);
 for(const a of [p,e]){a.cool=Math.max(0,a.cool-dt);a.hit=Math.max(0,a.hit-dt);a.stamina=Math.min(100,a.stamina+dt*(a.guard?8:19))}
 p.guard=!!held.guard&&!p.attack&&p.hit<=0;
 const dir=(held.right?1:0)-(held.left?1:0),face=Math.sign(e.x-p.x)||1;
 const pf=p.guard?.25:p.attack?.32:p.hit>0?.2:1;
 const target=dir*(p.boots>0?103:191)*(sumoNear(s,14)? .70:1)*pf;
 p.v+=(target-p.v)*Math.min(1,dt*(p.hit>0?1.9:8));
 // Rival AI reads the approach, winds up a visible strike, then pushes.
 const dist=Math.abs(e.x-p.x);
 e.guard=!e.attack&&e.cool>.15&&e.cool<.46&&sumoNear(s,28)&&s.opponent>0;
 let aiTarget=-face*(dist>sumoFighterRadius(s,true)+sumoFighterRadius(s,false)+8?o.speed:e.guard?0:o.speed*.76);
 if(e.attack)aiTarget=e.attack.done?0:-face*o.speed*.35;
 e.v+=(aiTarget-e.v)*Math.min(1,dt*(e.hit>0?2.1:7));
 if(!e.attack&&e.cool<=0&&e.hit<=0&&sumoNear(s,55)){
  e.stamina=Math.max(0,e.stamina-16);e.attack={kind:'charge',age:0,wind:o.wind,done:false};e.cool=sumoRange(s,1.15,1.65)-s.opponent*.09;
  sumoEvent(s,'warn','Soupeř se chystá k výpadu!')
 }
 for(const [a,b,isPlayer] of [[p,e,true],[e,p,false]]){
  const at=a.attack;if(!at)continue;at.age+=dt;
  if(!at.done&&at.age>=at.wind){
   at.done=true;const reach=at.kind==='grapple'?27:isPlayer?42:66;
   if(sumoNear(s,reach)){
    let push=isPlayer?(at.kind==='grapple'?255:182)+s.power*1.45:o.push;
    if(b.guard)push*=at.kind==='grapple'?.92:.28;
    if(!isPlayer){push*=Math.max(.49,1-s.power*.006);if(p.boots>0)push*=.18}
    if(isPlayer&&p.boots>0)push*=1.24;
    const sign=Math.sign(b.x-a.x)||1;b.v+=sign*push;b.hit=b.guard?.12:.36;
    // A solid hit visibly moves the opponent in addition to momentum.
    b.x+=sign*push*.07;s.impact=.38;s.impactX=(a.x+b.x)/2;
    sumoEvent(s,'hit',b.guard?'KRYT!':at.kind==='grapple'?'ÚCHOP!':'PLÁC!')
   }else if(isPlayer)sumoEvent(s,'miss','Mimo dosah!')
  }
  if(at.age>=at.wind+.24)a.attack=null
 }
 p.x+=p.v*dt;e.x+=e.v*dt;
 const minDist=sumoFighterRadius(s,true)+sumoFighterRadius(s,false)-20;
 if(Math.abs(e.x-p.x)<minDist){const wrong=minDist-Math.abs(e.x-p.x),sg=Math.sign(e.x-p.x)||1;
  const weight=p.boots>0?.10:Math.max(.31,.52-s.power*.0025);p.x-=wrong*sg*weight;e.x+=wrong*sg*(1-weight);
  p.v*=.75;e.v*=.75
 }
 p.walk+=Math.abs(p.v)*dt/24;e.walk+=Math.abs(e.v)*dt/24;
 if(!s.bootDrop&&s.time>=s.hugoAt){s.bootDrop={x:sumoClamp(p.x-100,295,970),age:0,ready:false};s.hugoAt=s.time+sumoRange(s,10,14);sumoEvent(s,'boots','Hugo běží s kovovými botami!')}
 if(s.bootDrop){s.bootDrop.age+=dt;s.bootDrop.ready=s.bootDrop.age>=.9;if(s.bootDrop.age>6.5)s.bootDrop=null}
 if(p.x<262||p.x>1018){sumoFinish(s,'rival');return}
 if(e.x<262||e.x>1018){sumoFinish(s,'player');return}
 if(s.clock===0)sumoFinish(s,Math.abs(e.x-640)>Math.abs(p.x-640)+15?'player':'rival');
}
if(typeof module!=='undefined')module.exports={SUMO_FOODS,SUMO_OPPONENTS,newSumo,sumoStartBroth,sumoBrothTick,sumoBrothDash,sumoStartFood,sumoEat,sumoFoodTick,sumoStartFight,sumoAttack,sumoBoot,sumoFightTick,sumoNear,sumoFighterRadius};
