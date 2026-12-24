const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../dist/game.js'),'utf8');
let options=[],title='',played=[],S={},active=0,interrogation=null;
const box={S,active,people:[{name:'Honza'},{name:'Eva'},{name:'Tomáš'},{name:'Hugo'},{name:'Ema'}],
 startSuicaCheck(){assert.equal(box.active,4);interrogation=box.S;played.push('machine-interrogation')},
 openModal(t,sub,screen,o){title=t;options=o},closeModal(){options=[]},airportComic(kind,title,caption,finish){played.push(kind);finish?.()},speak(){},toast(){},jingle(){},update(){},setHot(){},requireChar(ids){return ids.includes(box.active)},bad(b,msg){played.push('bad')},err(label,msg){return {label,action:()=>played.push('bad')}},console};
vm.createContext(box);vm.runInContext(src.slice(src.indexOf('function suica(){'),src.indexOf('let trainWait=false;')),box);
function choose(label){const opt=options.find(o=>o.label===label);assert(opt,'Missing '+label+' in '+title);opt.action({})}
function party(){Object.assign(box.S,{stage:3,route:true,language:false,age:false,suica:0,adultCards:0,childCards:0,payReady:null,window:false,foundWindow:false,verificationRequested:false});box.active=0;played=[];interrogation=null}
function buy(kind){box.suica();choose('Suica 新規購入');choose(kind==='adult'?'大人 · Dospělí':'小児 · Děti');choose(kind==='adult'?'4 枚':'1 枚')}
function pay(){box.active=1;box.suica();choose('現金 · Hotovost')}
function verify(){
 assert(box.S.verificationRequested);
 box.active=4;box.windowCheck();assert(box.S.foundWindow);
 box.active=0;box.windowCheck();assert(box.S.window);
 box.active=3;box.windowCheck();choose('Předložit vlastní pas');assert(!box.S.age,'Hugo is ineligible');
 box.active=4;box.windowCheck();choose('Předložit vlastní pas');assert(!box.S.age,'Passport alone must not verify');assert.equal(interrogation,box.S);assert(box.S.window);
 // The new minigame's verified completion callback resumes the pending child purchase.
 box.finishSuicaVerification(interrogation);assert(box.S.age);assert(!box.S.window);assert.equal(box.S.payReady,'child');
}
for(const first of ['child','adult']){
 party();
 if(first==='adult'){buy('adult');choose('現金 · Hotovost');assert.equal(box.S.payReady,'adult');pay();assert.equal(box.S.suica,4)}
 box.active=0;buy('child');assert(!box.S.age);assert.equal(box.S.childCards,0);verify();
 box.active=2;box.suica();choose('現金 · Hotovost');assert.equal(box.S.childCards,1);
 if(first==='child'){box.active=0;buy('adult');choose('現金 · Hotovost');pay()}
 assert.equal(box.S.suica,5);assert.equal(box.S.adultCards,4);assert.equal(box.S.childCards,1);assert.equal(box.S.payReady,null);
 console.log(first+' first: purchases and verification succeeded');
}
