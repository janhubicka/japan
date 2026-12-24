const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {ATM_ARENA,ATM_STRIKES,ATM_FIGHTERS,newAtmDuel,atmRosterReady,atmRematch,atmStart,atmPress,atmRelease,atmClear,atmTick}=require('../dist/atm-boss-model.js');
const advance=(d,s)=>{while(s>1e-8){const k=Math.min(s,1/60);atmTick(d,k);s-=k}};
const tap=(d,key)=>{atmPress(d,key);atmRelease(d,key)};
const hold=(d,key,on)=>on?atmPress(d,key):atmRelease(d,key);
let d=newAtmDuel(1);assert.equal(d.phase,'intro');atmStart(d);
const origin=d.p.x;atmPress(d,'right');advance(d,.3);assert(d.p.x>origin+60,'Held right moves continuously');
atmRelease(d,'right');const stopped=d.p.x;advance(d,.15);assert.equal(d.p.x,stopped,'Releasing stops movement');
tap(d,'jump');advance(d,.23);assert(d.p.y>75);advance(d,.9);assert.equal(d.p.y,0);
atmPress(d,'down');advance(d,.1);assert(d.p.crouch);atmRelease(d,'down');atmClear(d);assert(!Object.keys(d.held).length);
// Spatial attacks: no damage from across the arena, but a close strike lands.
d=newAtmDuel(1);atmStart(d);d.b.wait=10;tap(d,'punch');advance(d,.35);assert.equal(d.b.hp,d.b.max);
d.p.x=d.b.x-120;tap(d,'kick');advance(d,.35);assert(d.b.hp<d.b.max);assert(d.p.meter>0);
// Special costs meter and damages more than a normal strike.
d=newAtmDuel(1);atmStart(d);d.b.wait=10;d.p.x=d.b.x-200;d.p.meter=70;tap(d,'special');advance(d,.42);assert.equal(d.p.meter,10);assert(d.b.hp<=d.b.max-ATM_STRIKES.special.damage);
// Crouch avoids high receipts, jump clears low coins; holding guard reduces a hit.
for(const [kind,action] of [['receipt','down'],['coins','jump'],['receipt','guard']]){
 d=newAtmDuel(1);atmStart(d);d.b.wait=10;
 if(action==='jump'){tap(d,'jump');advance(d,.2)}else atmPress(d,action);
 d.projectiles.push({kind,x:d.p.x+70,y:kind==='coins'?25:135,v:-380,life:2,damage:13});advance(d,.22);
 assert(action==='guard'?d.p.hp>87&&d.p.hp<100:d.p.hp===100,action);
}
// A repeat guard must reject a repeated strike but can be broken with another attack.
d=newAtmDuel(1);atmStart(d);d.b.wait=10;d.p.x=d.b.x-117;d.b.guard=true;d.b.guardKind='punch';
tap(d,'punch');advance(d,.45);assert.equal(d.b.hp,d.b.max-2);
d.p.x=d.b.x-117;tap(d,'kick');advance(d,.4);assert(d.b.hp<d.b.max-12);assert(!d.b.guard);
// The entire real model is played by a reproducible agent based on the visible combat cues.
function simulate(seed,person,style){
 const d=newAtmDuel(seed,person);atmStart(d);
 for(let n=0;n<4500&&d.phase==='fight';n++){
  const p=d.p,b=d.b,dist=Math.abs(b.x-p.x),dir=b.x>p.x?'right':'left',a=b.attack;
  const wind=a&&a.t<a.wind,live=a&&a.t>=a.wind&&a.t<a.wind+a.live;
  const near=a&&((a.kind==='charge'&&dist<310)||(a.kind==='glove'&&dist<215)||(a.kind==='slam'&&dist<250));
  const proj=d.projectiles.find(o=>Math.abs(o.x-p.x)<145&&Math.sign(o.v)===Math.sign(p.x-o.x));
  const smart=style==='smart',jump=smart&&(proj?.kind==='coins'||a?.kind==='slam'&&dist<240&&a.t>a.wind-.27||a?.kind==='charge'&&dist<240&&a.t>a.wind-.22),duck=smart&&proj?.kind==='receipt',guard=smart&&near&&!jump&&(live||wind&&a.t>a.wind-.22);
  hold(d,'guard',guard);hold(d,'down',duck);hold(d,'left',!guard&&!duck&&dist>128&&dir==='left');hold(d,'right',!guard&&!duck&&dist>128&&dir==='right');
  if(jump&&!p.y&&!p.attack)tap(d,'jump');
  if(!guard&&!duck&&!p.attack&&p.stun<=0&&dist<(smart&&p.meter>=60?230:187)){
   if(smart&&p.meter>=60)tap(d,'special');else if(style==='spamkick')tap(d,'kick');else if(style==='spampunch')tap(d,'punch');else if(b.guardKind==='kick'&&dist<147)tap(d,'punch');else if(dist>145||b.guard||b.lastHit==='punch')tap(d,'kick');else tap(d,'punch');
  }
  atmTick(d,1/60);
  assert(p.x>=ATM_ARENA.left&&p.x<=ATM_ARENA.right);
  assert(b.x>=ATM_ARENA.left&&b.x<=ATM_ARENA.right);
  assert(p.hp>=0&&p.hp<=100&&b.hp>=0&&b.hp<=b.max);
 }
 return d;
}
let smart=0,punch=0,kick=0,tomas=0;
for(let seed=1;seed<=30;seed++){
 const d=simulate(seed,1,'smart');assert(d.phase!=='fight');if(d.phase==='won'){smart++;assert(d.b.enraged)}
 if(simulate(seed,1,'spampunch').phase==='won')punch++;
 if(simulate(seed,1,'spamkick').phase==='won')kick++;
 if(simulate(seed,2,'smart').phase==='won')tomas++;
}
assert(smart>=24&&tomas>=24);
const allWins=[0,smart,tomas,0,0];
for(const person of [0,3,4])for(let seed=1;seed<=30;seed++)if(simulate(seed,person,'smart').phase==='won')allWins[person]++;
assert(allWins.every(n=>n>=24),'Every selectable fighter is playable');
console.log('Tactical wins for all five:',allWins);assert(punch<=15&&kick<=15,'Button mashing should be much less reliable');
d=newAtmDuel(1);atmStart(d);advance(d,35);assert.equal(d.phase,'lost');assert.equal(d.p.hp,0);
d=newAtmDuel(1);atmStart(d);d.remaining=.1;advance(d,.2);assert.equal(d.phase,'lost');assert.equal(d.remaining,0);
// The defeat screen only unlocks after the defeat beat. Every new fighter
// begins a fair fresh round; no damage, power or queued input carries over.
d=newAtmDuel(1,1);atmStart(d);assert(!atmRematch(d,3,2));d.remaining=.1;advance(d,.2);
assert(!atmRosterReady(d));assert(!atmRematch(d,4,2));advance(d,1.3);assert(atmRosterReady(d));
for(let person=0;person<5;person++){
 const fresh=atmRematch(d,person,2);assert.equal(fresh.person,person);assert.equal(fresh.profile,ATM_FIGHTERS[person]);
 assert.equal(fresh.phase,'intro');assert.equal(fresh.p.hp,100);assert.equal(fresh.b.hp,215);assert.equal(fresh.p.meter,0);assert.equal(fresh.remaining,65);assert.equal(fresh.queue.length,0);
}
assert.equal(atmRematch(d,5,2),null);assert.equal(atmRematch(d,-1,2),null);
assert.equal(atmRematch(d,'1',2),null);
// Regression: run actual menu, gag selection, comic lifecycle and completion callbacks.
const game=fs.readFileSync('dist/game.js','utf8'),comedy=fs.readFileSync('dist/comedy.js','utf8');
let options=[],title='',bosses=[],panels=[],money=[],closed=0;
const dialog={hidden:false},modal={querySelector:s=>s==='.dialog'?dialog:null,append:p=>panels.push(p)};
function mockPanel(){
 const children={strong:{},p:{},canvas:{getContext:()=>({})},button:{focus(){}}};
 return {removed:false,querySelector:s=>children[s],setAttribute(){},remove(){this.removed=true}}
}
const box={
 S:{stage:2,cash:money},active:1,people:[{name:'Honza'},{name:'Eva'},{name:'Tomáš'}],atmBoss:null,dialogClose:true,
 requireChar:()=>true,toast(){},openModal(t,sub,screen,o){title=t;options=o;dialog.hidden=false;this.dialogClose=true},
 $:selector=>selector==='#modal h2'?{textContent:title}:selector==='#modal'?modal:selector==='#modal .dialog'?dialog:{textContent:''},
 document:{createElement:mockPanel},performance:{now:()=>1},danger(){},setTimeout(){},play(){},
 startAtmBoss(l,m){bosses.push([l,m]);assert(!dialog.hidden,'Original dialogue restored before boss starts')},
 passportMistake(){},closeModal(){closed++},update(){},setHot(){},jingle(){},speak(){}
};
vm.createContext(box);
vm.runInContext(comedy.slice(comedy.indexOf('let comic='),comedy.indexOf('function passportMistake('))+comedy.slice(comedy.indexOf('function airportComic('),comedy.indexOf('function drawComic(')),box);
vm.runInContext(game.slice(game.indexOf('function bad('),game.indexOf('function signPassport('))+game.slice(game.indexOf('function atmMistake('),game.indexOf('function vending(')),box);
const button=label=>({textContent:label,classList:{add(){},remove(){}}});
function pick(label){const o=options.find(x=>x.label===label);assert(o,label);o.action(button(label))}
const state=()=>vm.runInContext('comic',box);
for(const [label,kind,translation] of [
 ['残高照会','balance','Zjištění zůstatku'],['振込','receipt','Bankovní převod'],['暗証番号変更','robot','Změna PINu'],
 ['¥ 100','coin','malý výběr'],['¥ 1 000 000','million','milionový výběr'],['キャンセル','cancel','Zrušení operace']
]){
 box.atm();if(label.startsWith('¥')||label==='キャンセル')pick('お引き出し · ¥');
 const n=bosses.length;pick(label);assert.equal(bosses.length,n);assert(dialog.hidden);
 assert.equal(state().kind,kind);assert.equal(state().atm,true);assert.equal(state().duration,6000);
 assert(state().panel.querySelector('p').textContent.includes(translation));
 assert.equal(box.dialogClose,false);assert.equal(money.length,0);
 // User may skip the gag; it must still trigger exactly one boss.
 box.stopComic(true);assert.equal(bosses.length,n+1);assert.equal(bosses[n][0],label);
 box.stopComic(true);assert.equal(bosses.length,n+1);assert.equal(money.length,0);
}
// Reset/abandonment must not start a fight or credit the cash.
box.atm();pick('残高照会');box.stopComic(false);assert.equal(bosses.length,6);
box.atm();pick('お引き出し · ¥');pick('¥ 10 000');assert(state().cash);assert.equal(state().duration,3800);assert(!state().atm);assert.equal(money.length,0);
box.stopComic(false);assert.equal(money.length,0);
for(const customer of [1,2]){
 box.active=customer;box.atm();pick('お引き出し · ¥');pick('¥ 10 000');assert(state().cash);assert.equal(money.length,customer-1);
 box.stopComic(true);assert.equal(money.length,customer);assert.equal(money[customer-1],customer);assert.equal(bosses.length,6);
 box.stopComic(true);assert.equal(money.length,customer);
}
assert.equal(closed,2);
box.S.stage=3;title='Suica';box.bad(button('wrong'),'wrong');assert(state());assert(!state().atm);assert.equal(state().duration,4300);box.stopComic(true);assert.equal(bosses.length,6);
console.log('Arcade model: spatial attacks, movement, jumping, ducking, guard, meter, AI and timeout verified.');
console.log('30 seeds each: Eva tactical '+smart+'/30, Tomáš tactical '+tomas+'/30, punch-spam '+punch+'/30, kick-spam '+kick+'/30. ATM menu regression passed.');
