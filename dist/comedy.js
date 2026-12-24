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
function comicReward(label,onEnd=null,opts={}){
 if(comic)return;
 let index=({'¥ 100':0,'¥ 1 000 000':1,'残高照会':7,'暗証番号変更':5,'振込':2,'キャンセル':8,'定期券':4,'入場券':10,'払い戻し':6,'指定席':4,'領収書':2,'1 枚':9,'3 枚':9,'10 枚':3,'Cancel · 取消':8,'領収書のみ':2,'電子マネー':5})[label]??2;
 const [kind,title,caption]=gags[index];
 S.machineMistakes=(S.machineMistakes||0)+1;
 const translation={'¥ 100':'¥ 100 · malý výběr','¥ 1 000 000':'¥ 1 000 000 · milionový výběr','残高照会':'残高照会 · Zjištění zůstatku','暗証番号変更':'暗証番号変更 · Změna PINu','振込':'振込 · Bankovní převod','キャンセル':'キャンセル · Zrušení operace'}[label];
 const explain=opts.atm?(translation||label)+' — '+opts.explain+' '+caption:caption;
 airportComic(kind,opts.atm?(translation||title):title,explain,onEnd,opts);
}
function passportMistake(label){
 const errors={
 '日本人 · Japanese nationals':['passport-line-wrong','Japonský občan?!','Úředník zkouší, zda výprava umí japonský úřednický tanec.'],
 '乗継 · Transfer':['passport-transfer','Šup do dalšího letadla!','Fronta výpravu doslova otočí zpátky na odlet.'],
 'トイレ · Toilet':['passport-toilet','Perfektní fronta… na toaletu!','Všichni cestující odhodlaně pochodují úplně špatným směrem.'],
 'Ukázat batoh':['passport-bag','Kontrola batohu','Batůžek se otevře a úředník dostane kompletní inventář.'],
 'Nabídnout řízek':['passport-schnitzel','Řízek není vízum!','Úředník na okamžik vymění razítko za hůlky.'],
 'Mávnout rukou':['passport-wave','Mezinárodní mávání','Úředník napodobí pozdrav. Výprava se přidá. Pas stále nikde.'],
 'Předložit vlastní pas':['passport-denied','Dospělý!','Honza se zamyslí, zvedne obrovskou červenou ceduli a odmítne dětský tarif.']
 };
 airportComic(...(errors[label]||['passport-denied','Tohle není pas!','Úředník se zatváří jako přísný profesor matematiky.']));
}
function airportComic(kind,title,caption,onEnd=null,opts={}){
 if(comic)return;
 const modal=$('#modal'),panel=document.createElement('div');
 panel.className='comic-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',title);
 panel.innerHTML='<div class="comic-heading"><strong></strong><button class="close">Přeskočit ▶</button></div><canvas width="960" height="420" aria-label="Komická animace"></canvas><p></p><div class="comic-time"></div>';
 panel.querySelector('strong').textContent=title;panel.querySelector('p').textContent=caption;
 modal.querySelector('.dialog').hidden=true;modal.append(panel);
 comic={kind,begin:performance.now(),g:panel.querySelector('canvas').getContext('2d'),panel,i:active,session:S,stage:S.stage,onEnd,atm:!!opts.atm,cash:!!opts.cash,duration:opts.atm?6000:opts.cash?3800:4300};
 panel.querySelector('button').onclick=()=>stopComic(true);panel.querySelector('button').focus();
 if(opts.cash)return; // The normal transaction already has its established completion cue.
 const cheerful=/good|verified|passport-line$|suica-win|drink/.test(kind);
 const notes=cheerful?[523,659,784,1047,880,1175]:kind==='million'?[523,659,784,1047,1319,196]:kind==='coin'?[784,1047,1319,164]:[523,392,330,294,392,196];
 notes.forEach((n,j)=>setTimeout(()=>{if(comic?.panel===panel)play(n,.17,j===notes.length-1&&!cheerful?'sawtooth':'triangle',.065)},j*190));
}
function stopComic(finish=false){
 if(!comic)return;const {panel,onEnd,session,stage}=comic;comic=null;panel.remove();
 const d=$('#modal .dialog');if(d)d.hidden=false;
 if(finish&&session===S&&stage===S.stage)onEnd?.();
}
function drawComic(now){
 if(!comic)return;
 const q=comic;if(q.session!==S||q.stage!==S.stage){stopComic();return}if(now-q.begin>=q.duration){stopComic(true);return}
 const {g,kind,i}=q,a=(now-q.begin)/1000,u=Math.max(0,a-.5),w=960,h=420;
 const paper='#f9dfac',ink='#213b46';
 if(q.cash){drawAtmCash(q,a);q.panel.querySelector('.comic-time').style.setProperty('--remaining',String(Math.max(0,1-a/(q.duration/1000))));return}
 if(q.atm&&a>=4.1){drawAtmAnger(q,a-4.1);q.panel.querySelector('.comic-time').style.setProperty('--remaining',String(Math.max(0,1-a/(q.duration/1000))));return}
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
 if(/^(passport-|drink-|verify-confusion|suica-win)/.test(kind)){
  drawAirportComic(q,a,u,card);q.panel.querySelector('.comic-time').style.setProperty('--remaining',String(Math.max(0,1-a/(q.duration/1000))));return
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
 q.panel.querySelector('.comic-time').style.setProperty('--remaining',String(Math.max(0,1-a/(q.duration/1000))));
}
function drawAirportComic(q,a,u,card){
 const {g,kind,i}=q,ink='#263b48',good=kind==='passport-good'||kind==='passport-verified'||kind==='passport-line'||kind==='suica-win';
 const bounce=Math.max(0,Math.sin(u*7))*24;
 function bubble(x,y,label,col='#fff1d2'){
  const w=Math.min(300,Math.max(58,label.length*12+20));round(g,x-w/2,y-31,w,43,12,col,ink,2);poly(g,[[x-9,y+10],[x+9,y+10],[x,y+23]],col,ink,1);txt(g,label,x,y-3,21,ink,850,'center')
 }
 function stars(x,y,n=24){
  for(let j=0;j<n;j++){const v=u-j*.055;if(v<0)continue;const ang=j*2.399;g.save();g.translate(clamp(x+Math.cos(ang)*v*100,12,948),clamp(y+Math.sin(ang)*v*75+v*v*18,16,410));g.rotate(v*4+j);g.fillStyle=['#eeb348','#ba514b','#65a28c','#5a8d98'][j%4];g.fillRect(-6,-3,12,6);g.restore()}
 }
 function officer(x,y,bow=0){
  g.save();g.translate(x,y);g.rotate(bow);round(g,-54,-119,108,119,14,'#496376',ink,4);
  poly(g,[[-24,-119],[0,-83],[24,-119]],'#f6e8cd',ink,2);poly(g,[[0,-113],[-8,-90],[0,-69],[8,-90]],'#a04840',ink,2);ellipse(g,0,-155,40,44,'#e7b891',ink,3);round(g,-44,-196,88,22,6,'#283f50',ink,3);round(g,-33,-215,66,23,4,'#40586a',ink,3);ellipse(g,0,-198,8,7,'#e8c879',ink,1);
  ellipse(g,-14,-155,3,4,ink);ellipse(g,14,-155,3,4,ink);line(g,[[-24,-164],[-8,-166]],ink,2);line(g,[[8,-166],[24,-164]],ink,2);
  if(good){g.beginPath();g.arc(0,-142,12,0,Math.PI);g.strokeStyle=ink;g.lineWidth=3;g.stroke()}else ellipse(g,0,-141,8,5,'#b66a58',ink,1);
  g.restore()
 }
 if(kind.startsWith('passport-')){
  round(g,567,81,331,274,12,'#bec9bb',ink,4);round(g,596,96,274,45,6,'#284955',ink,3);txt(g,'入国審査 · PASSPORT',733,126,21,'#fff2d6',850,'center');
  if(kind==='passport-verified'){drawPerson(g,people[0],735,319,1.14,0,false);round(g,682,109,106,23,5,'#40586a',ink,3);round(g,694,88,82,24,5,'#40586a',ink,3);ellipse(g,735,110,8,7,'#e8c879',ink,1)}else officer(736,314,good?Math.sin(u*3)*.14:Math.sin(u*10)*.05);
  round(g,545,299,374,60,8,'#a78962',ink,4);
  if(kind==='passport-line'||kind==='passport-line-wrong'||kind==='passport-toilet'||kind==='passport-transfer'){
   for(let j=0;j<5;j++){
    const dx=Math.sin(u*3+j*.6)*23,xx=90+j*94+(kind==='passport-transfer'?-u*40:dx);
    drawPerson(g,people[j],xx,348-bounce*.55,.76*people[j].scale,0,false);
   }
   if(kind==='passport-toilet')bubble(310,133,'🚻  WC  →');else if(kind==='passport-transfer')bubble(310,132,'← ODLETY');else bubble(290,126,good?'外国人  ✓':'日本人?!');
   if(good)stars(313,175);
  }else{
   const xx=267+(good?Math.sin(u*5)*10:Math.sin(u*12)*9);
   drawPerson(g,people[i],xx,348-bounce,1.15*people[i].scale,0,false);
   if(kind==='passport-good'||kind==='passport-verified'){
    const z=clamp(u*1.6,0,1);card(540-100*z,290,Math.sin(u*3)*.16,'#a94343','PAS');
    g.save();g.translate(447,235-Math.max(0,Math.sin(u*4))*80);g.rotate(Math.sin(u*4)*.3);round(g,-31,-45,62,49,10,'#753f3b',ink,4);round(g,-46,-6,92,18,4,'#bf5a4a',ink,3);g.restore();
    if(u>.75){stars(445,250);bubble(443,107,kind==='passport-verified'?'11 LET!':'WELCOME!','#f9d880');txt(g,'✓',438,310,64,'#2c865d',950,'center')}
   }else if(kind==='passport-bag'){
    round(g,323,295,91,55,12,'#c29b57',ink,3);
    for(let j=0;j<9;j++){let v=u-j*.095;if(v<0)continue;let x=363+v*(j%2?95:-52),y=300-v*(110+j*9)+v*v*68;txt(g,['🧦','🪥','🧸','📓','🍫'][j%5],x,Math.min(346,y),36,ink,800,'center')}
    bubble(437,102,'Tohle všechno?!');
   }else if(kind==='passport-schnitzel'){
    let x=325+Math.min(u*.8,1)*330,y=246-Math.sin(Math.min(1,u*.6)*Math.PI)*90;
    g.save();g.translate(x,y);g.rotate(u*2);ellipse(g,0,0,53,30,'#d7a348','#89532f',4);for(let j=0;j<11;j++)ellipse(g,Math.sin(j*3)*39,Math.cos(j*2)*18,4,3,'#9b682d');g.restore();
    line(g,[[765,241],[x+18,y-5]],'#9e6241',5);line(g,[[777,250],[x+20,y+9]],'#9e6241',5);bubble(434,105,'ITADAKIMASU?!');
   }else if(kind==='passport-wave'){
    for(let j=0;j<5;j++){let x=75+j*92;line(g,[[x,280],[x+30,245],[x+41+Math.sin(u*14+j)*22,211]],'#edbd90',11)}
    bubble(421,108,'こんにちは！');
   }else{bubble(435,105,'NO CHILD FARE!','#f8c7a6');g.save();g.translate(447,220);g.rotate(-.16+Math.sin(u*8)*.04);round(g,-71,-44,142,88,8,'#c54d3d',ink,4);txt(g,'×',0,28,82,'#fff2d6',950,'center');g.restore()}
  }
 }else{
  round(g,613,48,209,290,15,kind.startsWith('drink-')?'#ae5349':'#477d73',ink,5);
  round(g,628,61,179,49,7,'#294c56',ink,3);txt(g,kind.startsWith('drink-')?'HOT / COLD':'Suica',717,94,26,'#fff3d4',900,'center');
  round(g,635,126,164,92,7,'#d4dfba',ink,3);
  ellipse(g,680,156,9,7,ink);ellipse(g,751,156,9,7,ink);ellipse(g,716,181,11,good?5:10,'#8e4a42',ink,2);
  round(g,645,254,144,31,5,'#263b48',ink,3);line(g,[[659,269],[778,269]],'#b2c7af',4);
  if(kind==='verify-confusion'){
   for(let j=0;j<5;j++){drawPerson(g,people[j],89+j*104,347-Math.max(0,Math.sin(u*9+j))*8,.72*people[j].scale,0,false);bubble(89+j*104,132+38*(j%2),['何?!','KDE?','CO?!','PROČ?','JAK?'][j])}
   txt(g,'年齢確認',717,204,25,'#b0423a',950,'center');
  }else if(kind==='suica-win'){
   for(let j=0;j<S.suica;j++){let v=u-j*.16;if(v<0)continue;card(clamp(700-v*155,100,800),Math.min(341,267-v*140+v*v*67),v*2+j*.2)}
   for(let j=0;j<5;j++)drawPerson(g,people[j],83+j*102,347-Math.max(0,Math.sin(u*7+j))*22,.67*people[j].scale,0,false);
   stars(525,215);
  }else{
   drawPerson(g,people[i],273,348-bounce,1.15*people[i].scale,0,false);
   let v=Math.min(1,u*.8),x=695-v*315,y=262-Math.sin(v*Math.PI)*99;
   if(kind==='drink-coffee'){y=262-u*115+u*u*15;for(let j=0;j<9;j++)ellipse(g,x+Math.sin(j*2+u*5)*14,y+35+j*8,9+j*2,9+j,'#ffb34e88')}
   if(kind==='drink-soda'){for(let j=0;j<27;j++){let v=u-j*.055;if(v<0)continue;ellipse(g,clamp(x+Math.sin(j*3.1+v)*v*86,18,940),Math.max(20,y-v*88+j*4),10+j%5*4,10+j%5*4,'#8fdabe77','#3f9ca2',2)}}
   if(kind==='drink-tea'){for(let j=0;j<6;j++)line(g,[[x-20+j*8,y-28],[x-24+j*8+Math.sin(u*3+j)*12,y-56],[x-20+j*8,y-78]],'#ede7d2',6);bubble(390,117,'お茶 どうぞ！')}
   if(kind==='drink-mystery'&&u>.65){ellipse(g,x,y-47,32,28,'#ce6d72',ink,3);ellipse(g,x-10,y-52,4,5,ink);ellipse(g,x+10,y-52,4,5,ink);for(let j=0;j<8;j++){const f=(j-3.5)*12;line(g,[[x+f*.42,y-26],[x+f,y-11+Math.sin(u*10+j)*20],[x+f*1.6,y-3]],'#b65a69',8)}bubble(387,109,'こんにちは！')}
   g.save();g.translate(x,y);g.rotate(kind==='drink-coffee'?u*1.7:Math.sin(u*8)*.2);round(g,-21,-38,42,76,9,kind==='drink-tea'?'#6c9a55':kind==='drink-coffee'?'#8a543e':kind==='drink-soda'?'#a1cf65':'#c3a7d6',ink,3);ellipse(g,0,-34,18,5,'#cdd8ce',ink,2);txt(g,kind==='drink-tea'?'茶':kind==='drink-coffee'?'珈':kind==='drink-soda'?'瓜':'?',0,8,26,'#fff4d5',900,'center');g.restore();
  }
 }
}
function victoryFanfare(){
 const current=S;
 const melody=[523,659,784,1047,880,988,1047,1319,1175,1047,1568];
 melody.forEach((n,i)=>setTimeout(()=>{if(S===current&&S.stage===7){play(n,i===10?.85:.22,'triangle',.085);if(i%3===0)play(n/2,.45,'sine',.065)}},i*155));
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
  txt(c,'Všichni u cíle!',0,30,40,'#fff3d4',950,'center');c.restore();
 }
 if(a>2.5){
  const words=['Víc letadel ne!','Peníze přežily!','Já už neřídím.','Další level!','Konečně spolu!'];
  people.forEach((p,i)=>{let show=(Math.floor((a-2.5)/1.45)+i)%5===0;if(!show)return;let y=338+(i%2)*18;round(c,p.x-112,y-28,224,40,12,'#fff2d6','#273f46',2);poly(c,[[p.x-8,y+12],[p.x+8,y+12],[p.x,y+24]],'#fff2d6','#273f46',1);txt(c,words[i],p.x,y-3,20,'#243c46',850,'center')});
  round(c,369,626,542,57,9,'#173b48ef','#efd49d',2);
  txt(c,'5 cestovatelů  ·  5 karet  ·  5 místenek',640,650,21,'#fff0cf',850,'center');
  txt(c,'VÝPRAVA DOKONČENA',640,672,14,'#f4c27e',900,'center')
 }
}

