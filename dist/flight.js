'use strict';
let flight=null, control=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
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
 for(const [id,title] of ['Titulní obrazovka','Bouře','Přistání','Pasová kontrola','Bankomat','Mapa tratí','Suica','Znělka','Úklid vlaku','Místenky','Další vlak','Tokio'].entries()){
  let b=document.createElement('button');b.textContent=title;b.className='choice';b.onclick=()=>{picker.close();jump(id)};picker.querySelector('.menu').append(b)
 }
 $('#egg').onclick=()=>{steer(0);picker.showModal()};
 picker.querySelector('.close').onclick=()=>picker.close();
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||picker.open)return;
  if(!e.repeat&&e.key.length===1){code=(code+e.key.toLowerCase()).slice(-3);if(code==='egg'){$('#egg').classList.remove('hidden');play(987,.2)}}
  if(!flight||flight.done)return;
  if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){
   e.preventDefault();if(!flight.paused)steer(['ArrowLeft','a','A'].includes(e.key)?-1:1)
  }
  if(!e.repeat&&['p','P','Escape'].includes(e.key)&&!flight.paused){e.preventDefault();pauseFlight()}
 });
 window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key))steer(0)});
 window.addEventListener('blur',()=>{steer(0);if(flight&&!flight.paused&&!flight.done)pauseFlight()});
 for(const b of [...document.querySelectorAll('[data-run]'),canvas]){
  b.addEventListener('pointerdown',e=>{
   if(!flight||flight.paused||flight.done)return;
   b.setPointerCapture(e.pointerId);let r=b.getBoundingClientRect();steer(+b.dataset.run||(e.clientX<r.left+r.width/2?-1:1))
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>steer(0));
 }
 $('#pause').onclick=pauseFlight
}
function jump(id){
 reset();if(!id)return;
 if(id<3){startFlight(id===2);return}
 document.body.classList.remove('cover');started=true;$('#overlay').classList.add('hidden');
 if(id>=4){S.correctLine=true;S.passes=[0,1,2,3,4]}
 if(id>=5)S.cash=[1,2];
 if(id>=6)S.route=true;
 if(id>=7){S.language=S.foundWindow=S.age=S.window=true;S.suica=5}
 if(id>=8)S.rhythm=true;
 if(id>=9){S.cleaned=true;S.train='ready'}
 if(id>=10){S.away=[1,3,4];S.late=true;S.reserved=[1,3,4];S.departed=performance.now()-6000}
 if(id===11)S.extra=[0,2];
 active=[0,0,0,0,1,0,0,3,3,1,0,0][id];
 travel([0,0,0,1,2,3,3,4,4,5,5,6][id]);
 if(id===5)mapPuzzle();if(id===7)memoryGame();if(id===8)waitTrain();if(id===9)briefing()
}
function pauseFlight(){
 if(!flight||flight.done||flight.paused)return;
 steer(0);flight.paused=true;flightBrief('Pauza')
}
function flightBrief(title){
 openModal(title,'Tomáš řídí letadlo svou vahou. Drž šipku nebo příslušnou polovinu obrazu. Po uvolnění se vrátí doprostřed.',
 '◀ Dozadu — stoupání　 •　 Dopředu — klesání ▶<br><br>'+(flight.approach?'Přistaň na dráze. Před dotykem uvolni šipku a sniž klesání na 3 m/s nebo méně.':'Vyhýbej se bouřkovým mrakům a oranžovým vírům. Tři zásahy znamenají nový pokus. U Narity zpomal klesání na 3 m/s nebo méně.'),
 [{label:title==='Pauza'?'Pokračovat':'Přebrat řízení',primary:true,action:()=>{closeModal();flight.paused=false;steer(0);play(260,.16)}}],'',false);
}
function startFlight(approach=false,hits=0){
 document.body.classList.remove('landed');started=true;active=2;document.body.classList.remove('cover');document.body.classList.add('flying');
 $('#overlay').classList.add('hidden');$('#speech').classList.add('hidden');$('#hotspots').innerHTML='';hot=[];
 S.stage=0;S.landed=false;
 flight={paused:true,done:false,time:approach?23:0,y:approach?208:267,v:0,pos:0,approach,hits,shock:0,roll:0,
 hazards:[[4,264],[7.3,171,1],[10.6,365],[13.9,271,1],[17.2,116],[20.5,369,1]].map(([at,y,vortex])=>({at,y,vortex,hit:false}))};
 update();$('#chapter').textContent=approach?'Přistání':'Bouře';flightBrief(approach?'Narita na dohled':'Bouře nad Pacifikem')
}
function miss(title,reason){
 let f=flight;f.paused=true;steer(0);danger();
 openModal(title,reason,'Tomáš: „Můžeme si to zkusit ještě jednou? Tentokrát bez vozíku s kávou.“',
 [{label:f.approach?'Zopakovat přiblížení':'Zopakovat let',primary:true,action:()=>{closeModal();startFlight(f.approach,f.approach?f.hits:0)}}],'',false)
}
const ground=438;
function fly(dt){
 const f=flight;if(f.paused||$('#scenes').open)return;
 if(f.done){f.roll=Math.min(1,f.roll+dt*.44);return}
 f.time+=dt;f.shock=Math.max(0,f.shock-dt);
 f.pos+=clamp(control-f.pos,-dt*2.7,dt*2.7);
 const glide=f.approach&&ground-f.y<62&&Math.abs(f.pos)<.04?24:0;
 f.v+=(glide+f.pos*(f.approach?100:168)-f.v)*(1-Math.exp(-dt*5));
 f.y+=f.v*dt;
 if(f.y<85){f.y=85;f.v=Math.max(0,f.v)}
 if(!f.approach){
  if(f.y>438){f.y=438;f.v=Math.min(0,f.v)}
  for(const h of f.hazards){
   if(!h.hit&&Math.hypot((h.at-f.time)*230/191,(h.y-f.y)/(h.vortex?80:87))<1){
    h.hit=true;f.shock=1.65;f.hits++;f.v=f.y>245?-170:170;danger();play(62,.65,'sawtooth',.07);
   }
  }
  if(f.hits>=3&&f.shock<.58){miss('Kabina vzhůru nohama','Tři zásahy. Nad mrakem i pod ním je místo. Střídej krátké běhy a návraty do středu.');return}
  if(f.time>=23){f.approach=true;f.y=Math.min(f.y,320);f.v=0;f.pos=0;steer(0);$('#chapter').textContent='Přistání';play(740,.2)}
 }else{
  if(f.y>=ground){
   f.y=ground;
   if(f.v>60){miss('Tvrdé přistání','Klesání '+(f.v/20).toFixed(1)+' m/s. Uvolni šipku asi 3 metry nad dráhou. Pak už jen krátce ťukni dopředu.');return}
   f.speed=f.v;f.done=true;document.body.classList.add('landed');f.v=0;steer(0);S.landed=true;jingle();setHot();$('#chapter').textContent='Narita';
  }else if(f.time>=39)miss('Dráha je za námi','Tomáš zůstal příliš dlouho u ocasní části. Drž šipku doprava, dokud nebudeš těsně nad zemí.')
 }
}
function obstacle(h){
 const x=315+(h.at-flight.time)*230;if(x<-140||x>1450)return;
 c.save();c.translate(x,h.y);if(h.hit)c.globalAlpha=.32;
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
function cabin(f){
 c.save();c.beginPath();c.rect(0,540,W,180);c.clip();c.fillStyle='#102939';c.fillRect(0,540,W,180);
 round(c,25,550,1230,157,48,'#eed3a5','#091c31',5);
 for(let i=0;i<16;i++){
  round(c,70+i*74,572,40,52,15,'#937f62','#4b4c4a',2);
  round(c,74+i*74,576,32,44,12,f.approach?'#ffa36e':'#46778f','#fff0c7',3)
 }
 c.fillStyle='#455464';c.fillRect(52,682,1176,13);
 for(let x of [203,333,926,1068]){
  round(c,x-26,625,52,58,8,'#315069','#102d43',3);round(c,x-23,624,46,16,5,'#fff3cf','#102d43',2)
 }
 const intensity=Math.min(1,f.shock*2);
 function tossed(i,x,y,fn){
  const u=(1.65-f.shock)*(4.7+i*.37);
  c.save();c.translate(x+Math.sin(u*1.4)*intensity*68,y-Math.abs(Math.sin(u))*intensity*(i>=5?82:36));
  c.rotate(Math.sin(u*1.75)*intensity*(i>=5?2.8:.94));fn();c.restore()
 }
 for(let [i,x] of [[0,203],[1,333],[3,926],[4,1068]])tossed(i,x,634,()=>traveller(c,i,0,46,.49*people[i].scale));
 for(let k=0;k<4;k++)tossed(5+k,[112,420,837,1168][k],663,()=>{
  if(k%2){round(c,-10,-14,20,25,3,'#fff3d4','#293540',2);round(c,-13,-15,26,6,2,'#954638');txt(c,'茶',0,6,12,'#853b24',800,'center')}
  else{round(c,-10,-23,20,10,4,null,C.ink,3);round(c,-22,-16,44,30,4,k?'#b74636':'#50837d');line(c,[[-11,-14],[-11,12]],'#f7c66e',4)}
 });
 const x=640+f.pos*456;
 tossed(2,x,634,()=>traveller(c,2,0,49,.55,Math.abs(control-f.pos)>.025?t*15+.001:0,false,false,Math.sign(control-f.pos)||1));
 poly(c,[[x-9,555],[x+9,555],[x,569]],'#ffb533','#412823',2);
 txt(c,'ZÁĎ',51,578,15,'#173547',900);txt(c,'PŘÍĎ',1226,578,15,'#173547',900,'right');c.restore()
}
function drawFlight(dt){
 const f=flight;if(!f)return;while(dt>0){const tick=Math.min(dt,1/90);fly(tick);dt-=tick}
 c.save();c.beginPath();c.rect(0,0,W,540);c.clip();
 const blend=clamp((f.time-21.7)/1.3,0,1);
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
  f.hazards.forEach(obstacle);
 }
 const px=315+(1-(1-f.roll)**2)*315;
 c.save();c.translate(px,f.y+Math.sin(t*35)*f.shock*3);c.rotate(f.v*.00117+Math.sin(t*19)*f.shock*.05);
 if(f.approach)for(let x of [-27,81]){line(c,[[x,11],[x,25]],'#142a3a',4);ellipse(c,x,25,7,6,'#132437','#ffe3b4',1)}
 if(art.jet.naturalWidth)c.drawImage(art.jet,-137,-58,274,91);c.restore();
 if(f.done&&f.roll<.55){for(let i=0;i<10;i++)ellipse(c,px-30-i*12-f.roll*45,464-i*1.5,5+i*1.8,5+i,'rgba(250,241,207,'+(.55-f.roll)+')')}
 if(f.approach&&!f.done){
  const height=Math.max(0,(ground-f.y)/20),rate=Math.max(0,f.v/20);
  round(c,830,78,420,90,8,'#102637ee','#efca8e',2);
  txt(c,'Nad dráhou  '+height.toFixed(1)+' m',850,112,23,'#fff1ca');
  txt(c,'Klesání  '+rate.toFixed(1)+' m/s   '+(rate>3?'ZPOMAL':'✓'),850,148,23,rate>3?'#ffa472':'#a9efba');
  if(height<3.1&&rate>3)txt(c,'PUSŤ ŠIPKU!',px,ground-86,27,'#fff1ca',950,'center')
 }
 round(c,22,18,1236,47,7,'#102737ef','#ecc18b',2);
 txt(c,f.done?'NARITA  ·  Měkké přistání  '+(f.speed/20).toFixed(1)+' m/s':f.approach?'NARITA  ·  Přistaň do '+Math.ceil(39-f.time)+' s  ·  Limit 3 m/s':'BOUŘE  ·  Narita za '+Math.ceil(23-f.time)+' s',44,50,23,'#ffe7b0',850);
 txt(c,'Zásahy  '+f.hits+' / 3',1216,50,22,'#fff0d1',800,'right');
 if(f.shock>.4){round(c,411,72,458,41,5,'#922f21');txt(c,['','Honza: „Kdo objednal létající čaj?“','Eva: „Tomáši, já už vystupuju!“','Hugo: „Ještě jednou!“'][f.hits],640,100,20,'#fff5cf',800,'center')}
 c.restore();cabin(f);
}
