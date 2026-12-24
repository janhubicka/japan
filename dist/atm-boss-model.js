'use strict';
// Cartoon rhythm/action duel. Timing and moves are game mechanics, not real martial-arts instruction.
const ATM_ATTACKS=[
 {id:'glove',name:'Výpad razítkem',defense:'block',weak:'punch',quip:'PIN NEPLATNÝ!'},
 {id:'receipt',name:'Smršť účtenek',defense:'dodge',weak:'kick',quip:'VYTISKNOUT VŠECHNO?!'},
 {id:'coins',name:'Mincová lavina',defense:'block',weak:'kick',quip:'¥ ¥ ¥ ¥ ¥!'},
 {id:'card',name:'Karta ninja',defense:'dodge',weak:'punch',quip:'KARTU NEEEE!'}
];
const ATM_MOVES={block:'KRYT',dodge:'ÚHYB',punch:'ÚDER',kick:'KOP'};
const ATM_BOSS_HP=5;
function newAtmDuel(seed=0){
 return {seed:Math.abs(seed|0),turn:0,hits:0,stamina:3,phase:'intro',time:0,duration:1,total:0,attack:null,effect:null,remark:'Bankomat se odmítá smířit se špatnou volbou.',result:null,perfect:0}
}
function atmAttack(d){
 const offset=[0,1,3,2,1,0,2,3],idx=(offset[(d.turn+d.seed)%offset.length]+Math.floor(d.seed/8))%ATM_ATTACKS.length;
 d.attack=ATM_ATTACKS[idx];d.turn++;d.phase='warning';d.time=0;d.duration=Math.max(1.05,1.6-d.hits*.11);
 d.remark=d.attack.name+'! Připrav '+ATM_MOVES[d.attack.defense].toLowerCase()+'.'
}
function atmStart(d){if(d.phase!=='intro')return false;atmAttack(d);return true}
function atmReady(d){
 if(d.phase==='warning')return d.time>=d.duration*.37;
 if(d.phase==='counter')return d.time>=.12;
 return false
}
function atmExpected(d){return d.phase==='warning'?d.attack.defense:d.phase==='counter'?d.attack.weak:null}
function atmEffect(d,kind,text){d.effect={kind,text,at:d.total}}
function atmLose(d,why,move){
 d.stamina--;d.remark=why;atmEffect(d,move||'hurt',why);
 if(d.stamina<=0){d.phase='lost';d.result='lost';d.time=0;d.duration=1;return}
 d.phase='recover';d.time=0;d.duration=.72;
}
function atmMove(d,move){
 if(!Object.hasOwn(ATM_MOVES,move)||!['warning','counter'].includes(d.phase))return false;
 if(!atmReady(d)){atmLose(d,'Příliš brzy! Počkej na TEĎ.', 'hurt');return false}
 if(move!==atmExpected(d)){atmLose(d,'Vedle! Bankomat řve ještě víc.', 'hurt');return false}
 if(d.phase==='warning'){
  atmEffect(d,move,move==='block'?'KRYT!':'UHNI!');
  d.phase='counter';d.time=0;d.duration=Math.max(.82,1.35-d.hits*.10);
  d.remark='Slabé místo: '+ATM_MOVES[d.attack.weak]+'.';return true
 }
 d.hits++;d.perfect++;atmEffect(d,move,move==='kick'?'KIAI! KOP!':'KIAI! ÚDER!');
 d.remark=['„POZOR! Křehká elektronika!“','„ONO TO FAKT BOLÍ…“','„NEMŮŽEME SE DOMLUVIT?“','„TAK DOBŘE, PLNÝ SERVIS!“','„SUMIMASEN!“'][d.hits-1];
 if(d.hits===ATM_BOSS_HP){d.phase='won';d.result='won';d.time=0;d.duration=2;return true}
 d.phase='recover';d.time=0;d.duration=.72;return true
}
function atmTick(d,dt){
 if(d.phase==='intro'||d.phase==='lost')return;
 dt=Math.max(0,Math.min(dt,.1));d.total+=dt;d.time+=dt;
 if(d.phase==='won')return;
 if(d.time>=d.duration){
  if(d.phase==='recover')atmAttack(d);
  else if(d.phase==='warning')atmLose(d,'Pozdě! Útok bankomatu tě zaskočil.', 'hurt');
  else if(d.phase==='counter')atmLose(d,'Slabé místo se zavřelo!', 'hurt');
 }
}
if(typeof module!=='undefined')module.exports={ATM_ATTACKS,ATM_MOVES,ATM_BOSS_HP,newAtmDuel,atmStart,atmReady,atmExpected,atmMove,atmTick}
