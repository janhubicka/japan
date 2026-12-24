'use strict';
let atmBoss=null;
const bossKeys={a:'left',d:'right',w:'jump',s:'down',arrowleft:'left',arrowright:'right',arrowup:'jump',arrowdown:'down',j:'punch',k:'kick',l:'guard',i:'special',' ':'guard'};
const bossKeySlots=[['left','A','◀'],['right','D','▶'],['jump','W','SKOK'],['down','S','DŘEP'],['punch','J','ÚDER'],['kick','K','KOP'],['guard','L','KRYT'],['special','I','KIAI']];
function startAtmBoss(label,msg){
 if(atmBoss||comic||S.stage!==2||![1,2].includes(active))return;
 const modal=$('#modal'),dialog=modal.querySelector('.dialog');if(!dialog)return;
 const panel=document.createElement('section');panel.className='boss-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Souboj s rozzuřeným bankomatem');
 panel.innerHTML='<header class="boss-head"><div><small>成田空港 · BANKOMAT</small><strong>BITVA O JENY</strong></div><div class="boss-round">空手 · ARCADE</div></header><canvas width="960" height="500" aria-label="Bojová aréna Eva nebo Tomáš proti bankomatu"></canvas><div class="boss-instruct" role="status" aria-live="polite"></div><div class="boss-actions">'+bossKeySlots.map(([key,k,n])=>'<button data-move="'+key+'" aria-label="'+n+' ('+k+')"><kbd>'+k+'</kbd><span>'+n+'</span></button>').join('')+'</div><button class="boss-main">Do boje!</button>';
 dialog.hidden=true;modal.append(panel);dialogClose=false;$('#speech').classList.add('hidden');
 S.atmBossAttempts=(S.atmBossAttempts||0)+1;
 const seed=(S.atmBossAttempts*7919+Math.floor(Math.random()*65535))|0;
 atmBoss={panel,dialog,session:S,person:active,choice:label,message:msg,seed,duel:newAtmDuel(seed,active),last:performance.now(),signature:'',paused:false,keys:new Set(),touch:new Map()};
 for(const b of panel.querySelectorAll('[data-move]')){
  b.onpointerdown=e=>{if(!atmBoss||b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);atmBoss.touch.set(e.pointerId,b.dataset.move);bossInputSync()};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{if(!atmBoss)return;atmBoss.touch.delete(e.pointerId);bossInputSync()});
  b.onclick=e=>{if(e.detail===0&&atmBoss?.duel.phase==='fight'){atmPress(atmBoss.duel,b.dataset.move);atmRelease(atmBoss.duel,b.dataset.move)}};
 }
 panel.querySelector('.boss-main').onclick=bossMain;bossControls(true);panel.querySelector('.boss-main').focus();
}
function stopAtmBoss(){
 if(!atmBoss)return;const q=atmBoss;atmBoss=null;atmClear(q.duel);q.panel.remove();if(q.dialog.isConnected)q.dialog.hidden=false
}
function bossClear(){if(!atmBoss)return;atmBoss.keys.clear();atmBoss.touch.clear();atmClear(atmBoss.duel)}
function bossInputSync(){
 const q=atmBoss;if(!q)return;
 const pressed=new Set([...q.keys].map(k=>bossKeys[k]));for(const key of q.touch.values())pressed.add(key);
 for(const [key] of bossKeySlots){if(pressed.has(key))atmPress(q.duel,key);else atmRelease(q.duel,key)}
}
function bossMain(){
 const q=atmBoss;if(!q)return;const d=q.duel;
 if(q.paused){q.paused=false;q.last=performance.now();bossControls(true);return}
 if(d.phase==='intro'){atmStart(d);q.last=performance.now();bossControls(true);return}
 if(d.phase==='lost'){q.seed+=179;q.duel=newAtmDuel(q.seed,q.person);bossClear();atmStart(q.duel);q.last=performance.now();q.signature='';bossControls(true);return}
 if(d.phase==='won'&&d.time>=.9){
  S.atmBossWins=(S.atmBossWins||0)+1;stopAtmBoss();dialogClose=true;
  const m=$('#modal .msg');if(m)m.textContent='Bankomat se vzdal a hluboce uklonil. Zkuste to znovu – '+q.message;
  speak(people[q.person].name,'„A teď prosím normálně. Deset tisíc jenů.“',4700);
  q.dialog.querySelector('.choice')?.focus()
 }
}
function atmBossKey(e){
 const q=atmBoss;if(!q||$('#scenes').open)return false;
 const k=e.key.toLowerCase();
 if(k==='enter'){e.preventDefault();if(!e.repeat)bossMain();return true}
 if(k==='p'||k==='escape'){
  e.preventDefault();if(!e.repeat&&q.duel.phase==='fight'){q.paused=!q.paused;bossClear();bossControls(true)}return true
 }
 if(bossKeys[k]){
  e.preventDefault();if(q.duel.phase==='fight'&&!q.paused){q.keys.add(k);bossInputSync()}return true
 }
 return false
}
window.addEventListener('keyup',e=>{if(!atmBoss)return;const k=e.key.toLowerCase();if(bossKeys[k]){e.preventDefault();atmBoss.keys.delete(k);bossInputSync()}});
window.addEventListener('blur',()=>{if(atmBoss?.duel.phase==='fight'){atmBoss.paused=true;bossClear();bossControls(true)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&atmBoss?.duel.phase==='fight'){atmBoss.paused=true;bossClear();bossControls(true)}});
function bossControls(force=false){
 const q=atmBoss;if(!q)return;const d=q.duel,p=d.p,ready=p.meter>=60;
 const sig=[d.phase,q.paused,ready,d.b.enraged,d.phase==='won'&&d.time>=.9].join('|');
 if(force||q.signature!==sig){q.signature=sig;
  const text=q.panel.querySelector('.boss-instruct');
  text.textContent=q.paused?'Pauza · P / Enter pro pokračování':d.phase==='intro'?'Pohyb A D / šipky, W skok, S dřep. J úder, K kop, L kryt, I Kiai!':d.phase==='lost'?'Bankomat vyhrál. Odveta?':d.phase==='won'?'VÍTĚZSTVÍ! „Sumimasen!“ Bankomat se uklání.':d.b.enraged?'REŽIM BEZ LIMITU! Pozor na rychlejší výpady.':'Skákej přes mince, přikrč se pod účtenkou. Útoč zblízka!';
  const main=q.panel.querySelector('.boss-main');main.hidden=d.phase==='fight'&&!q.paused;main.disabled=d.phase==='won'&&d.time<.9;
  main.textContent=q.paused?'Pokračovat':d.phase==='lost'?'Odveta!':d.phase==='won'?'Zpět k bankomatu':'Do boje!';
  for(const b of q.panel.querySelectorAll('[data-move]')){b.disabled=d.phase!=='fight'||q.paused;b.classList.toggle('charged',b.dataset.move==='special'&&ready)}
 }
 for(const b of q.panel.querySelectorAll('[data-move]'))b.classList.toggle('held',!!d.held[b.dataset.move]);
}
const bossLerp=(a,b,t)=>a+(b-a)*t;
function bossLimb(g,points,col,width=18){
 line(g,points,'#182c35',width+5);line(g,points,col,width);
 line(g,points.map(([x,y])=>[x-2,y-2]),'#ffffff18',Math.max(2,width*.18));
}
function bossShoe(g,x,y,angle,col){
 g.save();g.translate(x,y);g.rotate(angle);round(g,-12,-12,33,18,6,col,'#1c3038',3);round(g,-12,-2,34,6,3,'#e1d5b9','#263742',1.8);g.restore()
}
function drawArcadeFighter(g,q,clock){
 const p=q.duel.p,person=people[q.person],a=p.attack,m=a&&ATM_STRIKES[a.kind],isAttack=!!a;
 let effort=a?Math.sin(Math.PI*Math.min(1,a.t/(m.wind+m.live+m.end))):0;
 let extension=a?(a.t<m.wind?a.t/m.wind:a.t<m.wind+m.live?1:Math.max(0,1-(a.t-m.wind-m.live)/m.end)):0;
 const stance=p.crouch?33:0,walk=Math.sin(p.walk),moving=(q.duel.held.left||q.duel.held.right)&&!p.stun;
 let y=ATM_ARENA.floor-p.y,lean=p.stun?-.20:p.guard?-.12:isAttack?.14*effort:0;
 if(q.duel.phase==='lost'){lean=-1.24;y-=8}else if(q.duel.phase==='won'){y-=Math.abs(Math.sin(q.duel.time*8))*9}
 ellipse(g,p.x,ATM_ARENA.floor+5,41-p.y*.07,9-p.y*.018,'#1329325b');
 g.save();g.translate(p.x,y);g.scale(p.face,1);g.rotate(lean);
 if(p.flash>0&&Math.floor(p.flash*45)%2&&p.stun>0)g.globalAlpha=.72;
 const bob=stance+(!isAttack&&moving?Math.abs(walk)*3:Math.sin(clock*5)*1.8);
 const hip=[-4,-75+bob],rearFoot=p.y>0?[-29,-15]:[-25+(moving?walk*18:0),-5],frontFoot=p.y>0?[25,-40]:[31-(moving?walk*18:0),-5];
 let rearKnee=[-28,-38+bob*.3],frontKnee=[29,-39+bob*.3],footAngle=0;
 if(a?.kind==='kick'){frontKnee=[35+38*extension,-52-bob*.35-17*extension];frontFoot[0]=33+98*extension;frontFoot[1]=-18-62*extension;footAngle=-.12*extension}
 if(a?.kind==='special'){frontFoot[0]+=extension*25;rearFoot[0]-=extension*25}
 bossLimb(g,[hip,rearKnee,rearFoot],person.pants,21);bossShoe(g,...rearFoot,0,person.style==='eva'?'#9c493e':'#547565');
 bossLimb(g,[hip,frontKnee,frontFoot],person.pants,24);bossShoe(g,...frontFoot,footAngle,person.style==='eva'?'#c16b57':'#739164');
 // Use the family's own illustrated profile sprite for face, hair, coat and backpack.
 // Jointed arms and legs provide real pose changes, instead of sliding a standing sprite.
 const mid=[74,214,345,479,614][q.person]*1983/700,atlas=art.cast;
 if(atlas?.naturalWidth){g.drawImage(atlas,mid-108,398,216,237,-60,-217+bob,123,136)}
 else{round(g,-34,-151+bob,68,81,12,person.shirt,'#243b46',4);ellipse(g,0,-184+bob,27,34,person.skin,'#243b46',3)}
 const shoulder=[14,-137+bob],rearShoulder=[-12,-140+bob];
 let rearElbow=[-22,-112+bob],rearHand=[10,-140+bob],elbow=[28,-104+bob],hand=[54,-130+bob];
 if(p.guard){elbow=[34,-136+bob];hand=[24,-185+bob];rearElbow=[2,-109+bob];rearHand=[41,-156+bob]}
 if(a?.kind==='punch'){elbow=[47+24*extension,-138+bob];hand=[59+76*extension,-141+bob]}
 if(a?.kind==='kick'){elbow=[13,-108+bob];hand=[-8,-127+bob];rearHand=[39,-147+bob]}
 if(a?.kind==='special'){elbow=[42+26*extension,-140+bob];hand=[64+85*extension,-141+bob];rearHand=[42+62*extension,-161+bob]}
 bossLimb(g,[rearShoulder,rearElbow,rearHand],person.shirt,17);ellipse(g,...rearHand,10,10,person.skin,'#24323b',3);
 bossLimb(g,[shoulder,elbow,hand],person.shirt,20);ellipse(g,...hand,12,11,person.skin,'#24323b',3);
 if(p.guard){g.strokeStyle='#c2fbf0b0';g.lineWidth=5;g.beginPath();g.arc(30,-134+bob,65,-.95,.95);g.stroke()}
 if(a?.kind==='kick'&&extension>.64)bossArc(g,55,-70,77,'#ffe5a0',effort);
 if(a?.kind==='special'&&extension>.5){bossArc(g,65,-137,104,'#ffd168',effort);bossArc(g,75,-137,130,'#f6f7bd',effort*.75)}
 g.restore()
}
function bossArc(g,x,y,r,color,alpha){g.save();g.globalAlpha=Math.max(.15,alpha);g.strokeStyle=color;g.lineWidth=8;g.beginPath();g.arc(x,y,r,-1.05,1.05);g.stroke();g.restore()}
function drawArcadeATM(g,d,clock){
 const b=d.b,a=b.attack,m=a&&ATM_ATTACKS[a.kind],wind=a&&a.t<a.wind,live=a&&a.t>=a.wind&&a.t<a.wind+a.live,charge=a?.kind==='charge',slam=a?.kind==='slam',won=d.phase==='won';
 const frac=wind?a.t/a.wind:live?1:0,ang=won?.32*Math.min(1,d.time):b.stun?-.10:b.guard?-.05:charge&&live?.22:wind?-.09*frac:Math.sin(clock*8)*.015;
 ellipse(g,b.x,ATM_ARENA.floor+7,83,12,'#172a3460');g.save();g.translate(b.x,ATM_ARENA.floor);g.scale(b.face,1);g.rotate(ang);
 const foot=Math.sin(b.walk)*12, body=won?Math.min(15,d.time*15):0;
 let left=[-102,-103],right=[111,-115],arm=[97,-126];
 if(wind){left=[-114,-140];right=slam?[63,-259-frac*10]:charge?[88,-97]:[95-40*frac,-148];arm=[102,-142]}
 if(live){right=slam?[153,-23]:charge?[159,-108]:a.kind==='glove'?[202,-143]:[124,-95];left=[-99,-140]}
 if(b.guard){left=[10,-138];right=[48,-111];arm=[103,-130]}
 if(won){left=[-58,-6];right=[58,-6]}
 // spring-loaded feet
 for(const [s,k] of [[-1,-foot],[1,foot]]){bossLimb(g,[[s*46,-22],[s*55+k*.48,-9],[s*71+k,0]],'#697579',15);round(g,s*71+k-24,-5,50,16,6,'#27515b','#172f3a',3)}
 // rear arm
 for(const [s,end] of [[-1,left],[1,right]]){
  const origin=[s*78,-134+body],mid=s<0?[-113,-137]:arm;
  bossLimb(g,[origin,mid,end],'#b2ac93',14);
  for(let n=1;n<5;n++){let u=n/5,x=bossLerp(mid[0],end[0],u),y=bossLerp(mid[1],end[1],u);ellipse(g,x,y,6,8,'#685c4d','#233743',1.4)}
  round(g,end[0]-25,end[1]-20,50,39,12,won?'#dca95e':b.enraged?'#be4831':'#a44f3c','#243a42',4);
  line(g,[[end[0]-11,end[1]-15],[end[0]-11,end[1]+6]],'#6c332b',2.4)
 }
 const shade=b.flash>0?'#ab8870':b.enraged?'#92604b':'#397c7c';
 poly(g,[[-87,-242],[-69,-258],[76,-258],[91,-242],[91,-6],[-87,-6]],'#263e48','#142834',4);
 round(g,-83,-246,166,232,11,shade,'#173442',4);
 round(g,-77,-237,154,40,5,'#132f3f','#102a34',3);g.save();g.scale(b.face,1);txt(g,'ATM',0,-209,31,'#fbe5b0',900,'center');g.restore();
 round(g,-67,-185,134,91,7,won?'#cee1ab':wind?'#ffcd79':b.enraged?'#ff907a':'#efaa8a','#153747',4);
 // screen face reads from either side; keep text and mouth upright under mirrored stance.
 if(won){line(g,[[-46,-149],[-30,-156],[-15,-148]],'#24424a',4);line(g,[[15,-148],[30,-156],[46,-149]],'#24424a',4);g.beginPath();g.arc(0,-126,11,0,Math.PI);g.lineWidth=4;g.strokeStyle='#203c43';g.stroke()}
 else{
  ellipse(g,-29,-148,13,13,'#fff7dd','#233740',2);ellipse(g,29,-148,13,13,'#fff7dd','#233740',2);ellipse(g,-24,-148,5,7,'#20343b');ellipse(g,34,-148,5,7,'#20343b');line(g,[[-49,-175],[-11,-159]],'#253942',5);line(g,[[11,-159],[49,-175]],'#253942',5);
  round(g,-23,-127,46,19,4,b.flash?'#142d37':'#742f2a','#293841',2);for(let i=-16;i<20;i+=12)line(g,[[i,-125],[i,-113]],'#fcddae',3)
 }
 round(g,-58,-81,116,17,5,'#163941','#102b36',3);round(g,-55,-46,110,23,4,'#dbbd85','#263b42',3);
 for(let i=0;i<5;i++)round(g,-47+i*19,-41,13,12,2,'#766650',null);
 if(!won){round(g,-24,-267,48,18,7,'#934332','#203a42',3);ellipse(g,0,-260,15,8,wind&&Math.sin(clock*26)>0?'#fff092':'#da5b3e');if(wind)for(let i=-1;i<=1;i++)line(g,[[i*18,-270],[i*26,-283]],'#e44d32',3)}
 if(b.guard){const high=b.guardKind==='punch';g.strokeStyle='#d3e6ee';g.lineWidth=6;g.beginPath();g.arc(50,high?-140:-75,64,-1.1,1.1);g.stroke();g.save();g.scale(b.face,1);txt(g,high?'KRYT ↑':'KRYT ↓',0,-280,16,'#f9efcc',900,'center');g.restore()}
 // Slam and charge have distinctive action streaks.
 if(live&&slam){bossArc(g,90,-28,88,'#f4cb70',.95);for(let i=0;i<5;i++)line(g,[[85+i*24,-10],[101+i*32,-33-i*5]],'#d9944a',4)}
 if(live&&charge)for(let i=0;i<5;i++)line(g,[[-110-i*12,-28-i*42],[-190-i*6,-24-i*42]],'#f6d78e',4);
 if(won){round(g,-30,-83,60,25,2,'#d7e5bf','#456b59',1.5);g.save();g.scale(b.face,1);txt(g,'¥',0,-65,22,'#476f53',900,'center');g.restore()}
 g.restore()
}
function drawBossProjectile(g,o,clock){
 const y=ATM_ARENA.floor-o.y;
 g.save();g.translate(o.x,y);if(o.kind==='coins'){
  for(let k=0;k<3;k++){ellipse(g,-Math.sign(o.v)*k*18,k%2?-8:1,13,13,'#f6cc5d','#8a6030',3);txt(g,'¥',-Math.sign(o.v)*k*18,6+(k%2?-8:1),15,'#875c2a',900,'center')}
 }else{g.rotate(clock*9);round(g,-29,-11,58,22,2,'#fff2d6','#6e6c62',2);for(let i=-17;i<12;i+=8)line(g,[[i,-6],[i,5]],'#898b80',1.5);txt(g,'¥',19,6,13,'#85613d',800,'center')}
 g.restore();line(g,[[o.x-Math.sign(o.v)*50,y],[o.x-Math.sign(o.v)*26,y]],'#f8e6ab9a',3)
}
function bossHealth(g,x,y,w,f,color,reverse=false){
 round(g,x-3,y-3,w+6,30,4,'#111f2a','#d2a563',2);round(g,x,y,w,24,2,'#66352e',null);
 const fill=w*f.hp/f.max;if(fill>0){round(g,reverse?x+w-fill:x,y,fill,24,2,color,null);g.fillStyle='#fffbda44';g.fillRect(reverse?x+w-fill:x,y+2,fill,6)}
 for(let i=1;i<5;i++)line(g,[[x+i*w/5,y],[x+i*w/5,y+24]],'#111e2960',1.8)
}
function bossBanner(g,heading,sub,y=114,color='#203e4a'){
 round(g,243,y,474,80,6,'#172b39f2','#f6cd78',3);
 txt(g,heading,480,y+35,32,'#ffe7ae',950,'center');txt(g,sub,480,y+60,14,'#e5d7b6',800,'center')
}
function drawAtmBoss(now){
 const q=atmBoss;if(!q)return;
 if(q.session!==S||S.stage!==2||!q.panel.isConnected){stopAtmBoss();return}
 const dt=(now-q.last)/1000;q.last=now;
 if($('#scenes').open){bossClear()}else if(!q.paused)atmTick(q.duel,dt);
 bossControls();
 const d=q.duel,p=d.p,b=d.b,g=q.panel.querySelector('canvas').getContext('2d'),clock=d.phase==='intro'?now/1000:d.total,w=960,h=500;
 g.clearRect(0,0,w,h);g.fillStyle='#e2c89b';g.fillRect(0,0,w,h);
 if(art.hall?.naturalWidth){g.drawImage(art.hall,0,0,w,h);g.fillStyle='#243f45aa';g.fillRect(0,0,w,115)}
 const floor=ATM_ARENA.floor;
 g.save();if(d.shake>0)g.translate(Math.sin(clock*170)*d.shake*.65,Math.cos(clock*130)*d.shake*.35);
 // Airport stage: floor tiles, rope barrier, family and spectators behind combatants.
 const blend=g.createLinearGradient(0,345,0,500);blend.addColorStop(0,'#c7a779');blend.addColorStop(1,'#85684e');g.fillStyle=blend;g.fillRect(-20,381,w+40,140);
 for(let i=-2;i<15;i++)line(g,[[480+(i-6)*55,381],[480+(i-6)*125,500]],'#735c49a0',1.4);
 for(const y of [404,436,477])line(g,[[-10,y],[970,y]],'#6f58458a',1.4);
 line(g,[[-10,floor+20],[970,floor+20]],'#ecce91',2);
 round(g,48,137,123,50,6,'#173b4cd9','#d9be82',2);txt(g,'到着ロビー',109,158,17,'#ffe8b5',900,'center');txt(g,'NARITA · ARRIVAL',109,176,10,'#bcd3ca',750,'center');
 for(let i=0,j=0;i<5;i++){if(i===q.person)continue;const x=390+j++*55,person=people[i],cheer=p.combo>=2||d.phase==='won';drawPerson(g,person,x,380-(cheer?Math.abs(Math.sin(clock*10+i))*11:0),person.scale*.60,0,false)}
 for(let i=0;i<6;i++){const x=310+i*65;line(g,[[x,354],[x,391]],'#6c6050',5);ellipse(g,x,353,6,6,'#cabb95','#6b6053',1.5);if(i<5)line(g,[[x+5,361],[x+60,361]],'#b55c48',3)}
 if(d.b.enraged){g.save();g.globalAlpha=.20;for(let i=0;i<18;i++){let a=i*Math.PI/9+clock*.12;line(g,[[b.x+Math.cos(a)*110,290+Math.sin(a)*100],[b.x+Math.cos(a)*530,290+Math.sin(a)*420]],'#b83a2e',i%3?5:12)}g.restore()}
 for(const o of d.projectiles)drawBossProjectile(g,o,clock);
 // Render nearer fighter last: both have genuine spatial position, no scripted slots.
 drawArcadeATM(g,d,clock);drawArcadeFighter(g,q,clock);
 for(const e of d.effects){
  if(e.kind==='won'||e.kind==='lost')continue;g.save();g.globalAlpha=Math.max(0,1-e.age/1.02);
  const x=e.x,y=e.y-e.age*46,rad=(e.kind==='special'?70:40)*(1+e.age*.6),pts=[];
  if(e.kind!=='rage'){for(let i=0;i<16;i++){const a=i*Math.PI/8,r=rad*(i%2?.44:1);pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.77])}poly(g,pts,e.kind==='block'?'#b4e9dc':'#ffe6a1','#b75b38',2.4)}
  txt(g,e.label,x,y+5,e.label.length>8?22:30,e.kind==='block'?'#205751':'#9d362c',950,'center');g.restore();
 }
 if(b.attack&&b.attack.t<b.attack.wind){const a=b.attack,m=ATM_ATTACKS[a.kind],bx=atmClamp(b.x,145,815),y=125;
  round(g,bx-117,y,234,37,5,'#943d30e9','#ffe0a2',2);txt(g,m.name,bx,y+24,18,'#fff1c8',950,'center');
 }
 if(d.phase==='won'){for(let i=0;i<22;i++){let x=b.x+(i%7-3)*d.time*35+Math.sin(i)*28,y=160+(i*39+d.time*126)%260;g.save();g.translate(x,y);g.rotate(i+d.time);round(g,-15,-6,30,12,2,i%2?'#c6d6a0':'#f1dea5','#55755c',1);txt(g,'¥',0,4,10,'#466b54',850,'center');g.restore()}}
 g.restore();
 // Arcade HUD independent of camera shake.
 round(g,14,10,389,86,6,'#142d3dea','#c6a066',2);round(g,557,10,389,86,6,'#142d3dea','#c6a066',2);
 txt(g,people[q.person].name.toUpperCase(),27,33,20,'#fff2ce',950);txt(g,'ROZČÍLENÝ ATM',933,33,20,b.enraged?'#ff9970':'#fff2ce',950,'right');
 bossHealth(g,29,44,359,p,'#81c4a0');bossHealth(g,572,44,359,b,b.enraged?'#e65337':'#e59654',true);
 txt(g,Math.ceil(p.hp)+' / 100',30,86,12,'#e8e1c0',800);txt(g,Math.ceil(b.hp)+' / '+b.max,931,86,12,'#e8e1c0',800,'right');
 round(g,418,12,124,80,7,'#ba8144','#302f2e',3);txt(g,'ČAS',480,33,12,'#2b363b',900,'center');txt(g,String(Math.ceil(d.remaining)).padStart(2,'0'),480,78,43,d.remaining<10?'#811e1c':'#fff0c8',950,'center');
 round(g,20,461,258,23,4,'#192e39','#cdae73',2);round(g,23,464,252*p.meter/100,17,2,p.meter>=60?'#ffda79':'#62b9b7',null);
 txt(g,'KIAI · '+Math.floor(p.meter)+'%',149,477,14,p.meter>=60?'#1e2d38':'#fff3d4',900,'center');
 if(p.combo>=2&&p.comboTime>0)txt(g,p.combo+'× KOMBO',940,478,21,'#ffe0a3',950,'right');
 if(d.remarkTime>0&&d.phase==='fight')txt(g,d.remark,480,111,19,'#ffecb3',950,'center');
 if(d.phase==='intro')bossBanner(g,'BANKOMAT vs. '+people[q.person].name.toUpperCase(),'„'+q.choice+'“?!  •  '+(q.person===1?'Rychlé nohy.':'Silnější zásahy.'),105);
 else if(d.phase==='won')bossBanner(g,'勝利!  JENY ZACHRÁNĚNY','„SUMIMASEN! Už nikdy nepřevádím milion!“',125);
 else if(d.phase==='lost')bossBanner(g,'BANKOMAT VÍTĚZÍ',d.remaining<=0?'Čas vypršel.':'„Váš výběr byl rozhodně zamítnut.“',125);
 else if(q.paused)bossBanner(g,'PAUZA','Pokračuj klávesou P nebo Enter.',125);
}
