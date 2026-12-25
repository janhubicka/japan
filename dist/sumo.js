'use strict';
const sumoKeys={a:'left',arrowleft:'left',d:'right',arrowright:'right',w:'up',arrowup:'up',s:'down',arrowdown:'down',l:'guard',j:'drive'};
const sumoHeld=new Set();let sumoTarget=null,sumoTouch=new Map();
function sumoClear(){sumoHeld.clear();sumoTouch.clear();sumoTarget=null}
function sumoState(){return S.sumo}
function stopSumo(){
 sumoClear();document.body.classList.remove('sumo');
 const root=document.querySelector('#sumoControls');if(root){root.classList.add('hidden');root.replaceChildren()}
}
function beginSumo(stage){
 if(!S.sumo)S.sumo=newSumo(Date.now());
 const s=S.sumo;s.resultShown=false;S.away=[];active=0;sumoClear();$('#hotspots').innerHTML='';hot=[];
 document.body.classList.add('journey','sumo');$('#speech').classList.add('hidden');$('#heat').classList.add('hidden');
 if(stage===8){s.mode='museum';s.phase='ready';s.time=0;s.note=''}
 if(stage===9)sumoStartBroth(s);
 if(stage===10)sumoStartFood(s)
 if(stage===11)sumoStartFight(s,Math.min(s.bouts,2),typeof partyMode!=='undefined'&&partyMode)
 if(stage===12){s.mode='victory';s.phase='done';s.time=0}
 update();sumoControls();setHot();
 if(stage===8)openModal('Druhý den · 両国 Rjógoku','Dnes nás čeká Edo-Tokyo Museum ve čtvrti sumó. Honza chtěl na ranní trénink…','Eva: „Honzo, trénink už skončil.“<br>Honza: „Nevadí. Půjdu se připravit do restaurace. Pak přijde na řadu můj vlastní trénink!“',[{label:'Vyrazit do Rjógoku',primary:true,action:()=>{closeModal();s.phase='play';s.time=0;sumoControls()}}],'',false);
 if(stage===9)openModal('Chanko-nabe · ちゃんこ鍋','Pět mistrů kuchařů vaří vývar na sumó. Až zakřičí „DÓZO!“, misky vyletí do davu.',(typeof partyMode!=='undefined'&&partyMode?'P1 A/D pohyb, Q sprint. P2 U pomáhá sprintovat. Misky chytají i ostatní sumisté.':'Chytej misky pohybem <b>← → / A D</b> (nebo kliknutím na zem). Mezerník = krátký sprint. Misky chytají i ostatní sumisté. Nasbírej co nejvíc herní sumó síly!'),[{label:'Na vývar!',primary:true,action:()=>{closeModal();s.phase='play';sumoControls()}}],'',false);
 if(stage===10)openModal('Bitva o tácky','Honza a soupeř sedí proti sobě. Pod pokličkami čekají překvapení.','Jakmile se tácek odkryje, stiskni <b>'+(typeof partyMode!=='undefined'&&partyMode?'Q (P1) nebo U (P2)':'mezerník')+'</b> dříve než soupeř. Bonbón a mochi přidají herní sílu, brokolice Honzu komicky zmenší. Pozor na wasabi a falešný start!',[{label:'Připravit příbory',primary:true,action:()=>{closeModal();s.phase='play';sumoControls()}}],'',false);
 if(stage===11)sumoFightBrief(s);
}
function sumoFightBrief(s){
 if(s.versus){openModal('Dóhjó · PARTY P1 × P2','Kolo '+(s.opponent+1)+'/3 · Honza proti '+s.op.name+'. Výsledek série rozhodne o šampionovi.','P1 WASD, Q tlak, E mawashi/hod, F podmet, R zapřít, C boty. P2 IJKL (nebo šipky), U tlak, O mawashi/hod, P podmet, H zapřít. Na gamepadech: páčka krok, X tlak, Y mawashi/hod, B podmet, LB zapřít. Počkejte na HAKKEYOI! Vychylte soupeřovo těžiště a vykročte do strany, pak teprve házejte.',[{label:'Na dóhjó!',primary:true,action:()=>{closeModal();s.phase='play';sumoControls()}}],'',false);return}
 openModal('Dóhjó · '+s.op.name,'Zápas '+(s.opponent+1)+'/3. '+(s.fear>.45?'Soupeř se třese před obřím Honzou!':s.power<25?'Hubený Honza má rychlost jako český sumista Takanoyama. Vyhraj technikou!':'Síla i obratnost rozhodují. Vytlač nebo poval soupeře.'),
 'Počkej na <b>HAKKEYOI!</b> · <b>W A S D / šipky</b> krok všemi směry. Drž <b>J</b> pro souvislé tlačení, ne údery! <b>L</b> = zapřít se, při cizím úchopu přidej krok stranou. <b>K</b> uchop mawashi v otevřeném postoji; nejprve táhni zpět a pak krokem do strany vychyl soupeře. Až se rozsvítí HOD, stiskni K znovu. <b>U</b> podmet v oslabené rovnováze. <b>I</b> obuj kovové boty. Šetři výdrž!',
 [{label:'Připravit se k zápasu',primary:true,action:()=>{closeModal();s.phase='play';sumoControls()}}],'',false)
}
function sumoTask(){
 const s=sumoState();
 return ({8:['Druhý den v Rjógoku','Navštivte Edo-Tokyo Museum. Honza má nový plán.'],9:['Chytej chanko-nabe!',typeof partyMode!=='undefined'&&partyMode?'P1 A/D, Q sprint · P2 U sprint.':'Pohyb A D / šipky, mezerník sprint. Sleduj křik a dráhu misky.'],10:['Poraz soupeře u stolu',typeof partyMode!=='undefined'&&partyMode?'Q (P1) nebo U (P2) po odkrytí tácku.':'Mezerník po odkrytí tácku. Nenech se oklamat zeleninou!'],11:['Sumó turnaj · '+(s?.opponent+1||1)+'/3',s?.versus?'P1 WASD · Q E F R C | P2 IJKL · U O P H':'WASD krok · drž J tlak · L zapři se · K mawashi/hod · U podmet.'],12:[s?.versus?(s.partyWins[0]>s.partyWins[1]?'P1 Honza, šampion!':'P2, šampion!'):'Honza, šampion Rjógoku!','Výprava slaví nečekané vítězství.']})[S.stage]||['Rjógoku','Sumó']
}
function sumoInventory(){const s=sumoState();return !s?[]:['💪 Sumó síla '+s.power,'🍜 '+s.broths+' misek','🏆 '+s.bouts+'/3']}
function sumoMoment(kind){
 const s=sumoState();if(!s||s.phase!=='play'||$('#scenes').open||!$('#modal').classList.contains('hidden'))return;
 if(kind==='dash')sumoBrothDash(s);else if(kind==='eat')sumoEat(s);else if(kind==='palm')sumoAttack(s,'palm');else if(kind==='grapple')sumoAttack(s,'grapple');else if(kind==='sweep')sumoAttack(s,'sweep');else if(kind==='boots')sumoBoot(s)
}
function sumoControls(){
 const s=sumoState(),root=$('#sumoControls');if(!s||S.stage<8){stopSumo();return}
 root.replaceChildren();root.classList.remove('hidden');
 const info=document.createElement('span');info.className='sumo-hint';info.textContent=({museum:'両国 · Edo-Tokyo Museum',broth:'CHANKO-NABE · chytej misky',food:'TÁCKY · rychlá reakce',fight:'DÓHJÓ · boj o kruh',victory:'勝利 · Rjógoku'})[s.mode];root.append(info);
 function b(label,action,key=null){
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.dataset.sumo=key||'';root.append(btn);
  if(key){btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);sumoTouch.set(e.pointerId,key);sumoTarget=null};btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>sumoTouch.delete(e.pointerId);
   btn.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();sumoHeld.add(key)}};btn.onkeyup=e=>{if([' ','Enter'].includes(e.key))sumoHeld.delete(key)}
  }else btn.onclick=action;return btn
 }
 if(s.mode==='museum')b('Do restaurace Chanko',()=>travel(9));
 else if(s.mode==='broth'){b('◀ A / ←',null,'left');b(typeof partyMode!=='undefined'&&partyMode?'Q / U · Sprint':'Mezerník · Sprint',()=>sumoMoment('dash'));b('D / → ▶',null,'right')}
 else if(s.mode==='food')b(typeof partyMode!=='undefined'&&partyMode?'Q / U · SNÍST!':'MEZERNÍK · SNÍST!',()=>sumoMoment('eat')).classList.add('sumo-eat');
 else if(s.mode==='fight'){if(s.versus)info.textContent='P1 WASD/Q E F R C · P2 IJKL/U O P H';b('◀ A',null,'left');b('D ▶',null,'right');b('▲ W',null,'up');b('▼ S',null,'down');b(s.versus?'Q · TLAK':'J · TLAK',null,'drive').id='sumo-drive';b(s.versus?'E · Mawashi':'K · Mawashi',()=>sumoMoment('grapple')).id='sumo-grip';b(s.versus?'F · Podmet':'U · Podmet',()=>sumoMoment('sweep')).id='sumo-sweep';b(s.versus?'R · Zapřít':'L · Zapřít',null,'guard');b(s.versus?'C · Boty':'I · Boty',()=>sumoMoment('boots')).id='sumo-boots'}
 if(s.mode==='fight'&&s.versus&&typeof partyTouchButton==='function'){const group=document.createElement('div');group.className='party-p2-controls';root.append(group);
  for(const [label,key] of [['J ◀','left'],['L ▶','right'],['I ▲','up'],['K ▼','down'],['U · Tlak','x'],['H · Kryt','lb']])partyTouchButton(group,label,key);
  partyTouchButton(group,'O · Mawashi','y',()=>sumoAttack(s,'grapple',false));partyTouchButton(group,'P · Podmet','b',()=>sumoAttack(s,'sweep',false));
 }
 if(s.mode==='victory')b('Znovu do Rjógoku',()=>{S.sumo=newSumo(Date.now());travel(8)});
}
function sumoKey(e){
 if(S.stage<8||!S.sumo)return false;
 const s=S.sumo,k=e.key.toLowerCase();
 if($('#scenes').open||!$('#modal').classList.contains('hidden'))return false;
 if(sumoKeys[k]&&(s.mode==='fight'||['left','right'].includes(sumoKeys[k]))){e.preventDefault();sumoHeld.add(sumoKeys[k]);sumoTarget=null;return true}
 const act=s.mode==='broth'&&k===' '?'dash':s.mode==='food'&&k===' '?'eat':s.mode==='fight'?({k:'grapple',u:'sweep',i:'boots'})[k]:null;
 if(act){e.preventDefault();if(!e.repeat)sumoMoment(act);return true}
 return true
}
function setupSumo(){
 window.addEventListener('keyup',e=>{if(S.stage>=8&&sumoKeys[e.key.toLowerCase()])sumoHeld.delete(sumoKeys[e.key.toLowerCase()])});
 window.addEventListener('blur',sumoClear);document.addEventListener('visibilitychange',()=>{if(document.hidden)sumoClear()});
 canvas.addEventListener('pointerdown',e=>{
  if(S.stage!==9||!S.sumo||S.sumo.phase!=='play'||!$('#modal').classList.contains('hidden'))return;
  const r=canvas.getBoundingClientRect();sumoTarget=(e.clientX-r.left)/r.width*W;sumoHeld.clear()
 })
}
function sumoResult(s){
 if(s.resultShown)return;s.resultShown=true;sumoClear();
 if(s.mode==='broth'){
  jingle();openModal('Vývar je dobyt!','Honza chytil '+s.broths+' misek, ostatní sumisté '+s.lostBowls+'.','Tomáš: „Myslel jsem, že budeme v muzeu. Tohle je letecký provoz polévky.“',[{label:'Na souboj u stolu',primary:true,action:()=>travel(10)},{label:'Ještě jeden pokus',action:()=>travel(9)}],'',false)
 }else if(s.mode==='food'){
  jingle();openModal('Bitva o tácky skončila!', 'Honza byl u jídla první '+s.foodScore+'× z '+s.deck.length+'.','Ema: „Tati, brokolice je tajná zmenšovací magie!“<br>Herní sumó síla: <b>'+s.power+'</b>.',[{label:'Do sumó arény',primary:true,action:()=>travel(11)},{label:'Zopakovat tácky',action:()=>travel(10)}],'',false)
 }else if(s.mode==='fight'){
  if(s.versus){const name=s.winner==='player'?'P1 Honza':'P2 '+s.op.name;jingle();openModal(name+' vítězí!',s.finishTechnique||'Rozhodnutí rozhodčího','Skóre série: <b>'+s.partyWins[0]+' : '+s.partyWins[1]+'</b>.',[{label:s.bouts>=3?'Oslavit šampiona':'Další kolo',primary:true,action:()=>travel(s.bouts>=3?12:11)}],'',false);return}
  if(s.winner==='player'){jingle();openModal('勝ち！ Vítězství!',s.op.name+(s.fall?' padl na dohjó. '+s.finishTechnique:s.finishTechnique?' · '+s.finishTechnique:' opustil kruh.')+' Výprava jásá!','Eva: „Tohle nebylo v plánu výletu!“<br>Hugo: „A boty fungovaly?“',[{label:s.bouts>=3?'Oslavit titul':'Další zápasník',primary:true,action:()=>travel(s.bouts>=3?12:11)}],'',false)}
  else{danger();openModal('負け！ Porážka!',s.op.name+' vyhrál'+(s.finishTechnique?' ('+s.finishTechnique+')':'')+'. Honza dostává další pokus.','Tomáš: „Vývar je dobrý, ale nesmíš zapomenout na kryt!“',[{label:'Odveta',primary:true,action:()=>travel(11)},{label:'Trénovat znovu u tácků',action:()=>{s.bouts=0;travel(10)}}],'',false)}
 }
}
function sumoDrawBackground(kind){
 const atlas=art.sumoArt,idx={museum:0,broth:1,food:1,fight:2,victory:2}[kind]||0;
 if(atlas?.naturalWidth){
  const h=atlas.naturalHeight/3;c.drawImage(atlas,0,idx*h,atlas.naturalWidth,h,0,0,W,H);
  c.fillStyle=kind==='museum'?'#f0d7a312':'#4c2b1720';c.fillRect(0,0,W,H);return
 }
 c.fillStyle=grd(c,0,0,0,H,[[0,'#e3c28d'],[1,'#b78356']]);c.fillRect(0,0,W,H);
 if(kind==='museum'){
  c.fillStyle='#bad8d5';c.fillRect(0,0,W,340);poly(c,[[85,99],[1170,99],[1105,235],[139,235]],'#dedbd0','#586f73',6);
  for(let i=0;i<5;i++){poly(c,[[180+i*207,235],[246+i*207,235],[245+i*207,486],[163+i*207,486]],'#d3c8b3','#69817e',4)}
  for(let i=0;i<9;i++)round(c,35+i*150,482,80,155,4,'#819d89','#537573',3);
  c.fillStyle='#e2d1b3';c.fillRect(0,519,W,201);
 }else{
  c.fillStyle='#ad774a';c.fillRect(0,90,W,340);
  for(let i=0;i<6;i++)round(c,i*250-12,44,28,400,0,'#624733','#483c36',3);
  for(let i=0;i<5;i++){round(c,35+i*250,105,144,107,3,'#e9d8b2','#72513d',4);for(let j=1;j<4;j++)line(c,[[35+i*250+j*36,105],[35+i*250+j*36,211]],'#886343',2)}
  c.fillStyle='#b29565';c.fillRect(0,435,W,285);for(let i=0;i<9;i++)line(c,[[i*160,435],[i*160-80,720]],'#7d6a53',1.8);
 }
}
function sumoBanner(title,sub,right){
 round(c,22,18,1236,77,8,'#143141ec','#e5c28a',2);
 txt(c,title,42,49,26,'#ffe8b5',900);txt(c,sub,42,76,15,'#c9e6d9',750);
 if(right)txt(c,right,1237,64,28,'#ffde90',900,'right');
}
function sumoMeter(x,y,w,value,max,label,col){
 round(c,x,y,w,42,7,'#183645f0','#d3ac75',2);
 txt(c,label,x+12,y+17,13,'#fff0d0',800);txt(c,Math.round(value),x+w-13,y+18,15,'#ffdf94',900,'right');
 round(c,x+12,y+24,w-24,9,4,'#0e252e',null);if(value>0)round(c,x+12,y+24,(w-24)*Math.min(1,value/max),9,4,col,null);
}
function sumoBubble(x,y,msg,w=260){
 round(c,x-w/2,y-36,w,42,10,'#fff2d6','#233d47',2.5);
 poly(c,[[x-9,y+6],[x+10,y+6],[x,y+18]],'#fff2d6','#233d47',1.5);
 txt(c,msg,x,y-9,msg.length>27?15:19,'#233c44',850,'center')
}
function sumoBowl(x,y,scale=1,rotation=0){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
 ellipse(c,0,3,33,12,'#eebb7d','#513b30',2);poly(c,[[-34,-3],[-25,15],[-13,21],[14,21],[28,14],[34,-3]],'#a94838','#563b32',2.5);
 ellipse(c,0,-3,34,11,'#e7b770','#573b31',2);for(let i=0;i<6;i++)ellipse(c,Math.cos(i*2.7)*21,Math.sin(i*2.1)*5-3,6,3,i%2?'#9bb76b':'#f4ddb0','#ac7d47',.8);
 for(let i=0;i<3;i++){c.globalAlpha=.52;line(c,[[i*11-10,-13],[i*11-15+Math.sin(t*7+i)*5,-23],[i*11-10,-32]],'#fff7db',2.5)}c.restore()
}
function sumoChef(x,y,chef,s){
 const bowl=s.bowls?.find(b=>b.chef===chef&&!b.caught&&b.age<.25);
 const lift=bowl?Math.sin(sumoClamp((bowl.age+.75)/.8,0,1)*Math.PI)*38:Math.sin(t*3+chef)*4;
 c.save();c.translate(x,y);ellipse(c,0,4,50,12,'#5339234d');
 round(c,-40,-120,80,110,15,'#f8e6bf','#4c4a3e',3);round(c,-30,-66,60,55,6,'#465f64','#3b4850',2);
 ellipse(c,0,-143,32,31,'#ebc39b','#4c3933',3);round(c,-34,-174,68,16,6,'#fbedd5','#6b5c48',2);
 line(c,[[-27,-153],[25,-153]],'#b14234',7);ellipse(c,-12,-141,4,5,'#2d3636');ellipse(c,12,-141,4,5,'#2d3636');
 ellipse(c,0,-128,bowl?9:5,bowl?12:4,'#934b3e','#5e3d35',2);
 line(c,[[-37,-99],[-57,-72-lift],[-35,-54-lift]],'#f5dcaf',20);line(c,[[37,-99],[58,-73-lift],[31,-52-lift]],'#f5dcaf',20);
 ellipse(c,-35,-54-lift,10,10,'#e8b58c','#473a32',2);ellipse(c,31,-52-lift,10,10,'#e8b58c','#473a32',2);
 if(bowl&&bowl.age<0)sumoBowl(0,-65-lift,.85);c.restore();
 if(bowl&&bowl.age<0)sumoBubble(x,y-190,'DÓZO! どうぞ！',150)
}
function sumoWrestler(g,x,y,scale,opt={}){
 const {honza=false,color='#7d4a3d',face=1,stride=0,guard=false,attack=false,move='',hit=false,boots=false,big=1,bow=0,fright=false,gripping=false,fall=0,fallDir=1}=opt;
 const skin=honza?'#edbd93':'#dcb086',edge='#392d2b',hair=honza?'#654536':'#242a27';
 const mass=sumoClamp((big-.43)/1.64,0,1),w=75*big,chest=32+mass*90,hip=26+mass*79,legWidth=15+mass*39,armWidth=15+mass*28;
 const leg=Math.sin(stride)*12,shock=fright?Math.sin(t*37)*3:0;
 g.save();g.translate(x+shock,y);ellipse(g,0,6,(hip+28)*scale,13*scale,'#2a211e45');g.scale(scale*face,scale);
 g.rotate(fall?face*fallDir*Math.min(1,fall/.72)*1.44:hit?-.12:fright?-.09:attack?.10:bow);
 for(const side of [-1,1]){
  const xx=side*hip*.61,step=move==='sweep'&&side===1?(attack?80:32):0;
  const foot=xx+side*(12+mass*13)+leg*side+step,knee=xx+side*12+step*.48;
  line(g,[[xx,-55],[knee,-30],[foot,-7]],edge,legWidth+6);line(g,[[xx,-55],[knee,-30],[foot,-7]],skin,legWidth);
  const fw=25+mass*24;round(g,foot-fw/2,-13,fw,18,8,boots?'#aabfc7':skin,edge,2.7);
  if(boots){round(g,foot-fw/2,-12,fw,7,3,'#e4f0e7','#385462',1);for(let j=0;j<3;j++)ellipse(g,foot-9+j*9,-8,2,2,'#345565')}
 }
 // Narrow tapered athlete at low power; an increasingly round, substantial
 // waist, thighs and arms as arcade power grows. Height does not change.
 g.beginPath();g.moveTo(-chest*.75,-145);g.bezierCurveTo(-chest,-137,-w*1.04,-108,-w,-87);
 g.bezierCurveTo(-w*.98,-68,-hip,-57,-hip*.88,-53);g.quadraticCurveTo(0,-46,hip*.88,-53);
 g.bezierCurveTo(hip,-57,w*.98,-68,w,-87);g.bezierCurveTo(w*1.04,-108,chest,-137,chest*.75,-145);
 g.quadraticCurveTo(0,-160,-chest*.75,-145);g.closePath();g.fillStyle=skin;g.fill();g.strokeStyle=edge;g.lineWidth=3.5;g.stroke();
 ellipse(g,0,-94,w*.72,25+mass*22,'#efc59b',null);
 if(mass<.30){line(g,[[-chest*.63,-124],[-8,-119],[0,-116],[8,-119],[chest*.63,-124]],'#bc916f',2);line(g,[[0,-114],[0,-98]],'#bc916f',1.8)}
 else {g.beginPath();g.ellipse(0,-103,w*.71,39+mass*7,0,.16,Math.PI-.16);g.strokeStyle='#c49472';g.lineWidth=2;g.stroke()}
 ellipse(g,0,-89,2.6+mass*2.7,2.5,'#a87355');
 round(g,-hip,-66,hip*2,24,6,color,edge,3);poly(g,[[-13-mass*7,-66],[13+mass*7,-66],[10+mass*4,-36],[-10-mass*4,-36]],color,edge,2);
 for(let i=-2;i<=2;i++)line(g,[[i*(5+mass*3),-48],[i*(6+mass*4),-35]],'#d8b077',1.5);
 ellipse(g,0,-164,29+mass*9,37,skin,edge,3.5);
 if(honza){
  poly(g,[[-30,-171],[-31,-188],[-19,-202],[6,-205],[24,-195],[30,-170],[22,-179],[12,-192],[-8,-184],[-23,-183]],hair,edge,2.5);
  poly(g,[[-27,-153],[-17,-148],[-9,-135],[0,-141],[11,-135],[22,-150],[27,-153],[25,-139],[11,-125],[-13,-125],[-26,-139]],hair,edge,2);
  round(g,-26,-174,22,18,4,null,edge,2.5);round(g,4,-174,22,18,4,null,edge,2.5);line(g,[[-4,-166],[4,-166]],edge,2.5);
 }else{ellipse(g,0,-196,15,12,hair,edge,2);poly(g,[[-30,-166],[-30,-184],[-22,-195],[15,-199],[30,-183],[30,-167],[24,-176],[-25,-176]],hair,edge,2)}
 for(const side of [-1,1]){
  if(fright){ellipse(g,side*12,-166,8,10,'#fff6dd',edge,1.3);ellipse(g,side*12-2,-164,3,4,edge);line(g,[[side*5,-181],[side*21,-175]],hair,3)}
  else{ellipse(g,side*12,-166,3.3,4.4,edge);line(g,[[side*5,-174],[side*21,-177]],hair,3)}
 }
 ellipse(g,0,-147,fright?8:attack?8:5,fright?13:attack?9:3,'#8e483e');ellipse(g,-24,-153,6,4,'#d99782');ellipse(g,24,-153,6,4,'#d99782');
 if(fright)for(let i=0;i<3;i++){const sy=-185+((t*42+i*19)%53);ellipse(g,43+i*7,sy,4.4,8,'#b4e8eb','#447e96',1)}
 const reach=attack?54:guard?18:0;
 for(const side of [-1,1]){
  const belt=gripping||move==='grapple'||move==='throw',forward=side===1;
  const shoulder=[side*chest*.76,-136],elbow=[side*(chest+9)+(forward?reach*.38:0),-105-(guard?22:0)],hand=[side*(Math.max(chest,w*.72)+8)+(forward?reach:0),-90-(guard?36:0)];
  if(belt&&forward){elbow[0]=chest+15;elbow[1]=-93;hand[0]=Math.max(chest,w*.72)+45;hand[1]=-61}
  line(g,[shoulder,elbow,hand],edge,armWidth+6);line(g,[shoulder,elbow,hand],skin,armWidth);
  ellipse(g,hand[0],hand[1],8+mass*9,10+mass*8,skin,edge,2.3)
 }
 if(guard){g.globalAlpha=.70;g.strokeStyle='#eaf3c5';g.lineWidth=5;g.beginPath();g.arc(w*.55,-110,53+mass*35,-1.15,1.15);g.stroke()}
 g.restore()
}
function sumoPowerSize(s){
 const q=s.bodyFX>0?1-s.bodyFX/.52:0;
 return sumoBodyWidth(s.bodyPower??s.power)*(1+(s.bodySign||0)*.065*Math.sin(Math.PI*q))
}
function sumoBodyBurst(s,x,y,scale){
 if(!s.bodyFX)return;const q=1-s.bodyFX/.52,col=s.bodySign>0?'#ffe196':'#b7e5a0',r=(55+sumoPowerSize(s)*56)*scale;
 c.save();c.globalAlpha=(1-q)*.95;for(let i=0;i<10;i++){const a=i*Math.PI/5+q*.5,rx=r*(.72+q*.45),ry=75*scale*(.7+q*.5);line(c,[[x+Math.cos(a)*rx,y+Math.sin(a)*ry],[x+Math.cos(a)*(rx+19),y+Math.sin(a)*(ry+19)]],col,4)}
 c.restore()
}
function sumoDrawMuseum(s){
 sumoDrawBackground('museum');sumoBanner('第2日 · RÁNO V RJÓGOKU','Edo-Tokyo Museum   •   čtvrť sumó');
 const progress=Math.min(1,s.time*.20);
 for(let i=0;i<5;i++){const p=people[i],x=60+i*121+progress*425; p.flip=1;drawPerson(c,p,x,604,p.scale*1.08,s.phase==='play'&&progress<1?s.time*12+i:0,false)}
 const msg=s.time<2.8?'Honza: „Stihneme trénink sumó?“':s.time<5?'Eva: „Trénink už skončil!“':'Hugo: „Tak si uděláme vlastní!“';sumoBubble(640,495,msg,410);
 round(c,413,637,454,47,7,'#233d48e8','#e7c889',2);txt(c,'江戸東京博物館 · EDO-TOKYO MUSEUM',640,667,17,'#ffeac4',900,'center');
}
function sumoDrawBroth(s){
 sumoDrawBackground('broth');sumoBanner('ちゃんこ鍋 · LETECKÁ POLÉVKA','Chytej misky dřív než ostatní sumisté',Math.ceil(s.clock)+' s');
 const bg=art.sumoArt;
 for(let i=0;i<5;i++)sumoChef(395+i*126,431,i,s);
 if(bg?.naturalWidth){
  const h=bg.naturalHeight/3,sy=h+h*402/H;
  c.drawImage(bg,0,sy,bg.naturalWidth,h*(H-402)/H,0,402,W,H-402)
 }else{round(c,300,400,680,68,5,'#8f5d40','#533c2d',3);
  for(let i=0;i<5;i++){const x=395+i*126;ellipse(c,x,402,56,15,'#3b4543','#b7a08a',3);ellipse(c,x,400,49,10,'#c8965c','#463f36',2)}
 }
 // Aim shadows make the incoming bowls readable on the busy restaurant floor.
 for(const b of s.bowls){
  if(b.caught){if(b.result==='player'){txt(c,'+2!',b.to,552-b.resultAge*100,26,'#ffe273',950,'center')}continue}
  const age=Math.max(0,b.age),q=sumoClamp(age/b.flight,0,1),x=b.from+(b.to-b.from)*q,y=340+(530-340)*q-Math.sin(q*Math.PI)*200;
  if(b.age>=-.22){ellipse(c,b.to,601,30,9,'#fedb6c60','#ffe2a5',2);if(b.age>=0)sumoBowl(x,y,1.05,Math.sin(q*7)*.22)}
 }
 s.rivals.forEach((r,i)=>sumoWrestler(c,r.x,617,.78,{color:['#8c4741','#37766a','#71617f','#a17346'][i],face:i<2?1:-1,stride:t*5,big:.98}));
 sumoWrestler(c,s.x,638,1.04,{honza:true,face:s.face,big:sumoPowerSize(s),stride:s.v/60+t*7, attack:s.dash>0,color:'#4b6d8d'});
 sumoBodyBurst(s,s.x,518,1.04);
 sumoMeter(20,103,236,s.power,65,'SUMÓ SÍLA','#e8bd66');
 sumoMeter(261,103,170,s.broths,28,'CHYCENÉ MISKY','#9ec68c');
 sumoMeter(436,103,170,s.lostBowls,28,'SOUPEŘI','#d76f5a');
 if(s.noteTime>0)sumoBubble(930,678,s.note,580)
}
function sumoDrawFoodItem(id,x,y,sc){
 c.save();c.translate(x,y);c.scale(sc,sc);
 if(id==='candy'){poly(c,[[-55,-3],[-24,-22],[-13,0],[-24,22]],'#ed859a','#772d4d',3);poly(c,[[55,-3],[24,-22],[13,0],[24,22]],'#ed859a','#772d4d',3);ellipse(c,0,0,30,26,'#e5517e','#77364e',4);ellipse(c,-9,-9,10,6,'#ffbad2')}
 if(id==='mochi'){ellipse(c,0,0,39,26,'#f6e1ba','#a27a55',3);ellipse(c,-8,-11,15,7,'#fff5d6')}
 if(id==='broccoli'){poly(c,[[-11,14],[-4,-18],[11,-18],[13,14],[24,34],[-14,34]],'#85ad62','#416845',3);for(let i=0;i<7;i++)ellipse(c,Math.cos(i*1.29)*22,-13+Math.sin(i*1.29)*14,19,17,'#58924f','#3d5f3d',2)}
 if(id==='wasabi'){poly(c,[[-32,17],[-17,-12],[4,-24],[20,-10],[34,17]],'#a1be5c','#647a45',3)}
 c.restore()
}
function sumoDrawFood(s){
 sumoDrawBackground('food');sumoBanner('お食事 · BITVA O TÁCKY',typeof partyMode!=='undefined'&&partyMode?'Čekej na odkrytí — Q / U!':'Čekej na odkrytí — MEZERNÍK!',Math.min(s.deck.length,s.index+1)+' / '+s.deck.length);
 const activeDish=s.deck[Math.min(s.index,s.deck.length-1)],resolved=s.dishPhase==='result',open=s.dishPhase==='open';
 // Characters occupy opposite ends of the long table, both lunge on a grab.
 const lunge=resolved?Math.sin(Math.min(1,s.dishAge/.68)*Math.PI)*53:0;
 sumoWrestler(c,260+(s.eatenBy==='player'?lunge:0),524,1.40,{honza:true,big:sumoPowerSize(s),face:1,attack:resolved&&s.eatenBy==='player',color:'#4c6f8e'});
 sumoWrestler(c,1020-(s.eatenBy==='rival'?lunge:0),524,1.36,{face:-1,big:1.04,attack:resolved&&s.eatenBy==='rival',color:'#975247'});
 poly(c,[[216,463],[1065,463],[1190,640],[90,640]],'#985f40','#50382d',5);
 poly(c,[[90,640],[1190,640],[1173,683],[108,683]],'#6b452f','#50382d',4);
 for(let i=0;i<5;i++){const x=320+i*160,y=545;ellipse(c,x,y,66,34,'#e9d9b8','#655748',4);ellipse(c,x,y,49,24,'#c9aca0','#8c7260',2);
  if(i===s.slot&&(open||resolved)){if(!resolved){sumoDrawFoodItem(activeDish,x,y-6,1.1);const h=60+Math.min(1,s.dishAge/.14)*32;ellipse(c,x,y-h,62,20,'#7c8f93','#374e54',3);ellipse(c,x,y-h-23,13,7,'#586e76','#324e55',2)}else txt(c,s.eatenBy==='player'?'HONZA!':'SOUPEŘ!',x,y+9,20,'#744837',900,'center')}
  else{ellipse(c,x,y-10,63,34,'#7c8f93','#374e54',3);ellipse(c,x-18,y-25,24,7,'#d4e4dc');ellipse(c,x,y-40,13,7,'#586e76','#324e55',2)}
 }
 if(resolved&&s.dishAge<.32){
  const q=sumoClamp(s.dishAge/.32,0,1),from=320+s.slot*160,target=s.eatenBy==='player'?260+lunge:1020-lunge;
  sumoDrawFoodItem(activeDish,from+(target-from)*q,539-220*q-Math.sin(q*Math.PI)*110,1.12*(1-q*.85));
 }
 sumoBodyBurst(s,260+lunge,369,1.40);
 const msg=resolved?(s.note||''):open?'TEĎ! '+(SUMO_FOODS.find(f=>f.id===activeDish)?.name||''):s.lock?'PŘÍLIŠ BRZY!':'ČEKEJ…';
 const col=open?'#236d58':resolved?'#994b35':'#243f49';round(c,388,188,504,64,8,col,'#e3c490',3);txt(c,msg,640,229,msg.length>25?20:29,'#fff2cd',900,'center');
 if(open){round(c,440,267,400,14,7,'#173543',null);round(c,440,267,400*Math.max(.01,1-s.dishAge/s.reaction),14,7,'#ffcf6a',null)}
 sumoMeter(20,103,236,s.power,85,'HONZA · SUMÓ SÍLA','#e8c46d');sumoMeter(1020,103,240,s.enemyFood,s.deck.length,'SOUPEŘ · TÁCKY','#d48166');
 if(s.noteTime>0&&resolved)sumoBubble(640,383,s.note,480)
}
// A continuous 2.5D rig: body heading is the world-space direction towards
// the opponent, not a +/- sprite flip. Ground anchors are model feet.
function sumoBoutPose(s,a,b,player){
 const big=player?sumoPowerSize(s):1.04+s.opponent*.15;
 const mass=sumoClamp((big-.43)/1.64,0,1),base=sumoVec(a,b);
 let x=a.x,z=a.z,angle=0,drop=0,reach=0,falling=false,rotation=0;
 const f=s.fall,loser=f&&(f.loser===(player?'player':'rival')),q=f?sumoClamp(f.age/1.12,0,1):0;
 if(loser){
  falling=true;
  const smooth=sumoRig.smooth((q-.14)/.75);
  if(f.kind==='throw'){
   const ang=Math.atan2(f.dz,f.dx)+(f.dir||1)*1.35*smooth,rad=Math.hypot(f.ax-f.bx,f.az-f.bz)*(1-.20*smooth);
   x=f.bx+Math.cos(ang)*rad;z=f.bz+Math.sin(ang)*rad;angle=f.dir*(.12+1.35*smooth);drop=56*smooth;rotation=smooth;
  }else{x=f.ax+f.dx*32*smooth;z=f.az+f.dz*32*smooth;angle=f.dir*1.42*smooth;drop=54*smooth;rotation=smooth}
 }else if(f){angle=-f.dir*Math.sin(q*Math.PI)*.17;reach=Math.sin(q*Math.PI)*12}
 // Face the opponent in both depth and horizontal directions. During the
 // final fall the torso turns continuously with the direction of the throw.
 let n=base;
 if(falling&&f.kind==='throw'){const v=sumoVec({x,z},b);n={x:v.x,z:v.z}}
 const face=n.x>=0?1:-1,scale=1.12+z/378*.08,ground=574+z*.25,stance=s.start>0?.98:a.stance;
 const pace=Math.min(1,Math.hypot(a.vx||0,a.vz||0)/67),stride=Math.sin(a.walk)*pace;
 const crouch=stance*24,hipH=71-crouch*.68,hipF=-(9+mass*8),lean=s.start>0?.49:a.lean;
 const shoulderF=hipF+lean*81+reach,shoulderH=hipH+68+mass*7,headF=shoulderF+14+lean*19,headH=shoulderH+34;
 const hipW=30+mass*61,bodyW=33+mass*68,legW=15+mass*25,armW=13+mass*20;
 const frame=sumoRigFrame(x,z,n,scale,angle,drop,hipH),{local:L,project:P}=frame;
 const hip=L(hipF,0,hipH),shoulder=L(shoulderF,0,shoulderH),head=L(headF,0,headH);
 const hips=[-1,1].map(side=>L(hipF,side*(10+mass*19),hipH-4));
 const worldFeet=sumoFeet(s,a,b,player);
 const feet=worldFeet.map((world,i)=>{
  const sg=i?1:-1,step=pace*(a.guard||a.drive?.45:1)*Math.max(0,Math.sin(a.walk)*sg)*5;
  let goal={x:world.x+x-a.x,z:world.z+z-a.z,h:4+step};
  if(falling&&i===1)goal.h+=Math.sin(rotation*Math.PI*.85)*33;
  return {goal,hipWorld:hips[i],side:sg,front:i===1,depth:world.z+z-a.z}
 });
 const pole={x:n.x*.95-frame.side.x*.12,z:n.z*.95-frame.side.z*.12,h:-.22};
 const solveFoot=(f,goal=f.goal)=>{
  const limb=sumoRigLimb(f.hipWorld,goal,48+mass*9,48+mass*8,{x:pole.x+frame.side.x*f.side*.23,z:pole.z+frame.side.z*f.side*.23,h:pole.h});
  f.limb=limb;f.hip=P(limb.start);f.knee=P(limb.joint);f.foot=P(limb.end);f.depth=limb.end.z;return f
 };
 feet.forEach(f=>solveFoot(f));
 const shoulders=[-1,1].map(side=>({side,point:L(shoulderF,side*(15+mass*26),shoulderH-5)})).sort((a,b)=>a.point.z-b.point.z);
 const torso={hip:P(hip),shoulder:P(shoulder),head:P(head),belt:P(L(hipF+8,0,hipH+7))};
 return {a,player,mass,big,n,face,scale,ground,x,z,angle,drop,reach,hipH,hipF,shoulderF,shoulderH,headF,headH,hipW,bodyW,legW,armW,feet,torso,hip,shoulder,head,L,P,solveFoot,shoulders,falling,
  skin:player?'#edbd93':'#dcb086',dark:player?'#b57e5f':'#a87554',edge:'#47312a',hair:player?'#654536':'#242a27',color:player?'#496e91':s.op.color}
}
function sumoBoutArm(s,pose,other,far){
 const {a,player,skin,edge,scale,mass,n}=pose,owner=player?'player':'rival';
 const grasp=s.grip?.owner===owner&&(s.fall?.age??0)<.85;
 const contact=s.clinch||s.grip||s.fall&&s.fall.age<.9;
 const joint=pose.shoulders[far?0:1],shoulder=joint.point;
 let target;
 if(s.start>0)target=pose.L(31,joint.side*12,8);
 else if(contact&&grasp&&!far){
  // Choose the side of the opponent's belt physically nearest this hand.
  const sides=[-1,1].map(side=>other.L(other.hipF+5,side*other.hipW*.47,other.hipH+6));
  target=sides.sort((u,v)=>sumoRig.len(sumoRig.sub(u,shoulder))-sumoRig.len(sumoRig.sub(v,shoulder)))[0]
 }else if(contact){
  // Reach toward the torso, not an arbitrary screen-space offset.
  const sides=[-1,1].map(side=>other.L(other.shoulderF+6,side*(12+other.mass*20),other.shoulderH-(a.guard?16:31)));
  target=sides.sort((u,v)=>sumoRig.len(sumoRig.sub(u,shoulder))-sumoRig.len(sumoRig.sub(v,shoulder)))[far?1:0]
 }else target=pose.L(pose.shoulderF+(far?24:35),joint.side*(21+mass*16),pose.shoulderH-41);
 if(pose.falling)target=pose.L(58,joint.side*25,18);
 const pole={x:-n.x*.35-pose.n.z*joint.side*.85,z:-n.z*.35+pose.n.x*joint.side*.85,h:-.85};
 const limb=sumoRigLimb(shoulder,target,47+mass*12,46+mass*12,pole),path=[limb.start,limb.joint,limb.end].map(pose.P),hand=path[2],w=(pose.armW-(far?3:0))*scale;
 line(c,path,edge,w+4);line(c,path,far?pose.dark:skin,w);
 const [hx,hy]=hand;
 if(grasp&&!far){round(c,hx-9*scale,hy-7*scale,18*scale,15*scale,5*scale,skin,edge,2);for(let j=0;j<3;j++)line(c,[[hx-5*scale+j*4*scale,hy-4*scale],[hx-4*scale+j*4*scale,hy+3*scale]],pose.dark,1.3)}
 else{ellipse(c,hx,hy,7*scale,10*scale,far?pose.dark:skin,edge,2);for(let i=0;i<3;i++)line(c,[[hx+n.x*2*scale,hy-6*scale+i*4*scale],[hx+n.x*6*scale,hy-8*scale+i*4*scale]],pose.dark,1.2)}
}
function sumoBoutDrawBody(s,pose,other){
 const {a,player,n,scale,mass,skin,dark,edge,hair,color,hipW,bodyW}=pose;
 c.save();
 const leg=(f,near)=>{
  const w=(pose.legW-(near?0:3))*scale;
  line(c,[f.hip,f.knee,f.foot],edge,w+5);line(c,[f.hip,f.knee,f.foot],near?skin:dark,w);
  const x=f.foot[0],y=f.foot[1],fw=(23+mass*18)*scale,footColor=a.boots>0?'#99b6c4':near?skin:dark;
  c.save();c.translate(x,y);
  const footYaw=Math.atan2(n.z*.25,n.x),footScale=.66+.34*Math.abs(n.x);
  c.rotate(footYaw+pose.angle);c.scale(footScale,1);
  round(c,-fw*.36,-10*scale,fw,13*scale,6*scale,footColor,edge,2);
  if(a.boots>0)round(c,-fw*.35,-3*scale,fw,5*scale,2,'#496773',null);
  else for(let j=0;j<3;j++)line(c,[[fw*.45-j*3*scale,-4*scale],[fw*.45-j*3*scale,1*scale]],dark,1);
  c.restore()
 };
 const feet=pose.feet.slice().sort((u,v)=>u.depth-v.depth);
 leg(feet[0],false);sumoBoutArm(s,pose,other,true);leg(feet[1],true);
 // The body widens continuously from profile to front/back view. Its
 // silhouette stays centered on the pelvis rather than sliding sideways.
 const hip=pose.torso.hip,shoulder=pose.torso.shoulder;
 const F=n.x,Z=n.z,side=Math.abs(Z),wide=(profile,front)=>Math.hypot(profile*F,front*Z)*scale;
 const bw=wide(bodyW*.68,bodyW*.87),hw=wide(hipW*.67,hipW*.82);
 const tilt=pose.angle,rot=(x,y)=>[Math.cos(tilt)*x-Math.sin(tilt)*y,Math.sin(tilt)*x+Math.cos(tilt)*y];
 const at=(base,x,y)=>{const [rx,ry]=rot(x,y);return [base[0]+rx,base[1]+ry]};
 const B=(base,x,y)=>at(base,x,y*scale);
 const belly=F*bw*.19,back=F*bw*.10;
 c.beginPath();c.moveTo(...B(shoulder,-bw*.78,-6));
 c.bezierCurveTo(...B(shoulder,-bw*1.05,15),...B(hip,-bw*1.04-back,-33),...B(hip,-hw,2));
 c.bezierCurveTo(...B(hip,-hw*.82,14),...B(hip,hw*.82,14),...B(hip,hw,2));
 c.bezierCurveTo(...B(hip,bw*1.04+belly,-33),...B(shoulder,bw*1.05,15),...B(shoulder,bw*.78,-6));
 c.bezierCurveTo(...B(shoulder,bw*.37,-21),...B(shoulder,-bw*.37,-21),...B(shoulder,-bw*.78,-6));c.closePath();
 const grad=c.createLinearGradient(...B(hip,-bw*.8,-40),...B(hip,bw*.85,10));grad.addColorStop(0,dark);grad.addColorStop(.38,skin);grad.addColorStop(1,'#f1c79e');
 c.fillStyle=grad;c.fill();c.strokeStyle=edge;c.lineWidth=3.1*scale;c.stroke();
 // Subtle contour: profile belly shifts forward, chest/back follows yaw.
 if(Z>.12){c.save();c.globalAlpha=Math.min(.65,Z);line(c,[B(shoulder,-bw*.52,22),B(shoulder,0,28),B(shoulder,bw*.52,22)],dark,2*scale);ellipse(c,...B(hip,F*bw*.25,-20),2.3*scale,2.4*scale,dark);c.restore()}
 else if(Z<-.18){c.save();c.globalAlpha=Math.min(.65,-Z);line(c,[B(shoulder,0,9),B(hip,0,-13)],dark,2*scale);c.restore()}
 const belt=[B(hip,-hw*1.04,-14),B(hip,hw*1.04,-14),B(hip,hw*.94,5),B(hip,-hw*.94,5)];
 poly(c,belt,color,edge,2.4*scale);for(let i=1;i<3;i++)line(c,[B(hip,-hw*.93,-14+i*5),B(hip,hw*.93,-14+i*5)],'#ffffff38',1.8*scale);
 const front=F*hw*.67;
 if(Z>-.38){c.save();c.globalAlpha=Math.min(1,(Z+.38)*2.5);poly(c,[B(hip,front-8*scale,-10),B(hip,front+12*scale,-10),B(hip,front+9*scale,21),B(hip,front-7*scale,20)],color,edge,1.8*scale);
 for(let i=0;i<4;i++)line(c,[B(hip,front-5*scale+i*4*scale,5),B(hip,front-6*scale+i*4*scale,19)],'#d6b075',1.2*scale);c.restore()}
 if(Z<.15){c.save();c.globalAlpha=Math.min(1,(.15-Z)*2.5);ellipse(c,...B(hip,-F*hw*.67,-7),9*scale,7*scale,color,edge,2);c.restore()}
 // Face tracks world yaw: profile, frontal and rear views. The far eye is
 // gradually occluded as the head turns, rather than instant left/right flips.
 const head=pose.torso.head;
 c.save();c.translate(...head);c.rotate(pose.angle+n.x*(a.drive?.12:.04));c.scale(scale,scale);
 const headW=25+mass*6+side*3,headShift=F*1.6;
 ellipse(c,headShift,-1,headW,32,skin,edge,2.5);
 const faceVis=sumoClamp((Z+.58)*1.8,0,1);
 const earX=-F*headW*.64;
 ellipse(c,earX,1,6,9,dark,edge,1.6);
 if(side>.30){c.save();c.globalAlpha=sumoClamp(side*1.7,0,1);ellipse(c,-headW*.91,1,5,8,skin,edge,1.4);ellipse(c,headW*.91,1,5,8,skin,edge,1.4);c.restore()}
 if(player){
  poly(c,[[-headW,-9],[-headW-2,-22],[-13,-34],[12,-34],[headW+1,-22],[headW,-11],[13,-24],[-10,-24],[-headW*.7,-8]],hair,edge,1.8);
 }else{
  ellipse(c,-F*13,-32,12,10,hair,edge,1.8);poly(c,[[-headW,-11],[-headW,-24],[-11,-32],[14,-30],[headW,-21],[headW,-13],[9,-19],[-headW*.68,-16]],hair,edge,1.8)
 }
 if(Z<-.1){c.save();c.globalAlpha=sumoClamp(-Z*1.7,0,1);ellipse(c,0,-9,headW*.92,22,hair,null);c.restore()}
 if(faceVis>0){
  c.save();c.globalAlpha=faceVis;
  const nose=F*(headW*.72),nx=F*(headW*.96+4);
  if(Math.abs(F)>.43)poly(c,[[nose-F*4,-11],[nx,-5],[nx+F*3,1],[nose+F*2,5],[nose,9]],skin,edge,1.7);
  else ellipse(c,nose,2,4.4,6,skin,dark,1.3);
  if(player){const bx=F*7;poly(c,[[bx-15,11],[bx-8,17],[bx+8,17],[bx+20*F+6,9],[bx+headW*.64,18],[bx+10,29],[bx-8,29],[bx-headW*.63,20]],hair,edge,1.2)}
  const eyes=[];
  for(const sign of [-1,1]){
   const vis=sumoClamp(.50+Z*.85+sign*F*.85,0,1);
   if(vis<.05)continue;
   const ex=F*12-Z*sign*12;eyes.push(ex);c.save();c.globalAlpha*=vis;
   if(!player&&a.fright){ellipse(c,ex,-5,6,8,'#fff6dd',edge,1.3);ellipse(c,ex+F*1.5,-4,2.8,3.8,edge)}
   else{line(c,[[ex-5,-13],[ex+5,-15]],hair,2);ellipse(c,ex,-5,3,4,edge)}
   if(player)round(c,ex-8,-13,16,16,4,null,edge,2);
   c.restore()
  }
  if(player&&eyes.length===2)line(c,[[Math.min(...eyes)+8,-6],[Math.max(...eyes)-8,-6]],edge,2);
  if(!player&&a.fright){ellipse(c,F*16,13,5,8,'#8e483e');for(let i=0;i<3;i++)ellipse(c,headW+F*i*4,-16+(t*24+i*12)%28,3,5,'#b4e8eb','#447e96',1)}
  else line(c,[[F*15-4,12],[F*15+4,10]],'#8f4e3a',2);
  c.restore()
 }
 c.restore();
 // Complete this fighter before drawing the one closer to the camera.
 sumoBoutArm(s,pose,other,false);
 c.restore()
}
function sumoDrawBoutFighters(s){
 const p=sumoBoutPose(s,s.p,s.e,true),e=sumoBoutPose(s,s.e,s.p,false),order=[p,e].sort(sumoRig.order);
 // Hook the loaded ankle with a bounded articulated leg. Sweep windup and
 // recovery are smooth; distant attempts do not create an elastic limb.
 for(const a of [p,e]){
  const other=a===p?e:p,trip=a.a.attack?.kind==='sweep',win=s.fall?.kind==='sweep'&&s.fall.loser!==(a.player?'player':'rival')&&s.fall.age<.72;
  if((trip&&s.clinch)||win){
   const f=a.feet[1],target=other.feet.reduce((b,c)=>sumoRig.len(sumoRig.sub(c.limb.end,f.limb.end))<sumoRig.len(sumoRig.sub(b.limb.end,f.limb.end))?c:b);
   const v=win?Math.min(1,s.fall.age/.16)*Math.min(1,(.72-s.fall.age)/.28):sumoRig.smooth(a.a.attack.age/a.a.attack.wind)*(1-sumoRig.smooth((a.a.attack.age-a.a.attack.wind)/.22));
   const goal=sumoRigSweep(f.goal,target.limb.end,v);a.solveFoot(f,goal)
  }
 }
 // Shadows and dust sit on the dohyo. Body, both arms, legs, head and belt
 // then render as a single depth-sorted silhouette. Never draw rear arms
 // globally over the foreground wrestler, even during mawashi contact.
 for(const a of order){
  ellipse(c,a.x,a.ground+2,(a.hipW+31)*a.scale,10*a.scale,'#2a211e45');
  if(a.a.drive&&s.clinch&&!s.fall||s.fall?.age>.65&&a.falling){
   const alpha=a.falling?Math.max(0,1-(s.fall.age-.65)*1.5):.40;
   c.save();c.globalAlpha=alpha;for(let i=0;i<5;i++){const f=a.feet[0].foot,off=(i*19+t*37)%57;ellipse(c,f[0]-a.n.x*off,f[1]+3+i%2*4,5+off*.18,3+off*.05,'#f6dfb4')}c.restore()
  }
 }
 for(const a of order)sumoBoutDrawBody(s,a,a===p?e:p);
 if(s.grip&&!s.fall){
  const g=s.grip,owner=g.owner==='player',msg=owner?(sumoCanThrow(s)?(s.versus?'TEĎ E · UWATENAGE':'TEĎ K · UWATENAGE'):sumoCanTrip(s)?(s.versus?'TEĎ F · SOTOGAKE':'TEĎ U · SOTOGAKE'):g.pullLoad<.38?'MAWASHI · TÁHNI ZPĚT':g.turnLoad<.44?'MAWASHI · KROK DO STRANY':'MAWASHI · VYCHYL TĚŽIŠTĚ'):s.versus?(sumoCanThrow(s,false)?'P2 O · UWATENAGE':sumoCanTrip(s,false)?'P2 P · SOTOGAKE':'P2 MAWASHI · táhni a vykroč stranou'):'SOUPEŘ DRŽÍ PÁS · L + krok stranou';
  round(c,405,211,470,40,8,owner?'#1e644f':'#904f3b','#f3d09a',2);txt(c,msg,640,237,17,'#fff0c8',900,'center');
  round(c,459,258,362,9,4,'#193644','#c6a674',1);round(c,459,258,362*sumoClamp(owner?g.tension/1.35:g.escape,0,1),9,4,'#ffcb71');
 }else if(!s.fall&&!s.ringOut&&s.start===0){
  const msg=s.versus?'P1 × P2 · VYTLAČ NEBO POVAL':s.intent.kind==='wind'?'TLAK PŘIJDE · PŘIPRAV POSTOJ':s.intent.kind==='drive'?'YOTSU / OSHI · NÁPOR':s.intent.kind==='grip'?'SOUPEŘ HLEDÁ PÁS':s.intent.kind==='recover'?'OTEVŘENÝ POSTOJ · VYUŽIJ HO':s.intent.kind==='trip'?'SOUPEŘ CHYSTÁ PODMET':s.intent.kind==='throw'?'SOUPEŘ MĚNÍ TĚŽIŠTĚ':s.intent.kind==='brace'?'SOUPEŘ SE ZAPŘEL':s.intent.kind==='feint'?'FINTA · POZOR NA MAWASHI':'KROK DO KONTAKTU';
  round(c,430,211,420,39,7,'#253f41e8','#dfc18d',2);txt(c,msg,640,237,16,'#ffe9b9',850,'center');
 }
 if(s.start>0){round(c,475,234,330,66,8,'#243b43ed','#f0c991',3);txt(c,'仕切り · ŠIKIRI',640,260,20,'#ffdfa7',950,'center');txt(c,s.start>.75?'Připrav se…':'Počkej na HAKKEYOI!',640,283,16,'#fff1d2',800,'center')}
 else if(s.tachiai>.75)sumoBubble(640,306,'HAKKEYOI!',220);
 if(s.fall)sumoBubble(640,289,s.fall.technique,390);
 else if(s.ringOut)sumoBubble(640,289,s.finishTechnique,390);
 else if(s.e.fright&&!s.clinch&&!s.grip)sumoBubble(sumoClamp(e.x,150,1130),Math.max(320,e.torso.head[1]-65),'„TAK VELKÝ ČECH?!“',285)
}

