const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const model=require('../dist/atm-boss-model.js');
const makeButton=(i)=>({dataset:{fighter:String(i)},classList:{toggle(){}},focus(){this.focused=true},disabled:false,hidden:false});
const rosterButtons=Array.from({length:5},(_,i)=>makeButton(i));
const main=makeButton(0),text={},round={},actions={},list={hidden:true,querySelectorAll(){return rosterButtons},querySelector(s){return rosterButtons[+s.match(/"(\d+)"/)[1]]}};
const panel={classList:{toggle(){}},querySelector:s=>({'.boss-main':main,'.boss-instruct':text,'.boss-round':round,'.boss-actions':actions,'.boss-roster':list}[s]),querySelectorAll:()=>[],remove(){this.removed=true}};
const dialog={isConnected:true,hidden:true,querySelector:()=>main};
let syncs=0,updates=0,speech=[],exits=0;const msg={};
const box={...model,S:{stage:2,cash:[]},active:1,dialogClose:false,people:['Honza','Eva','Tomáš','Hugo','Ema'].map(name=>({name})),
 window:{addEventListener(){}},document:{addEventListener(){},hidden:false},performance:{now:()=>1},
 $:selector=>selector==='#scenes'?{open:false}:msg,karateAudio:{sync(){syncs++},exit(){exits++}},music:{sync(){}},
 update(){updates++},speak(...args){speech.push(args)},panel,dialog,assert};
vm.createContext(box);vm.runInContext(fs.readFileSync('dist/atm-boss.js','utf8'),box);
const run=s=>vm.runInContext(s,box);
run("atmBoss={panel,dialog,session:S,person:1,customer:1,round:1,losses:[],seed:1,duel:newAtmDuel(1,1),paused:false,keys:new Set(),touch:new Map(),signature:'',message:'Zkus výběr'}");
run("bossControls(true)");assert(list.hidden);
run("atmBoss.duel.phase='lost';atmBoss.duel.time=.5;bossControls(true)");assert(list.hidden);assert(main.hidden);assert.equal(run('bossSelect(0)'),false);
run("atmBoss.duel.time=1.2;bossControls()");assert(!list.hidden);assert(actions.hidden);assert(text.textContent.includes('1–5'));
assert.equal(run('bossSelect(4)'),true);assert.equal(run('atmBoss.person'),4);assert.equal(run('atmBoss.round'),2);assert.equal(run('atmBoss.duel.phase'),'intro');assert.equal(box.active,1);assert(list.hidden);assert(!actions.hidden);assert(!main.hidden);
run("bossMain()");assert.equal(run('atmBoss.duel.phase'),'fight');
run("atmBoss.duel.phase='lost';atmBoss.duel.time=1.2;bossControls()");
assert(run("atmBossKey({key:'1',preventDefault(){},repeat:false})"));assert.equal(run('atmBoss.person'),0);assert.equal(run('atmBoss.round'),3);assert.equal(run('atmBoss.losses.length'),2);
run("atmBoss.duel.phase='won';atmBoss.duel.time=1.2;bossMain()");
assert.equal(run('atmBoss'),null);assert.equal(box.active,1);assert.equal(box.S.cash.length,0);assert.equal(box.S.atmBossWins,1);assert.equal(exits,1);assert.equal(updates,1);assert(speech[0][1].includes('Evo'));assert.equal(dialog.hidden,false);
console.log('Defeat selection, keyboard, all-round reset, and original ATM customer verified.');
