'use strict';
// Miniature silent-film interludes, drawn and animated in real time.
let comic=null;
const gags=[
 ['coin','Výběr století','Automat po slavnostní fanfáře vydal JEDNU minci.'],
 ['million','Bank of Tomáš & Eva','Milion jenů? Automat aktivuje režim milionáře.'],
 ['receipt','Papírová katastrofa','Účtenka má poněkud větší rozměry než očekávané.'],
 ['penguins','Suica pro celý zástup','Přichází nečekaná výprava dalších cestujících!'],
 ['train','Kam to jede?!','Automat vyrobil vlastní miniaturní expres.'],
 ['robot','Změna PINu','Bezpečnostní robot bere práci až příliš vážně.'],
 ['refund','Cesta zpět','Automat by vás nejraději poslal zpátky do letadla.'],
 ['balance','Zůstatek na účtu','Automat se doslova zhroutil pod vahou matematické úlohy.'],
 ['cancel','Sayonara!','Automat demonstrativně balí kufry.'],
 ['single','Hádka o jedinou kartu','Pět cestovatelů. Jedna karta. To nemůže dopadnout dobře.'],
 ['gate','Dokonalá fronta','Vstupenky jsou připravené. Kam se ale poděla Suica?']
];
function comicReward(label){
 if(comic)return;
 let index=({'¥ 100':0,'¥ 1 000 000':1,'残高照会':7,'暗証番号変更':5,'振込':2,'キャンセル':8,'定期券':4,'入場券':10,'払い戻し':6,'指定席':4,'領収書':2,'1 枚':9,'3 枚':9,'10 枚':3,'Cancel · 取消':8,'領収書のみ':2,'電子マネー':5})[label]??2;
 const [kind,title,caption]=gags[index],modal=$('#modal'),panel=document.createElement('div');
 panel.className='comic-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',title);
 panel.innerHTML='<div class="comic-heading"><strong></strong><button class="close">Přeskočit ▶</button></div><canvas width="960" height="420" aria-label="Komická animace"></canvas><p></p><div class="comic-time"></div>';
 panel.querySelector('strong').textContent=title;panel.querySelector('p').textContent=caption;
 modal.querySelector('.dialog').hidden=true;modal.append(panel);
 comic={kind,begin:performance.now(),g:panel.querySelector('canvas').getContext('2d'),panel,i:active,session:S};
 panel.querySelector('button').onclick=stopComic;panel.querySelector('button').focus();
 S.machineMistakes=(S.machineMistakes||0)+1;
 const notes=kind==='million'?[523,659,784,1047,1319,196]:kind==='coin'?[784,1047,1319,164]:[523,392,330,294,392,196];
 notes.forEach((n,j)=>setTimeout(()=>{if(comic?.panel===panel)play(n,.17,j===notes.length-1?'sawtooth':'triangle',.065)},j*190));
}
function stopComic(){
 if(!comic)return;const {panel}=comic;comic=null;panel.remove();
 const d=$('#modal .dialog');if(d)d.hidden=false;
}
function drawComic(now){
 if(!comic)return;
 const q=comic;if(q.session!==S||now-q.begin>4300){stopComic();return}
 const {g,kind,i}=q,a=(now-q.begin)/1000,u=Math.max(0,a-.5),w=960,h=420;
 const paper='#f9dfac',ink='#213b46';
 g.clearRect(0,0,w,h);g.fillStyle=paper;g.fillRect(0,0,w,h);
 // Radiating woodcut strokes and floor.
 g.save();g.globalAlpha=.15;
 for(let k=0;k<36;k++){let ang=k*Math.PI/18;line(g,[[610+Math.cos(ang)*150,195+Math.sin(ang)*130],[610+Math.cos(ang)*630,195+Math.sin(ang)*480]],'#bd572f',k%3===0?7:2)}
 g.restore();
 round(g,0,347,w,73,3,'#d7b78a',null);line(g,[[0,347],[960,347]],'#624c3a',3);
 for(let k=0;k<10;k++)line(g,[[k*110,347],[k*117-30,420]],'#ad906d',2);
 function card(x,y,angle=0,col='#67a66d',label='Suica'){
  g.save();g.translate(x,y);g.rotate(angle);round(g,-32,-20,64,40,6,col,ink,2);txt(g,label,0,5,14,'#fff7de',900,'center');g.restore()
 }
 function coin(x,y,scale=1){g.save();g.translate(x,y);g.scale(scale,1);ellipse(g,0,0,16,16,'#e5af49','#905927',3);txt(g,'¥',0,8,23,'#8e5c27',900,'center');g.restore()}
 function penguin(x,y,bob){
  g.save();g.translate(x,y+bob);ellipse(g,0,-8,24,7,'#705a4c44');ellipse(g,0,-34,22,32,'#252e3d',ink,2);ellipse(g,3,-26,15,22,'#fff5dc');ellipse(g,0,-61,18,18,'#252e3d');ellipse(g,6,-65,5,5,'#fff');ellipse(g,7,-65,2,2,ink);poly(g,[[14,-60],[29,-54],[14,-49]],'#ecad43',ink,1);ellipse(g,-8,-3,11,5,'#d59a3d',ink,1);ellipse(g,10,-3,11,5,'#d59a3d',ink,1);g.restore()
 }
 const panic=u>0?Math.sin(u*19)*Math.exp(-u*.4):0;
 let machineX=kind==='cancel'?610+u*u*64:610;
 let machineY=kind==='balance'?Math.min(u*u*13,91):0;
 // Anthropomorphic machine: eyebrows, eyes, a dispensing slot and shaking feet.
 g.save();g.translate(machineX,309+machineY);g.rotate(kind==='balance'?Math.min(u*.25,1.3):panic*.027);
 round(g,-98,-244,196,263,18,'#3b7779',ink,5);
 round(g,-85,-231,170,59,9,'#245159',ink,3);txt(g,S.stage===2?'ATM':'Suica',0,-193,31,'#fff2d6',900,'center');
 round(g,-69,-159,138,76,8,'#ddedbd',ink,4);
 let eye=kind==='balance'&&u>1?2:6;
 ellipse(g,-29,-132,8,eye,ink);ellipse(g,29,-132,8,eye,ink);line(g,[[-44,-147],[-15,-151]],ink,4);line(g,[[15,-151],[44,-147]],ink,4);
 if(u>.3)ellipse(g,0,-109,10,7,'#9b493c',ink,2);else line(g,[[-10,-109],[10,-109]],ink,3);
 round(g,-68,-74,136,17,5,'#183b40',ink,2);round(g,-44,-43,88,16,3,'#ded2ad',ink,3);
 line(g,[[-84,17],[-98,33],[-119,33]],ink,10);line(g,[[84,17],[98,33],[119,33]],ink,10);
 if(kind==='cancel'){round(g,125,-20,56,52,7,'#93634e',ink,3);round(g,143,-33,21,15,5,null,ink,3);line(g,[[133,-12],[133,22]],'#e3b978',4);}
 g.restore();
 const x=kind==='million'||kind==='receipt'?310-Math.min(u*27,85):294;
 g.save();g.translate(x,346-Math.max(0,Math.sin(u*8))*23);g.rotate(panic*.12);
 drawPerson(g,people[i],0,0,1.28*people[i].scale,0,false);g.restore();
 if(a>.5){
  if(kind==='coin'){
   coin(530-210*Math.min(1,u*.9),225+Math.sin(u*6)*Math.max(0,27-u*8)+Math.min(1,u)*90,Math.abs(Math.cos(u*8))*.7+.25);
   if(u>.9)txt(g,'¥ 100',364,112,38,'#a4492e',950,'center')
  }
  if(kind==='million'||kind==='receipt'){
   for(let j=0;j<(kind==='million'?47:24);j++){
    let v=u-j*.055;if(v<0)continue;let xx=610-(85+j%6*28)*v,yy=233-(105+j%5*45)*v+132*v*v;
    if(yy>350){yy=350-Math.abs(Math.sin(v*3+j))*10;xx=clamp(xx,20,940)}
    g.save();g.translate(xx,yy);g.rotate(v*(j%2?2:-2)+j*.34);
    if(kind==='receipt'){round(g,-26,-10,52,20,1,'#fff8df','#876f53',1);for(let z=-19;z<20;z+=7)line(g,[[z,-6],[z,6]],'#625e52',1)}
    else {round(g,-29,-13,58,26,2,'#b3cfa3','#466d52',2);txt(g,'¥',0,6,16,'#466d52',800,'center')}
    g.restore()
   }
   if(kind==='receipt'){
    let length=Math.min(570,u*180);g.beginPath();g.moveTo(609,239);for(let j=0;j<length;j+=5){g.lineTo(609-j*.85,239+j*.2+Math.sin(j*.07)*17)}
    g.strokeStyle='#fff9e6';g.lineWidth=28;g.stroke();g.strokeStyle='#a18f70';g.lineWidth=2;g.stroke();
   }
  }
  if(kind==='penguins'||kind==='gate'){
   for(let j=0;j<10;j++){let v=u-j*.17;if(v<0)continue;let xx=680-v*175;if(kind==='penguins')penguin(xx,341,Math.sin(v*14)*5);else{round(g,xx-3,296,6,46,3,'#506c70',ink,2);round(g,xx-23,285,45,17,4,'#ad5345',ink,2);txt(g,'券',xx,298,12,'#fff','900','center')}}
  }
  if(kind==='train'||kind==='refund'){
   let xx=kind==='train'?690-u*245:690-u*220;
   if(kind==='train')for(let j=0;j<4;j++){let bx=xx+j*117;round(g,bx,274,112,60,10,'#f9e9d1',ink,3);round(g,bx+4,286,104,18,3,'#b7463c',null);for(let k=0;k<3;k++)round(g,bx+9+k*33,277,25,18,4,'#3f6b7b',ink,1);ellipse(g,bx+25,335,11,10,ink);ellipse(g,bx+87,335,11,10,ink)}
   else {g.save();g.translate(xx,220-Math.sin(u)*70);g.rotate(-.16);if(art.jet.naturalWidth)g.drawImage(art.jet,-137,-58,274,91);g.restore();txt(g,'← NARITA → DOMŮ?',480,98,28,'#a54639',900,'center')}
  }
  if(kind==='robot'){
   let xx=585-u*72;
   round(g,xx-43,245,86,86,12,'#98abae',ink,4);round(g,xx-39,199,78,56,10,'#bdcdca',ink,4);ellipse(g,xx-18,221,9,10,'#d24d3c',ink,2);ellipse(g,xx+18,221,9,10,'#d24d3c',ink,2);txt(g,'PIN?',xx,279,24,ink,900,'center');line(g,[[xx-41,267],[xx-79,243]],ink,8);line(g,[[xx+41,267],[xx+70,243]],ink,8);line(g,[[xx,199],[xx,180]],ink,3);ellipse(g,xx,177,6,6,'#e77d42');
   for(let j=0;j<5;j++)txt(g,String((Math.floor(u*17+j*3)%10)),xx-70+j*34,155+Math.sin(u*8+j)*12,24,'#914333',900,'center')
  }
  if(kind==='balance'){for(let j=0;j<14;j++)txt(g,['∑','¥','∞','?','π'][j%5],565+Math.sin(j*2.9+u)*110*u,125+j%4*32+Math.cos(u*3+j)*52,24+j%3*12,'#9b4e3a',900,'center')}
  if(kind==='cancel')txt(g,'さようなら！',640+u*50,110,40,'#a34f39',950,'center');
  if(kind==='single'){
   for(let j=0;j<5;j++){let xx=95+j*83+Math.sin(u*9+j)*16;drawPerson(g,people[j],xx,344,.67*people[j].scale,0,false)}card(302,177+Math.sin(u*12)*14,Math.sin(u*7)*.4,'#4e8d6b');
   txt(g,'MOJE!   MOJE!',225,105,24,'#a34a34',900,'center')
  }
 }
 q.panel.querySelector('.comic-time').style.setProperty('--remaining',String(Math.max(0,1-a/4.3)));
}
function victoryFanfare(){
 const current=S;
 const melody=[523,659,784,1047,880,988,1047,1319,1175,1047,1568];
 melody.forEach((n,i)=>setTimeout(()=>{if(S===current&&S.stage===6){play(n,i===10?.85:.22,'triangle',.085);if(i%3===0)play(n/2,.45,'sine',.065)}},i*155));
}
function victoryOverlay(now){
 const a=(now-sceneStart)/1000;
 if(a<.8)return;
 // Festival shower and a reunion celebration. Confetti is distinct from ambient sakura.
 for(let i=0;i<110;i++){
  const y=((i*103+a*(58+i%9*13))%760)-35,x=(i*173+Math.sin(a*1.6+i)*49)%W;
  c.save();c.translate(x,y);c.rotate(i+a*2.6);c.fillStyle=['#ffd064','#e2584e','#8fc4ae','#fff0d4','#62b9cf'][i%5];c.fillRect(-6,-3,12,6);c.restore()
 }
 const pop=clamp((a-1.25)*2,0,1);
 if(pop>0){
  c.save();c.globalAlpha=pop;c.translate(640,108-(1-pop)*30);
  round(c,-337,-49,674,105,11,'#203d49ef','#f9d49a',4);
  txt(c,'東京に到着！',0,-13,20,'#f3c879',800,'center');
  txt(c,'Všichni v Tokiu!',0,30,40,'#fff3d4',950,'center');c.restore();
 }
 if(a>2.5){
  const words=['Víc letadel ne!','Peníze přežily!','Já už neřídím.','Další level!','Konečně spolu!'];
  people.forEach((p,i)=>{let show=(Math.floor((a-2.5)/1.45)+i)%5===0;if(!show)return;let y=338+(i%2)*18;round(c,p.x-112,y-28,224,40,12,'#fff2d6','#273f46',2);poly(c,[[p.x-8,y+12],[p.x+8,y+12],[p.x,y+24]],'#fff2d6','#273f46',1);txt(c,words[i],p.x,y-3,20,'#243c46',850,'center')});
  round(c,369,626,542,57,9,'#173b48ef','#efd49d',2);
  txt(c,'5 cestovatelů  ·  5 karet  ·  5 místenek',640,650,21,'#fff0cf',850,'center');
  txt(c,'EPIZODA 1 DOKONČENA',640,672,14,'#f4c27e',900,'center')
 }
}
