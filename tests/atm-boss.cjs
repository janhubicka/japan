const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {ATM_BOSS_HP,ATM_MOVES,newAtmDuel,atmStart,atmReady,atmExpected,atmMove,atmTick}=require('../dist/atm-boss-model.js');
const advance=(d,s)=>{while(s>1e-8){const k=Math.min(s,.05);atmTick(d,k);s-=k}};
for(let seed=0;seed<32;seed++){
 const d=newAtmDuel(seed);assert.equal(d.phase,'intro');atmStart(d);
 for(let i=0;i<ATM_BOSS_HP;i++){
  assert.equal(d.phase,'warning');assert(!atmReady(d));const guard=atmExpected(d);
  advance(d,d.duration*.55);assert(atmReady(d));assert(atmMove(d,guard));assert.equal(d.phase,'counter');
  const strike=atmExpected(d);advance(d,.18);assert(atmReady(d));assert(atmMove(d,strike));
  if(i<ATM_BOSS_HP-1)advance(d,.75);
 }
 assert.equal(d.phase,'won');assert.equal(d.hits,ATM_BOSS_HP);assert.equal(d.stamina,3)
}
let d=newAtmDuel(1);atmStart(d);assert(!atmMove(d,atmExpected(d)),'Premature attack must fail');assert.equal(d.stamina,2);
advance(d,.75);advance(d,d.duration+.1);assert.equal(d.stamina,1,'Missed attack costs stamina');
advance(d,.75);advance(d,d.duration*.55);assert(!atmMove(d,'punch'));assert.equal(d.phase,'lost');assert.equal(d.stamina,0);
let retry=newAtmDuel(2);atmStart(retry);advance(retry,retry.duration*.55);atmMove(retry,atmExpected(retry));advance(retry,.18);
assert(!atmMove(retry,atmExpected(retry)==='kick'?'punch':'kick'));assert.equal(retry.stamina,2);
// Regression: actual ATM menu's wrong choice dispatches the boss; correct choice still pays.
const game=fs.readFileSync('dist/game.js','utf8');
let options=[],title='',bosses=[],comics=0,money=[],box={
 S:{stage:2,cash:money},active:1,people:[{name:'Honza'},{name:'Eva'},{name:'Tomáš'}],
 requireChar:()=>true,toast(){},openModal(t,sub,screen,o){title=t;options=o},
 $:selector=>selector==='#modal h2'?{textContent:title}:{textContent:''},danger(){},setTimeout(){},
 startAtmBoss(l,m){bosses.push([l,m])},comicReward(){comics++},passportMistake(){},closeModal(){},update(){},setHot(){},jingle(){},speak(){}
};
vm.createContext(box);vm.runInContext(game.slice(game.indexOf('function bad('),game.indexOf('function signPassport('))+game.slice(game.indexOf('function atm(){'),game.indexOf('function vending(){')),box);
let button=label=>({textContent:label,classList:{add(){},remove(){}}});
function pick(label){const o=options.find(x=>x.label===label);assert(o,label);o.action(button(label))}
box.atm();pick('残高照会');assert.equal(bosses.length,1);assert.equal(comics,0);assert.equal(money.length,0);
pick('お引き出し · ¥');pick('¥ 1 000 000');assert.equal(bosses.length,2);assert.equal(money.length,0);
pick('¥ 10 000');assert.deepEqual(money,[1]);assert.equal(bosses.length,2);
box.S.stage=3;title='Suica';box.bad(button('wrong'),'wrong');assert.equal(comics,1);
console.log('32 successful ATM patterns; early, late, wrong-key, retry/defeat, correct purchase and Suica regression verified.');
