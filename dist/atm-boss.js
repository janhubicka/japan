'use strict';
let atmBoss=null;
const bossKeys={a:'dodge',s:'block',j:'punch',k:'kick',arrowleft:'dodge',arrowdown:'block',arrowup:'punch',arrowright:'kick'};
function startAtmBoss(label,msg){
 if(atmBoss||comic||S.stage!==2||![1,2].includes(active))return;
 const modal=$('#modal'),dialog=modal.querySelector('.dialog');if(!dialog)return;
 const panel=document.createElement('section');panel.className='boss-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Souboj s rozzuřeným bankomatem');
 panel.innerHTML='<header class="boss-head"><div><small>成田空港 · BANKOMAT</small><strong>FINÁLNÍ BOSS: ATM</strong></div><div class="boss-round">空手 · KARATE</div></header><canvas width="960" height="420" aria-label="Karate souboj s bankomatem"></canvas><div class="boss-instruct" role="status" aria-live="polite"></div><div class="boss-actions"><button data-move="dodge"><kbd>A</kbd> ÚHYB</button><button data-move="block"><kbd>S</kbd> KRYT</button><button data-move="punch"><kbd>J</kbd> ÚDER</button><button data-move="kick"><kbd>K</kbd> KOP</button></div><button class="boss-main">Do boje!</button>';
 dialog.hidden=true;modal.append(panel);dialogClose=false;$('#speech').classList.add('hidden');
 S.atmBossAttempts=(S.atmBossAttempts||0)+1;
 const seed=(S.atmBossAttempts*3+Math.floor(Math.random()*8))%32;
 atmBoss={panel,dialog,session:S,person:active,choice:label,message:msg,seed,duel:newAtmDuel(seed),last:performance.now(),signature:''};
 panel.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>bossInput(b.dataset.move));
 panel.querySelector('.boss-main').onclick=bossMain;bossControls(true);panel.querySelector('.boss-main').focus();
}
function stopAtmBoss(){
 if(!atmBoss)return;const q=atmBoss;atmBoss=null;q.panel.remove();if(q.dialog.isConnected)q.dialog.hidden=false
}
function bossMain(){
 const q=atmBoss;if(!q)return;const d=q.duel;
 if(d.phase==='intro'){atmStart(d);q.last=performance.now();bossControls(true);return}
 if(d.phase==='lost'){q.seed=(q.seed+5)%32;q.duel=newAtmDuel(q.seed);atmStart(q.duel);q.last=performance.now();q.signature='';bossControls(true);return}
 if(d.phase==='won'&&d.time>=1.05){
  S.atmBossWins=(S.atmBossWins||0)+1;stopAtmBoss();dialogClose=true;
  const m=$('#modal .msg');if(m)m.textContent='Bankomat se uklonil. Zkuste to znovu – '+q.message;
  speak(people[q.person].name,'„A teď prosím normálně. Deset tisíc jenů.“',4700);
  q.dialog.querySelector('.choice')?.focus()
 }
}
function bossInput(move){
 const q=atmBoss;if(!q||$('#scenes').open)return;atmMove(q.duel,move);bossControls(true)
}
function atmBossKey(e){
 if(!atmBoss)return false;
 if($('#scenes').open)return false;
 const k=e.key.toLowerCase();if(bossKeys[k]){e.preventDefault();if(!e.repeat)bossInput(bossKeys[k]);return true}
 if(e.key==='Escape'){e.preventDefault();return true}
 if((k==='enter'||k===' ')&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!e.repeat)bossMain();return true
 }
 return false
}
function bossControls(force=false){
 const q=atmBoss;if(!q)return;const d=q.duel,ready=atmReady(d),expected=atmExpected(d);
 const k=[d.phase,ready,expected,d.remark,d.phase==='won'&&d.time>=1.05].join('|');if(!force&&q.signature===k)return;q.signature=k;
 const text=q.panel.querySelector('.boss-instruct');
 if(d.phase==='intro')text.textContent=people[q.person].name+' vs. ATM! Čekej na TEĎ, zvol správný kryt nebo úhyb a potom kontruj úderem či kopem.';
 else if(d.phase==='lost')text.textContent='„Nedovolím vám výběr!“ Bankomat vyhrál. Zkus souboj znovu.';
 else if(d.phase==='won')text.textContent='VÍTĚZSTVÍ! Automat se uklání: „Sumimasen! Omlouvám se!“';
 else if(d.phase==='recover')text.textContent=d.remark;
 else text.textContent=(ready?'TEĎ! ':'PŘIPRAV SE… ')+d.remark;
 text.classList.toggle('ready',ready);
 for(const b of q.panel.querySelectorAll('[data-move]')){
  b.disabled=!['warning','counter'].includes(d.phase);
  b.classList.toggle('target',ready&&b.dataset.move===expected);b.classList.toggle('prepare',!ready&&b.dataset.move===expected);
 }
 const main=q.panel.querySelector('.boss-main');main.hidden=!['intro','lost','won'].includes(d.phase);main.disabled=d.phase==='won'&&d.time<1.05;
 main.textContent=d.phase==='lost'?'Odveta!':d.phase==='won'?'Zpět k bankomatu':'Do boje!';
}
function drawBossMachine(g,x,y,d,clock){
 const phase=d.phase,attack=d.attack?.id,energy=phase==='warning'?d.time/d.duration:0,age=d.effect?d.total-d.effect.at:9,hit=(d.effect?.kind==='kick'||d.effect?.kind==='punch')&&age<.6,won=phase==='won';
 const lean=won?Math.min(.30,d.time*.22):hit?Math.sin(age*20)*Math.max(0,.15-age*.22):Math.sin(clock*9)*.018*(1+energy);
 g.save();g.translate(x,y);g.rotate(lean);
 ellipse(g,0,9,112,13,'#192a393b');
 let left=[-118,-100],right=[116,-106];
 if(phase==='warning'){
  const wind=Math.sin(energy*Math.PI)*32,reach=Math.max(0,(energy-.37)/.63);
  if(attack==='glove'||attack==='coins')left=[-128-wind-reach*100,-92-reach*21];
  else left=[-132-wind-reach*105,-158+reach*41];
  right=[135+wind,-140+Math.sin(clock*7)*9]
 }else if(phase==='counter'){left=[-105,-25];right=[118,-30]}
 if(won){left=[-50,10];right=[56,10]}
 // telescoping arms, comic gloves, tiny spring feet
 for(const [side,p] of [[-1,left],[1,right]]){
  let a=[side*84,-122],mid=[side*116,-145+Math.sin(clock*6+side)*15];line(g,[a,mid,p],'#173a46',20);line(g,[a,mid,p],'#ad9c78',13);for(let z=0;z<3;z++){let u=(z+1)/4,xx=mid[0]+(p[0]-mid[0])*u,yy=mid[1]+(p[1]-mid[1])*u;ellipse(g,xx,yy,7,9,'#806d59','#283e47',1.8)}round(g,p[0]-23,p[1]-17,46,35,13,won?'#e1ba76':'#ac4e3e','#263a40',3);line(g,[[p[0]-9,p[1]-12],[p[0]-9,p[1]+6]],'#7c342d',2)
 }
 for(const s of [-1,1]){line(g,[[s*48,-17],[s*52,11],[s*73,12]],'#283b44',17);round(g,s*62-26,3,52,15,7,'#3b5f62','#203944',3)}
 round(g,-95,-245,190,245,17,hit?'#9b6150':'#397679','#173b45',5);
 round(g,-80,-230,160,50,8,'#143c4b','#1c3238',3);txt(g,'ATM',0,-199,33,'#f9d99d',900,'center');if(!won){round(g,-22,-260,44,16,6,'#a24e35','#203a42',3);ellipse(g,0,-254,13,7,phase==='warning'&&Math.sin(clock*18)>0?'#ffcf6a':'#d36245');if(phase==='warning'){for(let i=-1;i<=1;i++)line(g,[[i*17,-264],[i*26,-276]],'#b84b38',2.7)}}
 round(g,-73,-168,146,91,9,won?'#c2dfb6':phase==='counter'?'#f7d16b':'#f1a984','#203b45',4);
 if(won){line(g,[[-42,-137],[-27,-144],[-14,-135]],'#203c43',4);line(g,[[14,-135],[27,-144],[42,-137]],'#203c43',4);g.beginPath();g.arc(0,-122,10,0,Math.PI);g.lineWidth=3;g.strokeStyle='#203c43';g.stroke();}
 else{ellipse(g,-29,-136,12,10,'#fff7dd','#233740',2);ellipse(g,29,-136,12,10,'#fff7dd','#233740',2);ellipse(g,-32,-136,5,6,'#213d46');ellipse(g,26,-136,5,6,'#213d46');line(g,[[-49,-158],[-14,-146]],'#233740',5);line(g,[[14,-146],[49,-158]],'#233740',5);round(g,-20,-113,40,18,4,hit?'#172b39':'#7e302b','#243b42',2);for(let i=-13;i<20;i+=12)line(g,[[i,-111],[i,-103]],'#f6e2af',3)}
 round(g,-61,-67,122,16,5,'#183b43','#203644',3);round(g,-54,-35,108,23,4,'#dec78b','#233a46',3);for(let i=0;i<5;i++)round(g,-44+i*19,-30,13,11,2,'#766a56',null);
 if(phase==='counter'){const hx=d.attack.weak==='punch'?0:25,hy=d.attack.weak==='punch'?-125:-31;ellipse(g,hx,hy,45+Math.sin(clock*15)*4,34,null,'#fff6bb',5);txt(g,d.attack.weak==='punch'?'上':'下',hx,hy+7,27,'#273b3e',950,'center')}
 if(phase==='warning'&&attack==='receipt'){for(let i=0;i<5;i++){let xx=-100-i*19-energy*57,yy=-77+i*3+Math.sin(i+clock*10)*10;round(g,xx,yy,24,12,2,'#fff6df','#aa906a',1);line(g,[[xx+5,yy+4],[xx+19,yy+4]],'#9a8570',1)}}
 if(phase==='warning'&&attack==='coins'){for(let i=0;i<5;i++){let xx=-109-energy*(35+i*14),yy=-75-i*20+Math.sin(clock*9+i)*10;ellipse(g,xx,yy,11,10,'#f3bf52','#825b2c',2);txt(g,'¥',xx,yy+5,13,'#855a2a',800,'center')}}
 if(phase==='warning'&&attack==='card'){g.save();g.translate(-150-energy*55,-145);g.rotate(clock*7);round(g,-22,-12,44,24,3,'#e6d9ac','#293d47',2);txt(g,'ATM',0,4,10,'#293d47',800,'center');g.restore()}
 if(won){round(g,-34,-63,68,26,2,'#d7e5bf','#456b59',1.5);txt(g,'¥',0,-44,23,'#50745b',900,'center')}
 if(d.phase==='lost'){txt(g,'拒否',0,-258,28,'#b44338',900,'center')}
 g.restore()
}
function drawBossPlayer(g,q,x,y,clock){
 const d=q.duel,e=d.effect,age=e?d.total-e.at:9,anim=age<.65?Math.sin(Math.PI*Math.min(1,age/.65)):0,move=e?.kind,person=people[q.person];
 let dx=0,dy=0,rot=0;if(move==='dodge'){dx=-75*anim;dy=20*anim;rot=-.24*anim}else if(move==='hurt'){dx=-47*anim;rot=-.27*anim}else if(move==='punch'||move==='kick'){dx=140*anim;dy=move==='kick'?-17*anim:0;rot=.13*anim}
 if(d.phase==='won'){dy=-Math.abs(Math.sin(d.time*9))*14;rot=-.06*Math.sin(d.time*5)}
 g.save();g.translate(x+dx,y+dy);g.rotate(rot);const old=person.flip;person.flip=1;drawPerson(g,person,0,0,person.scale*1.23,1.57+anim*1.3+Math.sin(clock*3)*.06,false);person.flip=old;
 if(anim>.03){
  const skin=person.skin,coat=person.shirt,pants=person.pants;
  if(move==='punch'){line(g,[[21,-111],[48+35*anim,-118],[87+90*anim,-134]],'#1b3444',23);line(g,[[21,-111],[48+35*anim,-118],[87+90*anim,-134]],coat,17);ellipse(g,87+90*anim,-134,14,12,skin,'#253943',2)}
  if(move==='kick'){line(g,[[5,-65],[48+51*anim,-77],[85+96*anim,-97]],'#233746',24);line(g,[[5,-65],[48+51*anim,-77],[85+96*anim,-97]],pants,18);round(g,78+96*anim,-108,32,20,7,'#243643','#172936',2)}
  if(move==='block'){line(g,[[17,-104],[45,-123],[22,-155]],'#263b46',23);line(g,[[17,-104],[45,-123],[22,-155]],coat,16);ellipse(g,22,-155,11,10,skin,'#263b46',2);g.strokeStyle='#ffdf86';g.lineWidth=6;g.beginPath();g.arc(37,-107,62,-1.3,1.3);g.stroke()}
 }
 g.restore()
}
function drawAtmBoss(now){
 const q=atmBoss;if(!q)return;
 if(q.session!==S||S.stage!==2||!q.panel.isConnected){stopAtmBoss();return}
 const dt=Math.max(0,(now-q.last)/1000);q.last=now;if(!$('#scenes').open)atmTick(q.duel,dt);bossControls();
 const d=q.duel,g=q.panel.querySelector('canvas').getContext('2d'),clock=d.total+(d.phase==='intro'?now/1000:0),w=960,h=420;
 g.clearRect(0,0,w,h);g.fillStyle='#edd2a0';g.fillRect(0,0,w,h);
 // Stylized ukiyo-e airport arena: original hall backdrop under heroic action strokes.
 if(art.hall?.naturalWidth){g.save();g.globalAlpha=.27;g.drawImage(art.hall,0,0,w,h);g.restore()}
 const burst=d.phase==='warning'||d.phase==='counter';g.save();g.globalAlpha=burst?.25:.12;for(let i=0;i<28;i++){const a=i*Math.PI/14+clock*.039;line(g,[[665+Math.cos(a)*165,210+Math.sin(a)*112],[665+Math.cos(a)*880,210+Math.sin(a)*560]],i%2?'#b74936':'#253c45',i%3?3:12)}g.restore();
 round(g,0,354,w,66,2,'#c7ab7c',null);for(let j=0;j<12;j++)line(g,[[j*87,354],[j*103-72,420]],'#9f8766',1.5);line(g,[[0,354],[960,354]],'#263d48',3);
 for(let i=0;i<5;i++){if(i===q.person)continue;const x=24+i*36,person=people[i],age=d.effect?d.total-d.effect.at:9,cheer=d.phase==='won'||(age<.6&&['punch','kick'].includes(d.effect?.kind));drawPerson(g,person,x,348-(cheer?Math.abs(Math.sin(clock*11+i))*11:0),person.scale*.39,0,false)}
 const baseY=351;drawBossMachine(g,736,baseY,d,clock);drawBossPlayer(g,q,270,baseY,clock);
 // HUD: health/stamina is separate from boss rage.
 round(g,20,12,376,68,8,'#193b48','#edc47a',2);txt(g,people[q.person].name.toUpperCase()+' · VÝDRŽ',35,35,15,'#fae3b2',900);
 for(let i=0;i<3;i++){round(g,35+i*111,45,103,23,4,i<d.stamina?'#6da887':'#5c5960','#193744',2);}
 round(g,564,12,376,68,8,'#193b48','#edc47a',2);txt(g,'ATM · VZTEK',579,35,15,'#fae3b2',900);for(let i=0;i<ATM_BOSS_HP;i++)round(g,579+i*70,45,64,23,4,i<ATM_BOSS_HP-d.hits?'#ca6543':'#596269','#193744',2);
 round(g,413,19,134,48,9,'#d89d4c','#2b3c44',2);txt(g,d.hits+'/'+ATM_BOSS_HP,480,51,25,'#173443',900,'center');
 if(d.phase==='intro'){round(g,357,86,255,68,8,'#1b3c49ee','#f5cd80',2);txt(g,'ATM SE ROZČÍLIL!',484,114,20,'#ffe0a2',900,'center');txt(g,'„'+q.choice+'“?!',484,139,15,'#fff0c8',800,'center')}
 if(d.phase==='warning'||d.phase==='counter'){
  const ready=atmReady(d),expected=atmExpected(d),label=ATM_MOVES[expected],prog=Math.min(1,d.time/d.duration);
  round(g,357,88,255,68,7,ready?'#296553':'#1c3e4c','#f0c370',2.4);
  txt(g,(ready?'TEĎ!  ':'PŘIPRAV SE  ')+label,484,117,ready?24:17,'#fff0c5',950,'center');txt(g,d.phase==='warning'?d.attack.name:d.attack.weak==='punch'?'Horní slabé místo':'Dolní slabé místo',484,139,14,'#f5e4bd',700,'center');
  const start=d.phase==='warning'?.37:.12/d.duration;
  round(g,361,162,247,10,5,'#564e44',null);round(g,361+247*start,162,247*(1-start),10,5,'#85bd8b',null);line(g,[[361+247*prog,158],[361+247*prog,176]],'#fff9e8',4)
 }
 const age=d.effect?d.total-d.effect.at:9;if(age<.7&&d.effect){
  const hit=['punch','kick'].includes(d.effect.kind),x=hit?586:377,y=hit?224:255;
  if(hit){let pts=[];for(let i=0;i<18;i++){const a=i*Math.PI/9,r=(i%2?34:66)*(1+age*.9);pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.69])}poly(g,pts,'#ffe3a2','#af5138',3);}
  txt(g,hit?'KIAI!':d.effect.kind==='hurt'?'AU!':ATM_MOVES[d.effect.kind]+'!',x,y+5,hit?31:23,hit?'#b74532':'#23464d',950,'center')
 }
 if(d.phase==='warning')txt(g,d.attack.quip,790,102,15,'#a64435',900,'center');
 if(d.phase==='won'){
  for(let i=0;i<26;i++){let xx=736+(i%7-3)*d.time*35+Math.sin(i)*28,yy=130+((i*39+d.time*126)%220);g.save();g.translate(xx,yy);g.rotate(i+d.time);round(g,-15,-6,30,12,2,i%2?'#c6d6a0':'#f1dea5','#55755c',1);txt(g,'¥',0,4,10,'#466b54',850,'center');g.restore()}
  round(g,225,90,510,62,9,'#275e50','#ffdfa0',3);txt(g,'勝利!  BANKOMAT ZKROCEN!',480,127,28,'#ffeab1',950,'center')
 }
 if(d.phase==='lost'){round(g,280,110,400,64,9,'#853b35','#ffce82',3);txt(g,'BANKOMAT VÍTĚZÍ!',480,149,28,'#ffeac4',950,'center')}
}
