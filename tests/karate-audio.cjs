const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {newAtmDuel,atmStart,atmPress,atmRelease,atmTick}=require('../dist/atm-boss-model.js');
const created=[],requests=[],mockDialog={open:false};
class MockAudio{
 constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.ended=false;created.push(this)}
 play(){this.paused=false;requests.push(this.src);return Promise.resolve()}
 pause(){this.paused=true}
}
const box={atmBoss:{duel:newAtmDuel()},sound:false,Audio:MockAudio,document:{hidden:false,body:{append(){}}},$:()=>mockDialog};
vm.createContext(box);vm.runInContext(fs.readFileSync('dist/karate-audio.js','utf8'),box);
const sync=()=>vm.runInContext('karateAudio.sync()',box),frame=()=>vm.runInContext('karateAudio.frame()',box);
let d=box.atmBoss.duel;sync();assert(!created.length);
box.sound=true;sync();const track=created.find(x=>x.src.endsWith('battle.mp3'));assert(track.loop);assert(!track.paused);
const count=()=>requests.filter(s=>s.endsWith('battle.mp3')).length;
frame();frame();assert.equal(count(),1);
atmStart(d);d.b.wait=10;d.p.x=d.b.x-120;
atmPress(d,'kick');atmRelease(d,'kick');for(let i=0;i<24;i++)atmTick(d,1/60);
assert(d.audioEvents.includes('kick'));frame();
assert(requests.includes('karate/kick.mp3'));assert(requests.includes('karate/whoosh.mp3'));assert.equal(d.audioEvents.length,0);
box.atmBoss.paused=true;sync();assert(track.paused);assert(created.every(o=>o.paused));
box.atmBoss.paused=false;sync();assert(!track.paused);assert.equal(count(),2);
mockDialog.open=true;sync();assert(track.paused);
mockDialog.open=false;sync();assert(!track.paused);
box.sound=false;sync();assert(track.paused);d.audioEvents.push('coins');frame();assert(!requests.includes('karate/coins.mp3'));
box.sound=true;sync();assert(!track.paused);assert(!requests.includes('karate/coins.mp3'));
d.audioEvents.push('coins','receipt','special','rage','block','punch','charge');frame();
for(const name of ['coins','receipt','special','rage','block','punch','charge'])assert(requests.includes('karate/'+name+'.mp3'));
d.phase='won';d.audioEvents.push('surrender');frame();assert(track.paused);assert(requests.includes('karate/surrender.mp3'));
box.atmBoss.duel=newAtmDuel(2);sync();assert(!track.paused);assert.equal(track.currentTime,0);
box.atmBoss=null;sync();assert(created.every(a=>a.paused));assert.equal(track.currentTime,0);
for(const a of created)assert(fs.statSync('dist/'+a.src).size>1000);
console.log('Boss audio: all ten cues, loop, start, pause, debug menu, mute, victory, rematch and exit verified.');