// A normal successful cash transaction has no combat or chaos.
function atmComicBackdrop(g){
 g.fillStyle='#ddc49b';g.fillRect(0,0,960,420);
 if(art.hall?.naturalWidth){g.drawImage(art.hall,0,0,960,420);g.fillStyle='#f8e6bf22';g.fillRect(0,0,960,420)}
 round(g,0,350,960,70,2,'#b99b6f',null);
 for(let i=0;i<12;i++)line(g,[[i*87,350],[i*109-75,420]],'#896f50',1.5);
 line(g,[[0,350],[960,350]],'#614d40',3);
}
function atmComicBanknote(g,x,y,angle=0,scale=1){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 round(g,-39,-18,78,36,3,'#b8cdb2','#42665b',2);
 round(g,-35,-14,70,28,2,null,'#648270',1);
 ellipse(g,-23,0,8,11,'#779884','#42665b',1.3);
 txt(g,'10000',9,-2,14,'#335d50',900,'center');txt(g,'円',10,11,11,'#335d50',850,'center');
 g.restore()
}
function atmComicFriendly(g,x,base,a){
 const progress=Math.min(1,Math.max(0,(a-.35)/.8)),thanks=a>2.65;
 g.save();g.translate(x,base);g.rotate(thanks?Math.sin(Math.min(1,(a-2.65)/.85)*Math.PI)*.07:0);
 ellipse(g,0,4,91,9,'#263b4744');round(g,-83,-251,166,251,12,'#3b7779','#183b46',4);
 round(g,-72,-236,144,40,6,'#153e49','#203640',3);txt(g,'ATM',0,-209,30,'#f9e5b7',900,'center');
 round(g,-66,-180,132,90,7,'#c7e4c1','#203c46',3);
 if(thanks){line(g,[[-44,-149],[-30,-156],[-17,-148]],'#24424a',4);line(g,[[17,-148],[30,-156],[44,-149]],'#24424a',4)}
 else {ellipse(g,-27,-150,8,9,'#24424a');ellipse(g,27,-150,8,9,'#24424a');ellipse(g,-28,-152,2,2,'#fff6d5');ellipse(g,26,-152,2,2,'#fff6d5')}
 g.beginPath();g.arc(0,-137,10,0,Math.PI);g.lineWidth=3;g.strokeStyle='#24424a';g.stroke();
 txt(g,thanks?'ありがとう':'¥ 10 000',0,-105,17,'#32634e',900,'center');
 if(a<1.3){round(g,-47,-96,94,4,2,'#9fb7a5',null);round(g,-47,-96,Math.max(1,94*progress),4,2,'#3b9771',null)}
 round(g,-58,-77,116,17,5,'#162e38','#203c46',2);round(g,-51,-43,102,22,4,'#dec99a','#263b42',3);
 for(let i=0;i<5;i++)round(g,-43+i*19,-39,12,11,2,'#796c54',null);
 ellipse(g,60,-201,4,5,'#9be587');g.restore()
}
function drawAtmCash(q,a){
 const {g,i}=q;atmComicBackdrop(g);
 const machineX=682,base=348,person=people[i],x=408+Math.min(1,a/.7)*75-Math.max(0,Math.min(1,(a-2.7)/.7))*55;
 atmComicFriendly(g,machineX,base,a);
 // Cash physically emerges from the slot; the customer takes it and puts it away.
 g.save();
 if(a>=1.15&&a<1.95){
  const u=Math.min(1,(a-1.15)/.55);
  g.beginPath();g.rect(machineX-59,base-68,118,60);g.clip();
  atmComicBanknote(g,machineX,base-86+u*40,0,.92)
 }
 g.restore();
 const prev=person.flip;person.flip=1;drawPerson(g,person,x,base,person.scale*1.12,a<.7||a>2.7&&a<3.4?a*10+.01:.01,false);person.flip=prev;
 if(a>=1.95){
  const u=Math.min(1,(a-1.95)/.53),noteX=machineX+(x+63-machineX)*u,noteY=base-46-Math.sin(u*Math.PI)*18;
  if(a<2.8){
   line(g,[[x+22,base-108],[x+56,base-83],[noteX-24,noteY]],'#263b46',17);
   line(g,[[x+22,base-108],[x+56,base-83],[noteX-24,noteY]],person.shirt,13);
   atmComicBanknote(g,noteX,noteY,-.12*u,.93);
   ellipse(g,noteX-28,noteY+3,8,9,person.skin,'#263b46',2)
  }else if(a<3.12){atmComicBanknote(g,x+37,base-83+(a-2.8)*100,-.4,.85)}
 }
 round(g,278,15,404,58,8,'#143e49ed','#e5c27b',2);
 txt(g,a<1.15?'ZPRACOVÁVÁM VÝBĚR…':a<2.65?'¥ 10 000 · VYZVEDNĚTE HOTOVOST':'✓  ¥ 10 000 VYZVEDNUTO',480,51,25,a>=2.65?'#b8edb2':'#ffe6b4',950,'center');
 if(a>2.65){round(g,132,120,240,45,10,'#fff0ce','#28434a',2);txt(g,'„Arigató!“',252,149,23,'#28434a',850,'center')}
}
function drawAtmAnger(q,a){
 const {g,i}=q;atmComicBackdrop(g);
 const amount=Math.min(1,a/.65),jitter=Math.sin(a*38)*amount*6;
 g.save();g.translate(jitter,0);
 for(let j=0;j<20;j++){const ang=j*Math.PI/10;line(g,[[665+Math.cos(ang)*113,201+Math.sin(ang)*90],[665+Math.cos(ang)*620,201+Math.sin(ang)*460]],'#b84938'+(j%3?'30':'67'),j%3?4:9)}
 // Use exactly the same angry ATM drawing as the fighting arena.
 g.save();g.translate(650,350);g.scale(.95,.95);g.translate(-650,-ATM_ARENA.floor);
 const b={x:650,hp:215,max:215,face:-1,guard:false,walk:a*13,flash:0,stun:0,enraged:a>.65,attack:null};
 drawArcadeATM(g,{phase:'intro',time:a,b,p:{x:290}},a+3.4);
 g.restore();
 const person=people[i],prev=person.flip;person.flip=1;
 drawPerson(g,person,290-Math.min(1,a*2)*28,350-Math.abs(Math.sin(a*8))*13,person.scale*1.18,1.57,false);person.flip=prev;
 for(let j=0,k=0;j<5;j++){if(j===i)continue;const p=people[j];drawPerson(g,p,54+k++*53,351,.52*p.scale,0,false)}
 g.restore();
 round(g,259,13,440,64,7,'#9f3c2eee','#ffe2ad',3);
 txt(g,a<.63?'…?!':'TAK DOST!  もう！',479,53,a<.63?32:34,'#fff1c3',950,'center');
 if(a>.72){round(g,299,89,362,41,7,'#193d49f4','#f2ca86',2);txt(g,'Bankomat vyzývá na souboj!',480,116,20,'#fff1c3',900,'center')}
}
