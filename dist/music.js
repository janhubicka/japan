// "Narita Sunrise" — an original 32-bar instrumental for Web Audio.
// Sixteenth-note transport. Schedule ahead on the audio clock to keep sync.
const music=(()=>{
 let bus,echo,noise,clock,beat=0,next=0,ctx,send,lastGain=-1;
 const pitch=m=>440*2**((m-69)/12);
 const verse=[[53,57,60,64],[55,59,62,65],[52,55,59,62],[57,60,64,67],[50,53,57,60],[55,59,62,69],[48,52,55,59],[57,61,64,67]];
 const hook=[[53,57,60,64],[55,59,62,65],[52,55,59,62],[57,60,64,67],[53,57,60,64],[55,59,62,65],[48,52,55,59],[48,52,55,62]];
 const tune=[
 [0,69,3,72,6,74,10,76,14,72],[0,71,4,67,7,69,12,71],
 [0,67,3,71,6,74,10,76,14,79],[0,76,6,72,10,69],
 [0,65,3,69,6,72,12,74],[0,71,4,74,7,76,10,74,14,71],
 [0,72,6,67,10,64],[2,69,6,73,10,76,14,79],
 [0,81,3,79,6,76,8,77,11,76,14,72],[0,74,4,79,7,76,10,74,14,71],
 [0,76,3,74,6,71,8,72,11,74,14,76],[0,79,5,76,8,72,11,69,14,72],
 [0,77,3,76,6,72,9,69,12,72,14,76],[0,74,3,71,6,67,8,74,11,76,14,79],
 [0,84,6,79,10,76,14,74],[0,72,8,67,10,69,12,71,14,72]];
 function voice(m,when,duration,volume,type='triangle',tail=.07,det=0){
  let osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.value=pitch(m);osc.detune.value=det;
  env.gain.setValueAtTime(.0001,when);env.gain.exponentialRampToValueAtTime(volume,when+.009);env.gain.exponentialRampToValueAtTime(volume*.52,when+duration*.75);env.gain.exponentialRampToValueAtTime(.0001,when+duration+tail);
  osc.connect(env);env.connect(bus);if(m>=65)env.connect(send);osc.start(when);osc.stop(when+duration+tail+.01)
 }
 function drum(when,kick,vol,len,cut){
  let a=kick?ctx.createOscillator():ctx.createBufferSource(),g=ctx.createGain();
  if(kick){a.frequency.setValueAtTime(148,when);a.frequency.exponentialRampToValueAtTime(47,when+.086);a.connect(g)}
  else{a.buffer=noise;let f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=cut;a.connect(f);f.connect(g)}
  g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.0001,when+len);g.connect(bus);a.start(when);a.stop(when+len)
 }
 // Through the squall — D minor, syncopated brass over a string ostinato.
 function squall(when){
  const i=beat%16,b=Math.floor(beat/16)%8,final=flight.approach,d=15/(final?138:158);
  const roots=[38,34,41,36,38,34,31,33],r=roots[b],third=[3,4,4,4,3,4,3,4][b];
  const lead=[[74,77,81],[82,81,77],[81,84,89],[79,76,72],[74,81,86],[89,86,82],[79,82,86],[85,81,76]][b];
  if(i%2===0||!final){
   const n=r+12+[0,7,12,7,third,7,12,7][i%8];
   voice(n,when,d*.69,.086,'triangle',.04);voice(n+12,when,d*.62,.018,'sawtooth',.04)
  }
  if([0,6,8,11,14].includes(i)){drum(when,true,.37,.25);voice(r,when,d*2,.21)}
  if([4,12].includes(i)||b===7&&i>=13)drum(when,false,.135,.17,840);
  if(i%2===0)drum(when,false,.035,.065,6300);
  if([0,6,10].includes(i)){
   const n=lead[[0,6,10].indexOf(i)];
   voice(n,when,3.8*d,.106,'triangle',.2);voice(n-12,when,3.4*d,.039,'sawtooth',.18,-6)
  }
  if(i===0)[r+12,r+12+third,r+19].forEach(m=>voice(m,when,13*d,.048,'triangle',.22));
  beat++;next+=d
 }
 // Quiet station melody, rail wheel ostinato, and a nocturne for the walk.
 function scenePulse(when,mode){
  const i=beat%16,b=Math.floor(beat/16)%8;
  const night=mode==='night',rail=mode==='rail',transfer=mode==='transfer';
  const d=15/(night?92:rail?132:transfer?156:108);
  const roots=night?[38,34,41,33,38,31,34,33]:rail?[48,55,57,53,48,55,50,55]:[53,55,52,57,50,55,48,53];
  const r=roots[b],third=night?3:4;
  if(night){
   if(i===0){voice(r-12,when,11*d,.16,'sine',.44);[r+12,r+12+third,r+19].forEach(m=>voice(m,when,12*d,.055,'triangle',.38))}
   if([0,5,10,14].includes(i))voice(r+24+[0,7,3,2][[0,5,10,14].indexOf(i)],when,d*2.7,.095,'triangle',.3);
   if(i===8)drum(when,true,.19,.28);
   if([3,11].includes(i))drum(when,false,.018,.22,2600)
  }else if(rail||transfer){
   // Alternating clack-clack and rolling bass imitate wheels over rail joints.
   if(i%4===0||i%4===1)drum(when,false,i%4===0?.077:.042,.075,1800);
   if(i%4===0){drum(when,true,.19,.16);voice(r-12,when,d*2.7,.14,'triangle',.04)}
   if(i%2===0)voice(r+12+[0,7,12,7,4,7,12,7][i/2],when,d*.84,.083,'triangle',.06);
   if([0,6,12].includes(i))voice(r+24+[7,12,16][[0,6,12].indexOf(i)],when,d*2.1,.065,'sine',.13);
   if(transfer&&i%4===2)voice(r+19,when,d*.72,.06,'square')
  }else{
   if(i===0||i===8)[r+12,r+12+[4,4,3,3,3,4,4,4][b],r+19].forEach((m,j)=>voice(m,when+j*.045,d*5,.046,'triangle',.22));
   if([0,5,9,13].includes(i))voice(r+24+[0,2,7,4][[0,5,9,13].indexOf(i)],when,d*2,.09,'sine',.23);
   if(i===0||i===8)voice(r-12,when,d*6,.09,'triangle',.09);
   if(i===4||i===12)drum(when,false,.027,.1,5400)
  }
  beat++;next+=d
 }
 let previousMode='';
 function sceneMode(){
  if(S.stage===6&&S.journey)return S.journey.mode;
  if(S.stage===4||S.stage===5)return 'station';
  return '';
 }
 function step(when){
  if(flight?.departure?.phase==='takeoff'){
   const i=beat%16,b=Math.floor(beat/16)%4,d=15/148,roots=[48,53,55,60],r=roots[b];
   voice(r+12+[0,4,7,12,7,12,16,19][i%8],when,d*.9,.09,'triangle',.11);
   if(i%4===0){voice(r-12,when,d*3,.16);drum(when,true,.30,.23)}
   if(i===0||i===8)[r+12,r+16,r+19].forEach(m=>voice(m,when,d*6,.047,'sawtooth',.17));
   beat++;next+=d;return
  }
  if(flight&&!flight.done&&!flight.departure){squall(when);return}
  const mode=sceneMode();if(mode!==previousMode){beat=0;previousMode=mode}if(mode){scenePulse(when,mode);return}
  let bar=Math.floor(beat/16)%32,i=beat%16,rush=S.stage===5&&!S.late,chorus=rush||bar>=16||S.stage===7;
  let b=bar%8,ch=(chorus?hook:verse)[b],d=15/(rush?150:chorus?138:128),row=tune[b+(chorus?8:0)];
  if(i===0||i===6||i===10||chorus&&i===14)ch.forEach((m,j)=>voice(m+12,when+j*.009,d*(i?1.5:3.75),.057,'triangle',.17));
  if([0,3,6,8,11,14].includes(i))voice(ch[0]-12+(i===3||i===11?12:0),when,d*1.6,.18,'triangle');
  for(let k=0;k<row.length;k+=2)if(i===row[k]){
   let m=row[k+1],len=((row[k+2]??16)-i)*d*.82;
   voice(m,when,len,.119,'triangle',.14);voice(m+12,when,.095,.028,'sine',.09);
   if(chorus)voice(m,when,len,.026,'square',.08,5)
  }
  if(i%2===0&&bar%16>=8)voice(ch[(i/2)%4]+12,when,d*.8,.045,'sine',.16);
  if(i===0||i===8||i===6||chorus&&i===12)drum(when,true,.32,.23);
  if(i===4||i===12||b===7&&i>=14){drum(when,false,.115,.16,1200);voice(50,when,.065,.09)}
  if(i%2===0||rush&&i%4===3)drum(when,false,i%4===2?.046:.022,i===14?.13:.047,7500);
  beat++;next+=d
 }
 let sceneTrackPlaying=false;
 function sync(){sceneTrackPlaying=typeof sumoMusic!=='undefined'&&sumoMusic.sync();const gain=sound&&!S.rhythmQuiet&&!S.atmFightMusic&&!sceneTrackPlaying?.48:0;if(bus&&lastGain!==gain){lastGain=gain;bus.gain.setTargetAtTime(gain,ctx.currentTime,.018)}}
 function pump(){sync();if(S.rhythmQuiet||S.atmFightMusic||sceneTrackPlaying){next=ctx.currentTime+.035;return}if(next<ctx.currentTime)next=ctx.currentTime+.03;while(next<ctx.currentTime+.14)step(next)}
 function toggle(){
  if(!bus){
   ctx=audio??=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
   echo=ctx.createDelay();echo.delayTime.value=.34;send=ctx.createGain();send.gain.value=.18;send.connect(echo);echo.connect(bus);
  }
  ctx.resume();sound=!sound;clearInterval(clock);sync();
  if(typeof karateAudio!=='undefined')karateAudio.sync(true);
  if(sound){next=ctx.currentTime+.04;pump();clock=setInterval(pump,30)}
  let button=$('#sound');button.setAttribute('aria-pressed',String(sound));button.setAttribute('aria-label',sound?'Vypnout zvuk':'Zapnout zvuk');button.innerHTML='♫ <span>'+(sound?'Hudba zapnuta':'Zapnout hudbu')+'</span>';
 }
 toggle.sync=sync;return toggle;
})();
