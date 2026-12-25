'use strict';
// The Abu Dhabi departure sequence uses the live cabin, not a prerecorded video.
function startDeparture(){
 started=true;active=2;S.stage=0;S.landed=false;S.phase='departure';
 document.body.classList.remove('cover','landed');
 document.body.classList.add('flying','departing');
 $('#overlay').classList.add('hidden');$('#speech').classList.add('hidden');$('#heat').classList.add('hidden');
 flight={paused:false,done:false,time:0,y:FLIGHT_FLOOR,v:0,pos:0,approach:false,hits:0,shock:0,roll:0,exit:0,exiting:false,departure:{phase:'boarding',elapsed:0}};
 steer(0);closeModal();update();setHot();$('#chapter').textContent='Abú Dhabí · Nástup';
 speak('Letuška','„Vítejte na palubě. Pohodlně se usaďte, za chvíli odlétáme.“',4700);
 play(523,.22);play(659,.22)
}
function confirmTakeoff(){
 const d=flight?.departure;if(!d||d.phase!=='ready')return;
 d.phase='returning';d.elapsed=0;setHot();
 speak('Tomáš','„Yes, captain! Jsem připraven!“',3200);jingle();
}
function advanceDeparture(dt){
 const f=flight,d=f?.departure;if(!d||($('#scenes').open||document.querySelector('#padGuide')?.open)||d.phase==='ready')return;
 d.elapsed+=dt;
 if(d.phase==='boarding'&&d.elapsed>=4.75){
  d.phase='captain';d.elapsed=0;$('#chapter').textContent='Kapitán na palubě';
  speak('Eva','„Všichni sedíme. Počkat… proč jde kapitán k Tomášovi?“',2200)
 }else if(d.phase==='captain'&&d.elapsed>=1.9){
  d.phase='ready';d.elapsed=0;
  speak('Kapitán','„Mr. Tomáš, are you ready?“',3600000);
  setHot();$('#chapter').textContent='Připraven ke vzletu?';play(740,.2)
 }else if(d.phase==='returning'&&d.elapsed>=1.25){
  d.phase='takeoff';d.elapsed=0;$('#chapter').textContent='Vzlet z Abú Dhabí';
  speak('Kapitán','„Cabin crew, prepare for takeoff!“',2300);play(100,.65,'sawtooth',.045)
 }else if(d.phase==='takeoff'&&d.elapsed>=6.8){
  S.phase='flight';startFlight(false);return
 }
}
function drawPilot(x,y,step=0,face=1){
 const atlas=art.pilot;
 c.save();c.translate(x,y);
 if(atlas?.naturalWidth){
  const w=atlas.naturalWidth,h=atlas.naturalHeight,side=!!step;
  if(side){
   c.scale(face,1);let bob=1.6*Math.cos(2*step);
   for(let k=0;k<2;k++){
    const a=step+k*Math.PI,dx=13*Math.cos(a),lift=6*Math.max(0,Math.sin(a));
    line(c,[[0,-31+bob],[dx*.5,-16-lift*.45],[dx,-lift]],'#1b2b3b',10);
    line(c,[[dx-3,-lift],[dx+10,-lift]],'#162330',6)
   }
   c.drawImage(atlas,w*.635,0,w*.195,h*.67,-17,-107+bob,33,76)
  }else c.drawImage(atlas,w*.115,0,w*.295,h,-24,-108,48,108)
 }else{
  const navy='#23394e';if(step)c.scale(face,1);
  for(let k=0;k<2;k++){
   let a=step+k*Math.PI,dx=step?13*Math.cos(a):k?6:-6,lift=step?6*Math.max(0,Math.sin(a)):0;
   line(c,[[k?5:-5,-31],[dx/2,-16],[dx,-lift]],navy,10);line(c,[[dx-3,-lift],[dx+10,-lift]],'#162330',6)
  }
  round(c,-18,-70,38,43,9,navy,'#122739',2);line(c,[[-8,-67],[2,-53],[9,-67]],'#fff2d6',5);
  line(c,[[-15,-64],[-8,-64]],'#eec06a',4);line(c,[[12,-64],[18,-64]],'#eec06a',4);
  ellipse(c,4,-83,15,18,'#e7bd97','#23394e',2);ellipse(c,8,-85,2,2,C.ink);line(c,[[3,-76],[12,-76]],'#9a5c4d',1.8);
  round(c,-15,-107,38,13,5,navy,C.ink,2);round(c,-20,-96,45,8,3,navy,C.ink,1);ellipse(c,4,-99,5,3,'#e7bc65')
 }
 c.restore()
}
function drawDeparture(dt){
 const f=flight;advanceDeparture(dt);if(flight!==f)return;
 const d=f.departure,roll=d.phase==='takeoff'?d.elapsed:0,lift=clamp((roll-2.0)/3.3,0,1),blend=clamp((roll-5.0)/1.8,0,1);
 const smooth=lift*lift*(3-2*lift);
 c.save();c.beginPath();c.rect(0,0,W,529);c.clip();
 if(art.departure?.naturalWidth)c.drawImage(art.departure,0,0,W,529);
 else if(art.abu?.naturalWidth)c.drawImage(art.abu,0,0,W,529);
 // Animated runway, tracking the accelerating jet.
 c.fillStyle='#41474c';c.fillRect(0,468,W,61);line(c,[[0,469],[W,469]],'#ffe0a2',4);
 const distance=roll*roll*94;
 for(let i=0;i<15;i++){let x=i*106-distance%106;line(c,[[x,507],[x+58,507]],'#fff0d4',6);ellipse(c,x,464,5,4,'#ffb84c')}
 if(blend){c.globalAlpha=blend;printScene('storm');c.globalAlpha=1}
 let px=400+Math.min(230,roll*roll*55),py=FLIGHT_FLOOR-smooth*245;
 if(blend){px=px+(315-px)*blend;py=py+(267-py)*blend;}
 c.save();c.translate(px,py);c.rotate(-Math.sin(lift*Math.PI)*.17*(1-blend));
 if(lift<.45){for(let x of [-27,81]){line(c,[[x,11],[x,25]],'#142a3a',4);ellipse(c,x,25,7,6,'#132437','#ffe3b4',1)}}
 if(art.jet.naturalWidth)c.drawImage(art.jet,-137,-58,274,91);c.restore();
 if(roll>0&&lift<.2)for(let k=0;k<8;k++){let x=px-90-k*22;ellipse(c,x,463-k*.8,7+k*1.6,6+k*.6,'#c9bc9c44')}
 if(roll>.1&&lift<.6)for(let k=0;k<8;k++){let x=(iMod(k*191-roll*420,1480))-100;line(c,[[x,440-k*33],[x+65,440-k*33]],'#e6d5aa80',2)}
 round(c,22,18,1236,47,7,'#102737ef','#ecc18b',2);
 const captions={boarding:'ABÚ DHABÍ  ·  NÁSTUP DO LETADLA',captain:'ABÚ DHABÍ  ·  KAPITÁN PŘICHÁZÍ',ready:'ABÚ DHABÍ  ·  KAPITÁN ČEKÁ NA TOMÁŠE',returning:'ABÚ DHABÍ  ·  KAPITÁN BĚŽÍ DO KOKPITU',takeoff:lift===0?'ABÚ DHABÍ  ·  ROZJEZD PO DRÁZE':blend<.35?'ABÚ DHABÍ  ·  VZLET!':'NAD OCEÁNEM  ·  BLÍŽÍ SE BOUŘE'};
 txt(c,captions[d.phase],43,50,23,'#ffe7b0',850);
 txt(c,'AUH  →  NRT',1216,50,22,'#fff0d1',800,'right');
 if(d.phase==='takeoff'&&lift>.43&&blend<.55){round(c,460,100,360,54,9,'#173b48df','#ffe0a2',2);txt(c,'Jsme ve vzduchu!',640,134,30,'#fff2d6',900,'center')}
 c.restore();cabin(f)
}
function iMod(n,m){return((n%m)+m)%m}
function drawSafeGaps(f){
 for(const g of (f.formations||formations)){
  if(g.hazards.length<2)continue;
  const x=315+(g.at-f.time)*HAZARD_SPEED;
  if(x<85||x>W+60)continue;
  const band=safeLane(g);if(!band)continue;
  const [a,b]=band,mid=(a+b)/2;
  c.save();
  // This band describes the safe altitude of the aircraft's CENTER, not its wings.
  c.globalAlpha=.77;
  round(c,x-49,a,98,b-a,7,'#237d5a30','#9de1b6',2);
  c.setLineDash([6,7]);line(c,[[x-46,mid],[x+46,mid]],'#bdf3c4',2);c.setLineDash([]);
  poly(c,[[x-8,mid-10],[x+9,mid],[x-8,mid+10]],'#bdf3c4',null);c.restore()
 }
}
