const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let gainTargets=[],oscillators=0,pump;
function param(){return {value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v){gainTargets.push(v)}}}
function node(){return {connect(){},start(){},stop(){},gain:param(),frequency:param(),detune:param(),delayTime:param()}}
class MockAudio{
 constructor(){this.currentTime=0;this.sampleRate=60;this.destination={}}
 createGain(){return node()} createDelay(){return node()} createOscillator(){oscillators++;return node()}
 createBuffer(){return {getChannelData(){return new Float32Array(60)}}}
 createBufferSource(){return node()} createBiquadFilter(){return node()} resume(){}
}
const box={S:{stage:4},sound:false,audio:null,flight:null,AudioContext:MockAudio,setInterval(fn){pump=fn},clearInterval(){},$:()=>({setAttribute(){},innerHTML:''}),assert};
vm.createContext(box);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../dist/music.js'),'utf8')+'\nmusic();',box);
assert.equal(gainTargets.at(-1),.48);assert(oscillators>0);
box.S.rhythmQuiet=true;vm.runInContext('music.sync()',box);assert.equal(gainTargets.at(-1),0);
const before=oscillators;box.audio.currentTime=1;pump();assert.equal(oscillators,before);
box.S.rhythmQuiet=false;vm.runInContext('music.sync()',box);assert.equal(gainTargets.at(-1),.48);
for(let k=0;k<8;k++){box.audio.currentTime=2+k*.15;pump()}assert(oscillators>before);
box.S.atmFightMusic=true;vm.runInContext('music.sync()',box);assert.equal(gainTargets.at(-1),0);
const beforeBoss=oscillators;box.audio.currentTime+=1;pump();assert.equal(oscillators,beforeBoss);
box.S.atmFightMusic=false;vm.runInContext('music.sync()',box);assert.equal(gainTargets.at(-1),.48);
for(const mode of ['rail','transfer','night']){box.S.stage=6;box.S.journey={mode};box.audio.currentTime++;pump()}
console.log('Station music mutes for the entire chime puzzle, then resumes; all travel soundtrack modes schedule successfully.')