function sumoDrawRing(s){
 sumoDrawBackground('fight');
 c.fillStyle='#201f2655';c.fillRect(0,95,W,370);
 // Family right at the edge, with cheers and the occasional running Hugo.
 const cheers=['Eva: „HONZO! Drž se!“','Tomáš: „Pevně stát!“','Hugo: „Mám plán!“','Ema: „Do toho, tati!“'];
 for(let i=1;i<5;i++){
  const p=people[i],x=[0,125,236,1040,1150][i],hop=s.phase==='play'?Math.max(0,Math.sin(t*6+i*.8))*13:0;
  if(i===3&&s.bootDrop&&!s.bootDrop.ready)continue;
  p.flip=1;drawPerson(c,p,x,522-hop,p.scale*.84,0,false);
  if(Math.floor(t/2)%4===i-1&&s.phase==='play')sumoBubble(sumoClamp(x,145,1135),330,cheers[i-1],253)
 }
 // The referee stands behind the ring with a ceremonial fan.
 c.save();c.translate(640,475);
 ellipse(c,0,0,37,8,'#1a2c2d55');poly(c,[[-25,-102],[25,-102],[43,-8],[-43,-8]],'#634b77','#362b3b',3);
 poly(c,[[-24,-99],[-47,-62],[-25,-50]],'#886a92','#362b3b',2);poly(c,[[24,-99],[51,-64],[26,-49]],'#886a92','#362b3b',2);
 line(c,[[0,-100],[0,-19]],'#caaa6d',3);ellipse(c,0,-118,20,23,'#e8ba91','#453c36',2);
 poly(c,[[-20,-135],[-14,-160],[10,-160],[22,-135]],'#272a2c','#453c36',2);ellipse(c,-7,-118,2.4,3,'#2f3030');ellipse(c,7,-118,2.4,3,'#2f3030');
 const arm=s.fall||s.ringOut||s.phase==='done'?-112:s.start>0?-47:-72;line(c,[[29,-80],[51,arm],[59,arm-12]],'#e4b991',7);ellipse(c,57,arm-23,14,22,'#f1ce7c','#6a4d39',2);
 c.restore();
 // Layered clay dohyo with straw boundary; out-of-bounds strip is visible.
 ellipse(c,640,605,500,111,'#6f5243','#4a3830',4);ellipse(c,640,574,459,108,'#dcb985','#654c37',5);
 ellipse(c,640,574,378,94.5,null,'#8f7246',17);ellipse(c,640,574,377,94.5,null,'#eed298',9);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;ellipse(c,640+378*Math.cos(a),574+94.5*Math.sin(a),12,5,'#d4b481','#977548',1.1)}
 line(c,[[584,589],[584,561]],'#f9e9c2',7);line(c,[[696,589],[696,561]],'#f9e9c2',7);
 txt(c,'OUT',216,632,17,'#f8e5be',900,'center');txt(c,'OUT',1065,632,17,'#f8e5be',900,'center');
 const p=s.p,e=s.e;
 if(s.bootDrop){
  const d=s.bootDrop,y=574+d.z*.25;
  if(!d.ready){const x=1180+(d.x-1180)*sumoClamp(d.age/.9,0,1);drawPerson(c,people[3],x,y,.86,d.age*22,false);sumoBubble(Math.min(1130,x),370,'KOVOVÉ BOTY!',190)}
  else{for(const dx of [-17,17]){round(c,d.x+dx-16,y-13,32,26,6,'#a7c3ca','#2f4957',3);round(c,d.x+dx-17,y+5,34,8,3,'#466674','#2f4957',2)}sumoBubble(d.x,y-28,(s.versus?'C':'I')+' · OBUJ BOTY',170)}
 }
 sumoDrawBoutFighters(s);
 sumoBanner(s.versus?'相撲 · P1 × P2':'相撲 · SOUBOJ NA DÓHJÓ','Kruhové dohjó · '+s.op.name+' · '+(s.versus?'SKÓRE '+s.partyWins.join(' : '):s.op.tag),Math.ceil(s.clock)+' s');
 sumoMeter(22,103,290,p.stamina,100,s.versus?'P1 HONZA · VÝDRŽ':'HONZA · VÝDRŽ','#98cf91');
 sumoMeter(968,103,290,e.stamina,100,(s.versus?'P2 ':'')+s.op.name.toUpperCase(),'#d77b68');
 sumoMeter(22,151,290,p.balance,100,'ROVNOVÁHA','#78bdb8');sumoMeter(968,151,290,e.balance,100,'ROVNOVÁHA','#d7bb78');
 round(c,451,109,378,39,6,'#173749e8','#d2b47d',2);txt(c,'ZÁPAS '+(s.opponent+1)+'/3 · SÍLA '+s.power+(p.boots?' · BOTY '+Math.ceil(p.boots)+'s':''),640,135,17,'#ffdf9a',900,'center');
 if(s.noteTime>0){round(c,350,658,580,40,9,'#193948ed','#d3b17e',2);txt(c,s.note,640,684,s.note.length>38?15:20,'#fff0ce',850,'center')}
}
function sumoDrawVictory(s){
 sumoDrawBackground('victory');sumoBanner(s.versus?'優勝 · '+(s.partyWins[0]>s.partyWins[1]?'P1 HONZA':'P2 SOUPEŘ')+' VÍTĚZEM':'優勝 · HONZA VÍTĚZEM TURNAJE','Rjógoku • '+(s.versus?'Skóre '+s.partyWins.join(' : '):'zmeškaný trénink, nečekaný titul'),'3 / 3');
 for(let i=1;i<5;i++){const p=people[i],x=130+(i-1)*320;p.flip=1;drawPerson(c,p,x,540-Math.max(0,Math.sin(t*6+i))*28,p.scale*1.1,0,false)}
 sumoWrestler(c,642,600,1.75,{honza:!s.versus||s.partyWins[0]>s.partyWins[1],big:s.versus&&s.partyWins[1]>s.partyWins[0]?1.7:sumoPowerSize(s),color:s.versus&&s.partyWins[1]>s.partyWins[0]?'#9b5042':'#4b6d8d',bow:Math.sin(t*2)*.07});
 round(c,559,335,164,50,5,'#b63f31','#f1c97d',3);txt(c,'横綱 · ŠAMPION',640,367,19,'#fff0c3',900,'center');
 for(let i=0;i<96;i++){const x=(i*173+Math.sin(t+i)*50)%W,y=(i*137+t*(66+i%7*17))%H;c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=['#ffd075','#da705c','#9ac6a0','#fff2c3'][i%4];c.fillRect(-6,-3,12,6);c.restore()}
 sumoBubble(642,250,'„A muzeum stihneme zítra?“',410)
}
function drawSumo(now,dt){
 const s=sumoState();if(!s)return;
 const allowed=s.phase==='play'&&!$('#scenes').open&&!document.querySelector('#padGuide')?.open&&$('#modal').classList.contains('hidden')&&!document.hidden;
 if(allowed){dt=Math.min(.055,dt);const held={left:sumoHeld.has('left')||[...sumoTouch.values()].includes('left'),right:sumoHeld.has('right')||[...sumoTouch.values()].includes('right'),guard:sumoHeld.has('guard')||[...sumoTouch.values()].includes('guard'),drive:sumoHeld.has('drive')||[...sumoTouch.values()].includes('drive'),up:sumoHeld.has('up')||[...sumoTouch.values()].includes('up'),down:sumoHeld.has('down')||[...sumoTouch.values()].includes('down')};
  if(typeof partyWrestling==='function'){const pad=partyWrestling(0);for(const k of Object.keys(pad))held[k]||=pad[k];if(held.left||held.right)sumoTarget=null}
  if(s.mode==='museum'){s.time+=dt}
  else if(s.mode==='broth')sumoBrothTick(s,dt,held,sumoTarget);
  else if(s.mode==='food')sumoFoodTick(s,dt);
  else if(s.mode==='fight')sumoFightTick(s,dt,held,s.versus&&typeof partyWrestling==='function'?partyWrestling(1):null);
 }
 if(s.mode==='museum')sumoDrawMuseum(s);else if(s.mode==='broth')sumoDrawBroth(s);else if(s.mode==='food')sumoDrawFood(s);else if(s.mode==='fight')sumoDrawRing(s);else sumoDrawVictory(s);
 if(s.events.length){const es=s.events.splice(0);for(const ev of es){if(ev.kind==='catch')play(680,.13,'triangle');if(ev.kind==='throw')play(355,.08,'triangle');if(ev.kind==='reveal')play(820,.11,'triangle');if(ev.kind==='hit')play(102,.18,'triangle',.09);if(ev.kind==='grip')play(182,.08,'triangle',.04);if(ev.kind==='start')play(310,.15,'triangle',.07);if(ev.kind==='miss'&&s.mode==='food')play(220,.13,'triangle')}}
 if(s.phase==='done'&&s.mode!=='victory'&&!s.resultShown){sumoResult(s)}
 // Do not rebuild controls or party sprites each frame.
 const items=sumoInventory().map(x=>'<span class="item">'+x+'</span>').join('');if($('#inventory').innerHTML!==items)$('#inventory').innerHTML=items;
 if(s.mode==='fight'&&$('#sumo-boots')){
  const b=$('#sumo-boots'),grip=$('#sumo-grip'),sweep=$('#sumo-sweep'),hold=s.grip?.owner==='player';
  b.classList.toggle('ready',!!s.bootDrop?.ready&&Math.hypot(s.p.x-s.bootDrop.x,s.p.z-s.bootDrop.z)<91);
  grip.textContent=(s.versus?'E':'K')+(hold?(sumoCanThrow(s)?' · HOD!':' · Držíš pás'):' · Mawashi');grip.classList.toggle('ready',hold?sumoCanThrow(s):sumoNear(s,20)&&!s.e.guard);
  sweep.classList.toggle('ready',sumoCanTrip(s));$('#sumo-drive')?.classList.toggle('ready',s.p.drive&&s.p.stamina>10);
 }
}
