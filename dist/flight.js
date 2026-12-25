'use strict';
let flight=null, control=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const STORM_END=38, LAND_END=54, HAZARD_SPEED=565;
const FLIGHT_CEILING=167, FLIGHT_FLOOR=438, HAZARD_X=230;
const hazardRadius=h=>h.vortex?100:106;
// Alternating slalom, split banks, and rapidly following hazards. Each gate has
// a verified viable altitude band at the moment it intersects the plane.
const formations=[
 {at:2.9,hazards:[[245,0]],bob:9},
 {at:4.65,hazards:[[351,1],[453,0]],bob:14},
 {at:6.4,hazards:[[90,0],[442,1]],bob:19},
 {at:8.0,hazards:[[113,0],[241,1]],bob:17},
 {at:9.85,hazards:[[349,0],[452,1]],bob:13},
 {at:11.45,hazards:[[96,1],[449,0]],bob:18},
 {at:13.05,hazards:[[96,1],[245,0]],bob:12},
 {at:14.9,hazards:[[348,1],[453,0]],bob:19},
 {at:16.55,hazards:[[95,0],[443,1]],bob:18},
 {at:18.05,hazards:[[236,1]],bob:25},
 {at:20.05,hazards:[[352,0],[457,1]],bob:15},
 {at:21.65,hazards:[[89,1],[449,0]],bob:23},
 {at:23.0,hazards:[[99,0],[241,1]],bob:18},
 {at:24.85,hazards:[[354,1],[460,0]],bob:19},
 {at:26.4,hazards:[[94,0],[448,1]],bob:20},
 {at:28.0,hazards:[[94,1],[242,0]],bob:15},
 {at:29.85,hazards:[[352,0],[452,1]],bob:21},
 {at:31.5,hazards:[[90,0],[449,1]],bob:23},
 {at:33.0,hazards:[[238,1]],bob:25},
 {at:34.85,hazards:[[352,1],[453,0]],bob:19},
 {at:36.4,hazards:[[94,0],[448,1]],bob:18}
];
// Six isolated double gates. The 208 px minimum altitude change in 1.65 s
// exceeds the authority of either pilot alone (117 px/s plus at most 5.4 wind).
const partyFormations=Array.from({length:6},(_,i)=>[0,1].map(j=>{
 const down=(i+j)%2===1;
 return {at:3.20+i*5.65+1.65*j,hazards:down?[[120,1],[300,0]]:[[304,0],[464,1]],bob:0}
})).flat();
const weatherFor=groups=>groups.flatMap(g=>g.hazards.map(([y,vortex],j)=>[g.at,y,vortex,g.bob,j]));
const weather=weatherFor(formations);
const isPartyFlight=()=>typeof partyMode!=='undefined'&&partyMode;
// Move vertically on the approach, but meet the planned center at impact.
// Clouds and vortices in one bank travel together: no sudden closed gap.
function hazardY(h,time){return h.y+(h.bob||0)*Math.sin((time-h.at)*3.1)}
function windAt(time){
 let wind=0;
 for(const [at,dir] of [[5.7,-1],[9.1,1],[14.5,-1],[18.7,1],[23.7,-1],[27.5,1],[32.6,-1],[35.8,1]]){
  const d=Math.abs(time-at);if(d<.9)wind+=dir*54*Math.cos(d/.9*Math.PI/2)**2;
 }
 return wind
}
function safeLane(g){
 let ranges=[[FLIGHT_CEILING,FLIGHT_FLOOR]];
 for(const [y,vortex] of g.hazards){
  const r=hazardRadius({vortex})+12;
  ranges=ranges.flatMap(([lo,hi])=>{
   const a=Math.max(lo,y-r),b=Math.min(hi,y+r);
   return a>=b?[[lo,hi]]:[[lo,a],[b,hi]].filter(([l,h])=>h-l>0)
  })
 }
 return ranges.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]
}
const passengerBoxes=[[0,0,188,362],[190,0,165,362],[356,0,181,362],[538,0,183,362],[722,0,182,362],[905,0,181,362]];
function traveller(g,i,x,y,s,step=0,selected=false,portrait=false,face=1){
 const atlas=art.cast;if(!atlas.naturalWidth)return;
 const side=!!step&&!portrait,mid=(side?[74,214,345,479,614]:[81,217,349,483,620])[i]*1983/700;
 const sy=side?398:0, width=216;
 g.save();g.translate(x,y);
 if(portrait){g.drawImage(atlas,mid-98,0,196,182,-50,-157,100,93);g.restore();return}
 g.scale(s,s);
 ellipse(g,0,2,37,8,'#13223655');
 if(selected){ellipse(g,0,2,41,10,null,'#ffb83d',3);poly(g,[[-10,-210],[10,-210],[0,-195]],'#ffd063',C.ink,2)}
 if(side){
  g.scale(face,1);
  // Hip, knee and foot follow separate trajectories. The planted foot stays level.
  const bob=3*Math.cos(2*step),hip=-66+bob;
  for(let k=0;k<2;k++){
   let a=step+Math.PI*k,fx=27*Math.cos(a),lift=15*Math.max(0,-Math.sin(a)),fy=-8-lift;
   let dx=fx,dy=fy-hip,d=Math.hypot(dx,dy),bend=Math.sqrt(Math.max(0,32*32-d*d/4));
   const knee=[fx/2+dy/d*bend,(hip+fy)/2-dx/d*bend],points=[[0,hip],knee,[fx,fy]];
   line(g,points,'#1d2027',21);line(g,points,k?'#374458':'#222c3c',17);
   line(g,[[knee[0]-5,knee[1]],[fx-5,fy]],'#59606b',1.8);
   g.save();g.translate(fx,fy);g.rotate(lift*.024);
   g.drawImage(atlas,mid-49,sy+343,125,50,-14,-13,43,22);g.restore();
  }
  g.translate(0,bob);g.rotate(.042);g.drawImage(atlas,mid-width/2,sy,width,268,-53,-184,101,126);
 }else{
  let breath=Math.sin(t*2+i)*1.3;
  g.drawImage(atlas,mid-width/2,sy,width,395,-50,-184+breath,100,184-breath)
 }
 g.restore()
}
function steer(dir){
 control=dir;
 document.querySelectorAll('[data-run]').forEach(b=>b.classList.toggle('held',+b.dataset.run===dir))
}
function setupFlight(){
 let code='';
 const picker=$('#scenes');
 for(const [id,title] of ['Titulní obrazovka','Bouře','Přistání','Pasová kontrola','Bankomat','Mapa tratí','Suica','Znělka','Úklid vlaku','Místenky','Další vlak','Skyliner · dispečer','Nástup a vzlet','Přestup Nippori','Yamanote · dispečer','Přestup Sugamo','Mita · dispečer','Noční procházka','Destined Bonds Haven','Bankomat · finální boss','Den 2 · Edo-Tokyo Museum','Chanko · létající vývar','Bitva o tácky','Sumó · turnaj','Sumó · vítězství','Sumó · štíhlý Honza','Sumó · obří Honza'].entries()){
  let b=document.createElement('button');b.textContent=title;b.className='choice';b.onclick=()=>{picker.close();jump(id)};picker.querySelector('.menu').append(b)
 }
 $('#egg').onclick=()=>{steer(0);picker.showModal()};
 picker.querySelector('.close').onclick=()=>picker.close();
 window.addEventListener('keydown',e=>{
  if(!passportProfile||passportStampTimer||e.target instanceof HTMLInputElement||e.ctrlKey||e.altKey||e.metaKey||picker.open)return;
  if(!e.repeat&&e.key.length===1){code=(code+e.key.toLowerCase()).slice(-3);if(code==='egg'){$('#egg').classList.remove('hidden');play(987,.2)}}
  if(!flight||flight.done||flight.departure)return;
  if(isPartyFlight()&&['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key))return;
  if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){
   e.preventDefault();if(!flight.paused)steer(['ArrowLeft','a','A'].includes(e.key)?-1:1)
  }
  if(!e.repeat&&(e.key==='Escape'||(!isPartyFlight()&&['p','P'].includes(e.key)))&&!flight.paused){e.preventDefault();pauseFlight()}
 });
 window.addEventListener('keyup',e=>{if(!isPartyFlight()&&['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key))steer(0)});
 window.addEventListener('blur',()=>{steer(0);if(flight&&!flight.paused&&!flight.done&&!flight.departure)pauseFlight()});
 for(const b of [...document.querySelectorAll('[data-run]'),canvas]){
  b.addEventListener('pointerdown',e=>{
   if(!flight||flight.paused||flight.done||flight.departure)return;
   b.setPointerCapture(e.pointerId);if(typeof partyAltitudeTouch!=='undefined')partyAltitudeTouch=true;let r=b.getBoundingClientRect();steer(+b.dataset.run||(e.clientX<r.left+r.width/2?-1:1))
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>{if(typeof partyAltitudeTouch!=='undefined')partyAltitudeTouch=false;steer(0)});
 }
 $('#pause').onclick=pauseFlight
}
function jump(id){
 if(!passportProfile)return;if(id===19){jump(4);atm();startAtmBoss('¥ 1 000 000','Příliš ambiciózní!');return}reset(true);if(!id)return;if(id===12){startDeparture();return}
 if(id<3){startFlight(id===2);return}
 document.body.classList.remove('cover');started=true;$('#overlay').classList.add('hidden');
 if(id>=4){S.correctLine=true;S.passes=[0,1,2,3,4]}
 if(id>=5)S.cash=[1,2];
 if(id>=6)S.route=true;
 if(id>=7){S.language=S.foundWindow=S.age=S.verificationRequested=true;S.adultCards=4;S.childCards=1;S.suica=5}
 if(id>=8)S.rhythm=true;
 if(id>=9){S.cleaned=true;S.train='ready'}
 if(id>=10){S.away=[1,3,4];S.late=true;S.reserved=[1,3,4];S.departed=performance.now()-6000}
 if(id===11||id>=13)S.extra=[0,2];
 if(id>=20){S.away=[];S.sumo=newSumo(25122026);if(id>=22){S.sumo.power=44;S.sumo.brothPower=34;S.sumo.broths=15}if(id===24)S.sumo.bouts=3;if(id===25||id===26){S.sumo.power=id===25?4:82;travel(11);return}travel(id-12);return}
 if(id>=13){S.stage=6;S.away=[];active=0;if(id===18){travel(7);return}const picks={13:['transfer',0],14:['rail',1],15:['transfer',1],16:['rail',2],17:['night',2]};startJourney(...picks[id]);return}
 active=[0,0,0,0,1,0,0,3,3,1,0,0][id];
 travel([0,0,0,1,2,3,3,4,4,5,5,6][id]);
 if(id===5)mapPuzzle();if(id===7)memoryGame();if(id===8)waitTrain();if(id===9)briefing()
}
function pauseFlight(){
 if(!flight||flight.done||flight.paused||flight.departure)return;
 steer(0);flight.paused=true;flightBrief('Pauza')
}
function flightBrief(title){
 openModal(title,(typeof partyMode!=='undefined'&&partyMode)?'PARTY · Tomáš (A/D) a Honza (J/L nebo šipky) mají stejnou váhu. Oba dozadu = prudké stoupání. Oba dopředu = prudké klesání. Naproti sobě = rovný let. V úzkých protilehlých mezerách potřebujete oba běžet stejným směrem. Po uvolnění se vracíte doprostřed.':'Tomáš řídí letadlo svou vahou. Drž šipku nebo příslušnou polovinu obrazu. Po uvolnění se vrátí doprostřed.',
 '◀ Dozadu — stoupání　 •　 Dopředu — klesání ▶<br><br>'+(flight.approach?'Přistaň na dráze. Před dotykem uvolni šipku a sniž klesání na 3 m/s nebo méně.':'Vyhýbej se bouřkovým mrakům a oranžovým vírům. Zelená mezera ukazuje bezpečnou výšku pro střed letadla. Mraky se pohybují, poryvy větru letadlo zvedají a tlačí dolů. Letový strop nepustí letadlo mimo obraz. Tři zásahy znamenají nový pokus. U Narity zpomal klesání na 3 m/s nebo méně.'),
 [{label:title==='Pauza'?'Pokračovat':'Přebrat řízení',primary:true,action:()=>{closeModal();flight.paused=false;steer(0);play(260,.16)}}],'',false);
}
function startFlight(approach=false,hits=0){
 document.body.classList.remove('landed','departing');started=true;active=2;document.body.classList.remove('cover');document.body.classList.add('flying');
 $('#overlay').classList.add('hidden');$('#speech').classList.add('hidden');$('#hotspots').innerHTML='';hot=[];
 S.stage=0;S.landed=false;
 flight={paused:true,done:false,time:approach?STORM_END:0,y:approach?208:267,v:0,pos:0,approach,hits,shock:0,roll:0,exiting:false,exit:0,
 pos2:0,mass:0,pitch:0,partySteer:0,formations:isPartyFlight()?partyFormations:formations,hazards:weatherFor(isPartyFlight()?partyFormations:formations).map(([at,y,vortex,bob,j])=>({at,y,vortex,bob,j,hit:false})),wind:0};
 update();$('#chapter').textContent=approach?'Přistání':'Bouře';flightBrief(approach?'Narita na dohled':'Bouře nad Pacifikem')
}
function miss(title,reason){
 let f=flight;f.paused=true;steer(0);danger();
 openModal(title,reason,'Tomáš: „Můžeme si to zkusit ještě jednou? Tentokrát bez vozíku s kávou.“',
 [{label:f.approach?'Zopakovat přiblížení':'Zopakovat let',primary:true,action:()=>{closeModal();startFlight(f.approach,f.approach?Math.min(f.hits,2):0)}}],'',false)
}
const ground=FLIGHT_FLOOR;
function fly(dt){
 const f=flight;if(!f||f.paused||$('#scenes').open)return;
 if(f.done){
  f.roll=Math.min(1,f.roll+dt*.44);
  f.shock=Math.max(0,f.shock-dt*2);
  if(f.exiting&&f.roll>=1){f.exit+=dt;if(f.exit>=5.1){travel(1);return}}
  return
 }
 f.time+=dt;f.shock=Math.max(0,f.shock-dt);
 const coop=isPartyFlight();
 const agility=profileIs(2)?3.65:2.7;
 const mass=coop?partyFlightBalance(f,dt,control,f.partySteer||0):(
  f.pos+=clamp(control-f.pos,-dt*agility,dt*agility),f.pos);
 const glide=f.approach&&ground-f.y<62&&Math.abs(mass)<.04?24:0;
 f.wind=f.approach?0:windAt(f.time)*(coop?.10:1);
 f.v+=(glide+f.wind+mass*(f.approach?100:coop?PARTY_FLIGHT_SPEED:208)-f.v)*(1-Math.exp(-dt*(coop?7.5:5)));
 f.y+=f.v*dt;
 if(f.y<FLIGHT_CEILING){f.y=FLIGHT_CEILING;f.v=Math.max(0,f.v)}
 if(!f.approach){
  if(f.y>FLIGHT_FLOOR){f.y=FLIGHT_FLOOR;f.v=Math.min(0,f.v)}
  for(const h of f.hazards){
   if(f.hits<3&&f.shock<.85&&!h.hit&&Math.hypot((h.at-f.time)*HAZARD_SPEED/HAZARD_X,(hazardY(h,f.time)-f.y)/hazardRadius(h))<1){
    h.hit=true;f.shock=1.65;f.hits++;f.v=f.y>245?-170:170;danger();play(62,.65,'sawtooth',.07);
   }
  }
  if(f.hits>=3&&f.shock<.58){miss('Kabina vzhůru nohama','Tři zásahy. Sleduj zelené mezery a začni měnit výšku dříve, než překážky doletí k letadlu.');return}
  if(f.time>=STORM_END){f.approach=true;f.y=Math.min(f.y,320);f.v=0;f.pos=f.pos2=f.mass=f.pitch=f.partySteer=0;steer(0);$('#chapter').textContent='Přistání';play(740,.2)}
 }else{
  if(f.y>=ground){
   f.y=ground;
   if(coop&&Math.abs(f.pitch)>.09){miss('Příliš velký sklon','Srovnejte společnou polohu v kabině před dosednutím!');return}
   if(f.v>60){miss('Tvrdé přistání','Klesání '+(f.v/20).toFixed(1)+' m/s. '+(coop?'Oba uvolněte klávesy asi 3 metry nad dráhou.':'Uvolni šipku asi 3 metry nad dráhou. Pak už jen krátce ťukni dopředu.'));return}
   f.speed=f.v;f.done=true;document.body.classList.add('landed');f.v=0;f.shock=0;steer(0);S.landed=true;S.flightHits=f.hits;jingle();setHot();$('#chapter').textContent='Narita';
  }else if(f.time>=LAND_END)miss('Dráha je za námi',coop?'Běžte oba dopředu, dokud nebudete těsně nad zemí. Potom srovnejte společné těžiště.':'Tomáš zůstal příliš dlouho u ocasní části. Drž šipku doprava, dokud nebudeš těsně nad zemí.')
 }
}
function obstacle(h){
 const x=315+(h.at-flight.time)*HAZARD_SPEED;if(x<-140||x>1450)return;
 c.save();c.translate(x,hazardY(h,flight.time));if(h.hit)c.globalAlpha=.32;
 if(h.vortex){
  c.fillStyle='#cf451a66';ellipse(c,0,0,94,67,'#a2351ebb','#ffbb63',3);
  for(let i=0;i<5;i++){
   c.beginPath();for(let j=0;j<39;j++){
    const a=1.257*i+j*.055-t*2.7;c.lineTo((8+j*2.1)*Math.cos(a),(6+j*1.48)*Math.sin(a))
   }c.strokeStyle=i%2?'#ffcf89':'#fff1c9';c.lineWidth=4;c.stroke()
  }
  txt(c,'!',0,11,33,'#fff5cf',950,'center')
 }else{
  c.beginPath();c.moveTo(-92,34);c.bezierCurveTo(-146,0,-103,-41,-66,-30);c.bezierCurveTo(-50,-87,23,-81,37,-45);c.bezierCurveTo(85,-67,96,-22,91,-12);c.bezierCurveTo(145,3,111,51,75,47);c.quadraticCurveTo(14,71,-92,34);
  c.fillStyle=grd(c,0,-66,0,54,[[0,'#527089'],[.7,'#102945'],[1,'#0e2039']]);c.fill();c.strokeStyle='#d5e0dc';c.lineWidth=3;c.stroke();
  for(let i=0;i<5;i++){c.beginPath();c.arc(-70+i*34,3+Math.sin(i)*13,17,3.2,6);c.strokeStyle='#93b2bf';c.lineWidth=2;c.stroke()}
  poly(c,[[3,-30],[-24,9],[-6,9],[-20,48],[24,-5],[6,-4],[20,-30]],'#ffda70','#4e3540',2)
 }
 c.restore()
}
function disembark(){
 const f=flight;if(!f||!f.done||f.exiting)return;
 f.exiting=true;f.exit=0;steer(0);setHot();
 $('#task').textContent='Všichni vystupují';$('#guide').textContent='Letadlo zastavilo. Nejdříve batůžky, potom do terminálu.';
 play(523,.3);play(784,.35);
}
function cabin(f){
 c.save();c.beginPath();c.rect(0,529,W,191);c.clip();c.fillStyle='#102939';c.fillRect(0,529,W,191);
 round(c,22,537,1236,174,42,'#e7d2ab','#091c31',5);
 // Cabin section with all seat backs aft (left) and armrests pointing to the nose.
 round(c,53,548,1174,18,8,'#a49e88','#6a736e',2);
 for(let i=0;i<12;i++){
  const x=88+i*98;
  round(c,x,573,51,43,13,'#937f62','#4b4c4a',2);
  round(c,x+4,577,43,35,10,f.approach?'#ffc597':'#57899a','#fff0c7',2);
  line(c,[[x+9,585],[x+40,585]],'#ffffff88',2);
 }
 c.fillStyle='#646e75';c.fillRect(53,674,1174,24);
 line(c,[[55,695],[1227,695]],'#304751',3);
 const seats=Array.from({length:12},(_,i)=>80+i*90);
 const family=new Map([[0,0],[1,1],[4,3],[5,4],[6,2]]),npc=[0,0,0,1,0,0,0,2,3,4,5,0];
 const intensity=f.done?0:Math.min(1,f.shock*2);
 function tossed(i,x,y,fn){
  const u=(1.65-f.shock)*(4.7+i*.37);
  c.save();c.translate(x+Math.sin(u*1.4)*intensity*52,y-Math.abs(Math.sin(u))*intensity*(i>=14?92:35));
  c.rotate(Math.sin(u*1.75)*intensity*(i>=14?2.8:.94));fn();c.restore()
 }
 function seat(x){
  // Slightly reclined high back; seat cushion and legs face the front.
  round(c,x-9,653,62,13,5,'#34536b','#1d3547',2);
  c.save();c.translate(x-8,653);c.rotate(-.16);round(c,-10,-55,19,57,6,'#34536b','#18384c',2);round(c,-11,-56,20,13,4,'#fff2d6','#18384c',1.8);c.restore();
  line(c,[[x+1,665],[x+1,675],[x+49,675],[x+49,664]],'#48585c',5)
 }
 for(let x of seats)seat(x);
 // Boarding uses the same seats and artwork as the playable cabin.
 const walkers=[];
 const exitWalk=(i,x,d)=>{let progress=f.exit-d;if(progress<=0)return null;return {x:x+Math.max(0,progress-.28)*390,y:674+clamp(progress/.28,0,1)*18}};
 for(let [k,x] of seats.entries()){
  const i=family.get(k),q=exitWalk(k,x+25,.65+k*.18);
  if((i===2||isPartyFlight()&&i===0)&&!f.departure)continue; // Tomáš's seat is empty while he steers.
  if(f.departure?.phase==='boarding'){
   const a=f.departure.elapsed-k*.27;
   if(a<0)continue;
   const wx=Math.max(x+25,1210-a*335);
   if(wx>x+25+.01){walkers.push({i,k,x:wx,y:693,face:-1});continue}
  }
  if(f.exiting&&q){
   if(q.x<1305)walkers.push({i,k,x:q.x,y:q.y,face:1});
   continue
  }
  tossed(k,x+13,676,()=>{
   if(i!==undefined)seatedTraveller(i,0,0,.49*people[i].scale);
   else passengerSprite(npc[k],0,0,78)
  });
  // Armrest in foreground.
  round(c,x+4,642,48,8,4,'#5d7d8a','#1d3547',2);
 }
 for(const q of walkers){
  if(q.i!==undefined)traveller(c,q.i,q.x,q.y,.49*people[q.i].scale,t*13+.001,false,false,q.face);
  else {c.save();c.translate(q.x,q.y);c.scale(q.face,1);walkingPassenger(0,0,npc[q.k],t*13);c.restore()}
 }
 for(let k=0;k<4;k++)if(!f.exiting&&!f.departure)tossed(14+k,[202,447,840,1138][k],687,()=>{
  if(k%2){round(c,-7,-13,15,20,3,'#fff3d4','#293540',2);round(c,-9,-14,19,5,2,'#954638');txt(c,'茶',0,4,10,'#853b24',800,'center')}
  else{round(c,-8,-19,16,8,3,null,C.ink,2);round(c,-17,-13,34,25,4,k?'#b74636':'#50837d');line(c,[[-8,-10],[-8,10]],'#f7c66e',3)}
 });
 const x=640+f.pos*456-(isPartyFlight()&&!f.departure?25:0),hx=640+(f.pos2||0)*456+25;
 if(f.departure){
  const d=f.departure;
  // Open boarding door, then the cockpit entrance once the captain comes out.
  round(c,1194,570,45,106,11,'#223b4a','#a7b3b0',3);round(c,1200,575,33,96,7,d.phase==='boarding'?'#aad4cc':'#526c75','#2b5857',2);
  txt(c,d.phase==='boarding'?'BOARDING':'COCKPIT',1150,564,13,'#218366',900,'right');
  if(['captain','ready','returning'].includes(d.phase)){
   const px=d.phase==='captain'?1210-(1210-662)*Math.min(1,d.elapsed/1.9):d.phase==='returning'?662+(1210-662)*Math.min(1,d.elapsed/1.25):662;
   drawPilot(px,694,d.phase==='ready'?0:t*(d.phase==='returning'?21:12),d.phase==='returning'?1:-1)
  }
 }else if(f.exiting){
  const q=exitWalk(11,x,.2);
  if(!q||q.x<1305)traveller(c,2,q?q.x:x,692,.55,q?t*13+.001:0,false,false,1);
  if(isPartyFlight()){const h=exitWalk(0,hx,.45);if(!h||h.x<1305)traveller(c,0,h?h.x:hx,h?h.y:650,.49,h?t*13+.001:0,false,false,1)}
  // Passenger door and illuminated exit sign.
  round(c,1194,570,45,106,11,'#223b4a','#a7b3b0',3);round(c,1200,575,33,96,7,'#aad4cc','#2b5857',2);
  txt(c,'EXIT →',1176,564,14,'#218366',900,'right');
 }else{
  const moving=!f.done&&Math.abs(control-f.pos)>.025;
  tossed(2,x,694,()=>traveller(c,2,0,0,.55,moving?t*15+.001:0,false,false,Math.sign(control-f.pos)||1));
  if(isPartyFlight()){const move2=!f.done&&Math.abs((f.partySteer||0)-(f.pos2||0))>.025;tossed(0,hx,650,()=>traveller(c,0,0,0,.49,move2?t*15+.001:0,false,false,Math.sign((f.partySteer||0)-(f.pos2||0))||1));if(!f.done){poly(c,[[hx-9,541],[hx+9,541],[hx,555]],'#6ee7f4','#174658',2);txt(c,'P2',hx,563,13,'#174658',950,'center')}}
  if(!f.done){poly(c,[[x-9,541],[x+9,541],[x,555]],'#ffb533','#412823',2);if(isPartyFlight())txt(c,'P1',x,707,13,'#ffd56d',950,'center')}
 }
 txt(c,'ZÁĎ',55,567,13,'#173547',900);txt(c,'PŘÍĎ →',1223,567,13,'#173547',900,'right');c.restore()
}
function seatedTraveller(i,x,y,s){
 const p=people[i],a=art.cast,mid=[74,214,345,479,614][i]*1983/700;
 c.save();c.translate(x,y);c.scale(s,s);
 const leg=[[0,-55],[56,-55],[58,-9]];
 line(c,leg,'#20313e',25);line(c,leg,p.pants,20);
 round(c,48,-12,34,12,5,'#283037',C.ink,2);
 if(a.naturalWidth)c.drawImage(a,mid-108,398,216,268,-53,-176,101,126);
 else round(c,-29,-155,60,101,15,p.shirt,C.ink,3);
 c.restore()
}
const npcColors=['#445d78','#98729b','#6d967b','#7b6050','#d3ac56','#304763'];
function passengerSprite(k,x,y,h){
 const a=art.passengers,j=k%6;
 if(a&&a.naturalWidth&&typeof passengerBoxes!=='undefined'){
  const [sx,sy,sw,sh]=passengerBoxes[j];const dw=h*sw/sh;
  c.drawImage(a,sx,sy,sw,sh,x-6,y-h,dw,h);return
 }
 // Original fallback sprites; each is in right-facing profile.
 const color=npcColors[j],skin=['#e6be96','#ecc49f','#f3cdaa'][j%3];
 c.save();c.translate(x,y);c.scale(h/78,h/78);
 line(c,[[9,-25],[35,-24],[35,-4]],'#303e49',13);round(c,30,-6,16,6,3,'#26323a',null);
 round(c,-4,-57,29,39,9,color,C.ink,2);line(c,[[19,-44],[24,-28],[35,-26]],skin,7);
 ellipse(c,14,-65,13,15,skin,C.ink,2);poly(c,[[22,-68],[30,-62],[23,-60]],skin,C.ink,1);
 c.beginPath();c.arc(12,-67,13,1.95,6.1);c.lineTo(19,-75);c.fillStyle=j===1?'#92918c':'#242d32';c.fill();ellipse(c,23,-68,1.5,1.5,C.ink);if(j===5)round(c,19,-72,9,7,2,null,'#263644',1);
 c.restore()
}
function walkingPassenger(x,y,k,phase){
 const color=npcColors[k%6];c.save();c.translate(x,y);
 for(let i=0;i<2;i++){let a=phase+i*Math.PI,dx=13*Math.cos(a),lift=6*Math.max(0,Math.sin(a));line(c,[[0,-31],[dx*.5,-16],[dx,-lift]],'#273746',8);line(c,[[dx-2,-lift],[dx+9,-lift]],'#23323c',5)}
 const atlas=art.passengers;
 if(atlas&&atlas.naturalWidth){
  const [sx,sy,sw,sh]=passengerBoxes[k%6],cut=sh*.69;
  c.drawImage(atlas,sx,sy,sw,cut,-19,-92,sw*.245,cut*.245);c.restore();return
 }
 round(c,-12,-67,26,38,10,color,C.ink,2);ellipse(c,4,-78,13,15,'#edc399',C.ink,2);poly(c,[[13,-81],[21,-75],[13,-73]],'#edc399',C.ink,1);
 c.beginPath();c.arc(2,-81,12,1.8,6.1);c.fillStyle=k%6===1?'#9c9993':'#273139';c.fill();ellipse(c,13,-80,1.6,1.6,C.ink);c.restore()
}
function drawFlight(dt){
 const f=flight;if(!f)return;if(f.departure){drawDeparture(dt);return}while(dt>0){const tick=Math.min(dt,1/90);fly(tick);if(flight!==f)return;dt-=tick}
 c.save();c.beginPath();c.rect(0,0,W,540);c.clip();
 const blend=clamp((f.time-(STORM_END-1.3))/1.3,0,1);
 if(blend<1)printScene('storm');
 if(blend){
  c.globalAlpha=blend;if(art.runway.naturalWidth)c.drawImage(art.runway,0,0,W,574);c.globalAlpha=1;
  c.fillStyle='#303c43';c.fillRect(0,468,W,72);line(c,[[0,469],[W,469]],'#ffe0a2',4);
  for(let i=0;i<14;i++){let x=i*106-((f.time+(2*f.roll-f.roll*f.roll)*1.6)*230)%106;line(c,[[x,507],[x+58,507]],'#fff0d4',6);ellipse(c,x,464,5,4,'#ffb84c')}
  sign(1040,380,184,64,'NARITA','成田 16R')
 }
 if(!f.approach){
  for(let i=0;i<186;i++){let x=(i*173-t*364%1510+1510)%1510,y=(i*127+t*709)%570;line(c,[[x,y],[x-11,y+20]],'#d5f3fd77',1.5)}
  if(f.time%5.3<.15){c.fillStyle='#ffffff25';c.fillRect(0,0,W,540);line(c,[[1010,0],[943,68],[967,58],[898,150]],'#fef2cc',4)}
  drawSafeGaps(f);f.hazards.forEach(obstacle);
  if(Math.abs(f.wind)>12){
   c.save();c.globalAlpha=Math.min(.65,Math.abs(f.wind)/65);
   for(let j=0;j<21;j++){let x=(j*173+W-t*80%W)%W,y=(j*113+f.wind*t%500+500)%500;line(c,[[x,y],[x-29,y+Math.sign(f.wind)*45],[x-39,y+Math.sign(f.wind)*58]],'#badfe9',3);poly(c,[[x-46,y+Math.sign(f.wind)*52],[x-39,y+Math.sign(f.wind)*65],[x-31,y+Math.sign(f.wind)*54]],'#e3f3e7',null)}c.restore()
  }
 }
 const px=315+(1-(1-f.roll)**2)*315;
 c.save();c.translate(px,Math.max(FLIGHT_CEILING,f.y+Math.sin(t*35)*f.shock*3));c.rotate(f.done?0:isPartyFlight()?(f.pitch||0):f.v*.00117+Math.sin(t*19)*f.shock*.05);
 if(f.approach)for(let x of [-27,81]){line(c,[[x,11],[x,25]],'#142a3a',4);ellipse(c,x,25,7,6,'#132437','#ffe3b4',1)}
 if(art.jet.naturalWidth)c.drawImage(art.jet,-137,-58,274,91);c.restore();
 if(f.done&&f.roll<.55){for(let i=0;i<10;i++)ellipse(c,px-30-i*12-f.roll*45,464-i*1.5,5+i*1.8,5+i,'rgba(250,241,207,'+(.55-f.roll)+')')}
 if(f.approach&&!f.done){
  const height=Math.max(0,(ground-f.y)/20),rate=Math.max(0,f.v/20);
  round(c,830,78,420,90,8,'#102637ee','#efca8e',2);
  txt(c,'Nad dráhou  '+height.toFixed(1)+' m',850,112,23,'#fff1ca');
  txt(c,'Klesání  '+rate.toFixed(1)+' m/s   '+(rate>3?'ZPOMAL':'✓'),850,148,23,rate>3?'#ffa472':'#a9efba');
  if(height<3.1&&rate>3)txt(c,isPartyFlight()?'OBA PUSŤTE!':'PUSŤ ŠIPKU!',px,ground-86,27,'#fff1ca',950,'center')
 }
 round(c,22,18,1236,47,7,'#102737ef','#ecc18b',2);
 txt(c,f.exiting?'NARITA  ·  Vystupujeme!':f.done?'NARITA  ·  Měkké přistání  '+(f.speed/20).toFixed(1)+' m/s':f.approach?'NARITA  ·  Přistaň do '+Math.ceil(LAND_END-f.time)+' s  ·  Limit 3 m/s':'BOUŘE  ·  Narita za '+Math.ceil(STORM_END-f.time)+' s',44,50,23,'#ffe7b0',850);
 if(!f.approach&&!f.done){
  const gust=Math.abs(f.wind)>13;
  txt(c,gust?'PORYV '+(f.wind<0?'↑':'↓')+'!':'TURBULENCE  ·  '+(f.time<12?'I':f.time<25?'II':'III'),755,50,21,gust?'#ffc078':'#c7ebcd',850,'center')
 }
 txt(c,'Zásahy  '+f.hits+' / 3',1216,50,22,'#fff0d1',800,'right');
 if(f.shock>.4){round(c,411,72,458,41,5,'#922f21');txt(c,(['','Honza: „Kdo objednal létající čaj?“','Eva: „Tomáši, já už vystupuju!“','Hugo: „Ještě jednou!“'][f.hits]||'Cestující: „Kde mám kufřík?“'),640,100,20,'#fff5cf',800,'center')}
 if(!f.approach&&f.y<=FLIGHT_CEILING+1){txt(c,'LETOVÝ STROP',315,FLIGHT_CEILING-77,16,'#fff0c7',900,'center')}
 if(isPartyFlight()&&!f.done){
  const pitch=f.pitch||0,px=194,mass=f.mass||0;
  round(c,25,76,335,91,8,'#102737ef','#ecc18b',2);
  txt(c,'SPOLEČNÝ SKLON  '+(pitch>0?'+':'')+Math.round(pitch*180/Math.PI)+'°',42,99,18,Math.abs(pitch)>.23?'#ffd88a':'#e6f4cf',900);
  round(c,43,113,299,14,3,'#385a66',null);round(c,176,113,36,14,3,'#719c78',null);line(c,[[px,110],[px,133]],'#f7e6a1',2);
  ellipse(c,px+mass*140,120,7,9,'#fff2c3','#202f39',2);
  ellipse(c,px+f.pos*140,110,6,6,'#ffb533','#202f39',1);
  ellipse(c,px+(f.pos2||0)*140,130,6,6,'#6ee7f4','#202f39',1);
  const next=f.formations.find(g=>g.at>=f.time-.16),lane=next&&safeLane(next),target=lane&&(lane[0]+lane[1])/2,offset=target-f.y-f.v*.22;
  const cue=f.approach?(ground-f.y<60?'SROVNEJTE TĚŽIŠTĚ':'OBA DOPŘEDU'):target==null?'DRŽTE SE!':Math.abs(offset)<8?'PUSŤTE KLÁVESY':offset<0?'OBA DOZADU ↑':'OBA DOPŘEDU ↓';
  txt(c,cue,43,156,15,'#c7ebcd',900)
 }
 c.restore();cabin(f);
}
