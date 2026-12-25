'use strict';
let atmBoss=null;
const bossKeys={a:'left',d:'right',w:'jump',s:'down',arrowleft:'left',arrowright:'right',arrowup:'jump',arrowdown:'down',j:'punch',k:'kick',l:'guard',i:'special',' ':'guard'};
const bossKeySlots=[['left','A','◀'],['right','D','▶'],['jump','W','SKOK'],['down','S','DŘEP'],['punch','J','ÚDER'],['kick','K','KOP'],['guard','L','KRYT'],['special','I','KIAI']];
const bossFearQuotes=[
 ['„Tohle v učebnici nebylo!“','„Já jsem jen tlumočník!“'],
 ['„Raději zaplatím kartou!“','„Tohle není běžný poplatek!“'],
 ['„Má jenom kovové pěsti?“','„Dlužím mu snad něco?“'],
 ['„Honzo, překládej RUN!“','„To je minimálně level 99!“'],
 ['„Já chci radši automat na pití!“','„Mami, on má ruce!“']
];
function startAtmBoss(label,msg){
 if(atmBoss||comic||S.stage!==2||![1,2].includes(active))return;
 const modal=$('#modal'),dialog=modal.querySelector('.dialog');if(!dialog)return;
 const party=typeof partyMode!=='undefined'&&partyMode;const partyLabels={punch:'Q',kick:'E',guard:'R',special:'C'};const panel=document.createElement('section');panel.className='boss-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Souboj s rozzuřeným bankomatem');
 panel.innerHTML='<header class="boss-head"><div><small>成田空港 · BANKOMAT</small><strong>BITVA O JENY</strong></div><div class="boss-round">空手 · ARCADE</div></header><canvas width="960" height="500" aria-label="Bojová aréna rodiny proti bankomatu"></canvas><div class="boss-instruct" role="status" aria-live="polite"></div><div class="boss-actions">'+bossKeySlots.map(([key,k,n])=>{if(party)k=partyLabels[key]||k;return '<button data-move="'+key+'" aria-label="'+n+' ('+k+')"><kbd>'+k+'</kbd><span>'+n+'</span></button>'}).join('')+'</div><div class="boss-roster" hidden aria-label="Vyber dalšího bojovníka">'+people.map((p,i)=>'<button data-fighter="'+i+'" aria-label="'+p.name+' – '+ATM_FIGHTERS[i].tag+'"><span><kbd>'+(i+1)+'</kbd> '+p.name+'</span><small>'+ATM_FIGHTERS[i].tag+'</small></button>').join('')+'</div><button class="boss-main">Do boje!</button>';
 dialog.hidden=true;modal.append(panel);dialogClose=false;$('#speech').classList.add('hidden');
 S.atmBossAttempts=(S.atmBossAttempts||0)+1;
 const seed=(S.atmBossAttempts*7919+Math.floor(Math.random()*65535))|0;
 atmBoss={panel,dialog,session:S,person:active,customer:active,round:1,losses:[],choice:label,message:msg,seed,duel:newAtmDuel(seed,active,typeof partyMode!=='undefined'&&partyMode),last:performance.now(),signature:'',paused:false,keys:new Set(),touch:new Map()};
 for(const b of panel.querySelectorAll('[data-move]')){
  b.onpointerdown=e=>{if(!atmBoss||b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);atmBoss.touch.set(e.pointerId,b.dataset.move);bossInputSync()};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{if(!atmBoss)return;atmBoss.touch.delete(e.pointerId);bossInputSync()});
  b.onclick=e=>{if(e.detail===0&&atmBoss?.duel.phase==='fight'){atmPress(atmBoss.duel,b.dataset.move);atmRelease(atmBoss.duel,b.dataset.move)}};
 }
 for(const b of panel.querySelectorAll('[data-fighter]'))b.onclick=()=>bossSelect(Number(b.dataset.fighter));
 // The large illustrated cards are also actionable, on mouse and touch.
 panel.querySelector('canvas').addEventListener('pointerup',e=>{
  if(!atmBoss||!atmRosterReady(atmBoss.duel))return;
  const r=e.currentTarget.getBoundingClientRect(),scale=Math.min(r.width/960,r.height/500);
  const x=(e.clientX-r.left-(r.width-960*scale)/2)/scale,y=(e.clientY-r.top-(r.height-500*scale)/2)/scale;
  const id=Math.floor(x/192);
  if(id>=0&&id<5&&y>=101&&y<=484&&Math.abs(x-(96+id*192))<=88)bossSelect(id)
 });
 if(atmBoss.duel.humanBoss&&typeof partyTouchButton==='function'){const controls=document.createElement('div');controls.className='party-p2-controls';panel.querySelector('.boss-actions').after(controls);for(const [label,key] of [['J ◀','left'],['L ▶','right'],['U · Razítko','x'],['O · Převod','y'],['P · Mince','b'],['N · Účtenka','a'],['H · Kryt','lb'],['M · Storno','rb']])partyTouchButton(controls,label,key)}
 S.atmFightMusic=true;music.sync();karateAudio.sync();
 panel.querySelector('.boss-main').onclick=bossMain;bossControls(true);panel.querySelector('.boss-main').focus();
}
function stopAtmBoss(){
 if(!atmBoss)return;const q=atmBoss;atmBoss=null;S.atmFightMusic=false;karateAudio.exit();music.sync();atmClear(q.duel);q.panel.remove();if(q.dialog.isConnected)q.dialog.hidden=false
}
function bossClear(){if(!atmBoss)return;atmBoss.keys.clear();atmBoss.touch.clear();atmClear(atmBoss.duel)}
function bossInputSync(){
 const q=atmBoss;if(!q)return;
 const pressed=new Set([...q.keys].map(k=>bossKeys[k]));for(const key of q.touch.values())pressed.add(key);
 if(typeof partyAtmP1==='function')for(const [k,v] of Object.entries(partyAtmP1()))if(v)pressed.add(k);
 for(const [key] of bossKeySlots){if(pressed.has(key))atmPress(q.duel,key);else atmRelease(q.duel,key)}
}
function bossSelect(person){
 const q=atmBoss;if(!q||$('#scenes').open||q.session!==S||S.stage!==2)return false;
 const next=atmRematch(q.duel,person,q.seed+179);if(!next)return false;
 q.losses.push(q.person);q.seed+=179;q.round++;q.person=person;q.duel=next;
 bossClear();q.paused=false;q.last=performance.now();q.signature='';bossControls(true);karateAudio.sync(true);
 q.panel.querySelector('.boss-main').focus();return true
}
function bossMain(){
 const q=atmBoss;if(!q)return;const d=q.duel;
 if(q.paused){q.paused=false;q.last=performance.now();bossControls(true);karateAudio.sync(true);return}
 if(d.phase==='intro'){atmStart(d);q.last=performance.now();bossControls(true);karateAudio.sync(true);return}
 if(d.phase==='lost'){if(d.humanBoss&&atmRosterReady(d)){stopAtmBoss();dialogClose=true;const m=$('#modal .msg');if(m)m.textContent='P2 vyhrál. Bankomat se vítězoslavně uklání. Zkuste správnou volbu nebo odvetu!';active=q.customer;update()}return}
 if(d.phase==='won'&&d.time>=.9){
  S.atmBossWins=(S.atmBossWins||0)+1;stopAtmBoss();dialogClose=true;
  const m=$('#modal .msg');if(m)m.textContent='Bankomat se vzdal a hluboce uklonil. Zkuste to znovu – '+q.message;
  active=q.customer;update();
  speak(people[q.person].name,q.person===q.customer?'„A teď prosím normálně. Deset tisíc jenů.“':'„Tak, bankomat je zkrocen! '+(q.customer===1?'Evo':'Tomáši')+', teď už můžeš vybrat peníze.“',4700);
  q.dialog.querySelector('.choice')?.focus()
 }
}
function atmBossKey(e){
 const q=atmBoss;if(!q||$('#scenes').open)return false;
 const k=e.key.toLowerCase();
 if(q.duel.phase==='lost'){
  if(atmRosterReady(q.duel)&&/^[1-5]$/.test(k)){e.preventDefault();if(!e.repeat)bossSelect(Number(k)-1);return true}
  // Enter/Space activate the focused roster button natively; Tab and arrows
  // are not consumed by battle movement while the roster is displayed.
  if(atmRosterReady(q.duel)&&e.target?.closest?.('[data-fighter]'))return false;
  if(k==='enter'||bossKeys[k]){e.preventDefault();return true}
  return false
 }
 if(k==='enter'){e.preventDefault();if(!e.repeat)bossMain();return true}
 if(k==='p'||k==='escape'){
  e.preventDefault();if(!e.repeat&&q.duel.phase==='fight'){q.paused=!q.paused;bossClear();bossControls(true);karateAudio.sync()}return true
 }
 if(bossKeys[k]){
  e.preventDefault();if(q.duel.phase==='fight'&&!q.paused){q.keys.add(k);bossInputSync()}return true
 }
 return false
}
window.addEventListener('keyup',e=>{if(!atmBoss||atmBoss.duel.phase==='lost')return;const k=e.key.toLowerCase();if(bossKeys[k]){e.preventDefault();atmBoss.keys.delete(k);bossInputSync()}});
window.addEventListener('blur',()=>{if(atmBoss?.duel.phase==='fight'){atmBoss.paused=true;bossClear();bossControls(true);karateAudio.sync()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&atmBoss?.duel.phase==='fight'){atmBoss.paused=true;bossClear();bossControls(true);karateAudio.sync()}});
function bossControls(force=false){
 const q=atmBoss;if(!q)return;const d=q.duel,p=d.p,ready=p.meter>=60;
 const roster=atmRosterReady(d),sig=[d.phase,q.paused,ready,d.b.enraged,d.phase==='won'&&d.time>=.9,roster,q.round].join('|');
 if(force||q.signature!==sig){q.signature=sig;
  const text=q.panel.querySelector('.boss-instruct');
  text.textContent=q.paused?'Pauza · P / Enter pro pokračování':d.phase==='intro'?'Pohyb A D / šipky, W skok, S dřep. J úder, K kop, L kryt, I Kiai!':d.phase==='lost'?(roster?'Kdo se odváží teď? Vyber 1–5.':'Bankomat vyhrál. Všichni ztuhli strachy.'):d.phase==='won'?'VÍTĚZSTVÍ! „Sumimasen!“ Bankomat se uklání.':d.b.enraged?'REŽIM BEZ LIMITU! Pozor na rychlejší výpady.':'Skákej přes mince, přikrč se pod účtenkou. Útoč zblízka!';
  const main=q.panel.querySelector('.boss-main');main.hidden=d.phase==='lost'&&!d.humanBoss||d.phase==='fight'&&!q.paused;main.disabled=d.phase==='won'&&d.time<.9||d.phase==='lost'&&!roster;
  if(d.humanBoss)text.textContent=d.phase==='intro'?'P1 WASD, Q úder, E kop, R kryt, C Kiai. P2 J/L (nebo šipky), U razítko, O převod, P mince, H kryt, N účtenka, M storno.':d.phase==='fight'?'P1 vs P2 · vyhraj technikou, načasováním a krytem.':d.phase==='lost'?'P2 BANKOMAT VÍTĚZÍ! Odveta nebo zpět k výběru.':'P1 VÍTĚZÍ! Bankomat se uklání.';
  main.textContent=q.paused?'Pokračovat':(d.phase==='won'||d.phase==='lost')?'Zpět k bankomatu':'Do boje!';
  q.panel.querySelector('.boss-round').textContent=(d.humanBoss?'P1 × P2 · ':'空手 · ')+'KOLO '+q.round;
  q.panel.classList.toggle('roster-active',roster);
  q.panel.querySelector('.boss-actions').hidden=roster;const second=q.panel.querySelector('.party-p2-controls');if(second)second.hidden=roster||d.phase!=='fight'||q.paused;
  const list=q.panel.querySelector('.boss-roster');list.hidden=!roster;
  if(roster){for(const b of list.querySelectorAll('[data-fighter]')){
   b.classList.toggle('last-fighter',Number(b.dataset.fighter)===q.person);
   b.title=Number(b.dataset.fighter)===q.person?'Odveta – bojovat znovu':'Nastoupit do dalšího kola';
  }if(!q.rosterShown){q.rosterShown=true;list.querySelector('[data-fighter="'+((q.person+1)%5)+'"]')?.focus()}}
  else q.rosterShown=false;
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
 g.save();g.translate(p.x,y);g.scale(p.face,1);g.scale(q.person===4?.84:q.person===3?.92:1,q.person===4?.84:q.person===3?.92:1);g.rotate(lean);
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
 const b=d.b,a=b.attack,m=a&&ATM_ATTACKS[a.kind],wind=a&&a.t<a.wind,live=a&&a.t>=a.wind&&a.t<a.wind+a.live,charge=a?.kind==='charge',slam=a?.kind==='slam',won=d.phase==='won',lost=d.phase==='lost';
 const frac=wind?a.t/a.wind:live?1:0,progress=live?(a.t-a.wind)/a.live:0;
 const fury=won?0:b.enraged?1:.48,breath=Math.sin(clock*(b.enraged?12:7));
 const recoil=b.stun?Math.sin(clock*33)*.07:0;
 const ang=won?.32*Math.min(1,d.time):b.stun?-.17+recoil:b.guard?-.055:charge&&live?.22:slam&&live?.27*Math.sin(progress*Math.PI):wind?-.11*frac:breath*.033*fury;
 const step=b.walk||0,footCycle=Math.sin(step),stomp=live&&slam?Math.abs(Math.sin(progress*Math.PI))*11:0;
 const bob=won?0:Math.abs(footCycle)*3+breath*1.6*fury-stomp;
 ellipse(g,b.x,ATM_ARENA.floor+7,83,12,'#172a3460');g.save();
 g.translate(b.x+(won?0:Math.sin(clock*24)*fury*(wind?3:1.5)),ATM_ARENA.floor);
 g.scale(b.face,1);g.rotate(ang);
 // Spring feet alternately lift and plant; the cabinet rocks with each step.
 for(const [side,k] of [[-1,-footCycle],[1,footCycle]]){
  const lift=Math.max(0,k)*7,footX=side*67+k*13;
  bossLimb(g,[[side*48,-23+bob],[side*55+k*6,-13-lift/2],[footX,-lift]],'#697579',15);
  round(g,footX-24,-5-lift,50,16,6,'#27515b','#172f3a',3);
  if(!won&&k<-.7&&b.enraged)for(let j=0;j<3;j++)line(g,[[footX+side*22,-4],[footX+side*(32+j*5),-11-j*3]],'#a56e43a0',2.4)
 }
 g.translate(0,bob);g.scale(won?1:1+breath*.008*fury,won?1:1-breath*.014*fury);
 // Steam escapes the vents as it builds up to a tantrum. Both opacity and size
 // change continuously so it reads as pressure, not a distracting flash.
 if(!won){
  for(const side of [-1,1])for(let n=0;n<(b.enraged?7:4);n++){
   const age=(clock*(b.enraged?.95:.63)+n*.23+(side===1?.11:0))%1;
   g.save();g.globalAlpha=(1-age)*(.30+.35*fury);
   const x=side*(78+age*(35+fury*27)+Math.sin(n*2+clock*4)*6),y=-215-age*(50+fury*35);
   ellipse(g,x,y,6+age*12,6+age*10,'#f9e4ca','#b9957b',1.1);g.restore();
  }
 }
 let left=[-103-Math.sin(clock*8)*7*fury,-112+breath*10*fury],right=[111+Math.sin(clock*9)*7*fury,-116-breath*12*fury],arm=[97,-126];
 if(wind){
  left=[-114-15*frac,-145-16*frac];
  right=slam?[63,-248-frac*28]:charge?[88,-97]:a.kind==='glove'?[95-48*frac,-148-9*frac]:[106,-151-frac*12];arm=[102,-142]
 }
 if(live){
  right=slam?[153,-23]:charge?[159,-108]:a.kind==='glove'?[182+20*Math.sin(progress*Math.PI),-143]:[124+15*Math.sin(progress*Math.PI),-95];left=[-99,-140]
 }
 if(b.guard){left=[10,-138];right=[48,-111];arm=[103,-130]}
 if(b.stun&&!a&&!won){left=[-121,-148];right=[135,-158]}
 if(lost){left=[-103,-164-Math.abs(breath)*35];right=[103,-164-Math.abs(breath)*35]}
 if(won){left=[-58,-6];right=[58,-6]}
 // Articulated telescoping arms; render the front glove after the cabinet.
 function drawArm(side,end){
  const origin=[side*78,-134],mid=side<0?[-113,-137]:arm;
  bossLimb(g,[origin,mid,end],'#b2ac93',14);
  for(let n=1;n<5;n++){let u=n/5,x=bossLerp(mid[0],end[0],u),y=bossLerp(mid[1],end[1],u);ellipse(g,x,y,6,8,'#685c4d','#233743',1.4)}
  g.save();g.translate(...end);g.rotate(won?0:side*.06+Math.sin(clock*12)*.045*fury);
  round(g,-25,-20,50,39,12,won?'#dca95e':b.enraged?'#be4831':'#a44f3c','#243a42',4);
  round(g,-22,-16,38,10,5,'#f6b49b55',null);line(g,[[-11,-15],[-11,6]],'#6c332b',2.4);g.restore()
 }
 drawArm(-1,left);
 const shade=won?'#397c7c':b.flash>0?'#c29878':b.enraged?'#b74832':wind?'#aa7349':'#8c624e';
 poly(g,[[-87,-242],[-69,-258],[76,-258],[91,-242],[91,-6],[-87,-6]],'#263e48','#142834',4);
 round(g,-83,-246,166,232,11,shade,'#173442',4);
 // Side vents, indicator lights and metallic trim.
 round(g,-79,-241,158,43,5,'#102d3b','#102a34',3);g.save();g.scale(b.face,1);txt(g,'ATM',0,-209,31,b.enraged?'#ffc68c':'#fbe5b0',900,'center');g.restore();
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)round(g,s*72-3,-166+i*12,6,7,2,b.enraged?'#f3a34b':'#25535b',null);
  ellipse(g,s*68,-188,3.8,3.8,won?'#a4df9b':wind?'#ffcd72':b.enraged?'#ff7345':'#e39e60','#25404a',1)
 }
 round(g,-67,-185,134,91,7,won?'#cee1ab':b.enraged?'#ff9477':wind?'#f4af73':'#eeb38c','#153747',4);
 if(!won){
  // Screen scanlines, growing red brows, a proper wide shouting mouth.
  g.save();g.globalAlpha=.14;for(let i=-178;i<-96;i+=6)line(g,[[-60,i],[60,i]],'#8a3c30',1);g.restore();
 }
 if(won){
  line(g,[[-46,-149],[-30,-156],[-15,-148]],'#24424a',4);line(g,[[15,-148],[30,-156],[46,-149]],'#24424a',4);
  g.beginPath();g.arc(0,-126,11,0,Math.PI);g.lineWidth=4;g.strokeStyle='#203c43';g.stroke()
 }else{
  const squeeze=b.flash>.1?.65:1,blink=breath>.975?.45:1,eyeY=-148,eyeH=13*squeeze*blink;
  for(const x of [-29,29]){ellipse(g,x,eyeY,14,eyeH,'#fff1c8','#233740',2);ellipse(g,x+5,eyeY,5+fury*2,Math.max(2,7*squeeze*blink),b.enraged?'#9c2423':'#20343b');ellipse(g,x+6,eyeY-3,1.8,1.8,'#fff3cf')}
  const brow=-176-5*fury-3*frac;
  line(g,[[-52,brow],[-13,-158+2*fury]],'#492b2b',5.5+fury);
  line(g,[[13,-158+2*fury],[52,brow]],'#492b2b',5.5+fury);
  const shout=(wind||live||lost)?(11+Math.abs(breath)*8):4+Math.abs(breath)*5*fury;
  round(g,-24,-123-shout*.55,48,Math.max(12,shout*2),5,b.flash?'#142d37':'#762925','#293841',2);
  if(shout>11){round(g,-20,-123-shout*.5,40,6,2,'#ffe0af',null);ellipse(g,0,-117+shout*.6,14,5,'#da6757')}
  else for(let i=-17;i<20;i+=12)line(g,[[i,-125],[i,-113]],'#fcddae',3)
  if(b.enraged){line(g,[[-61,-176],[-55,-170],[-58,-163]],'#a82b24',3);line(g,[[61,-176],[55,-170],[58,-163]],'#a82b24',3)}
 }
 round(g,-58,-81,116,17,5,'#163941','#102b36',3);round(g,-55,-46,110,23,4,'#dbbd85','#263b42',3);
 for(let i=0;i<5;i++)round(g,-47+i*19,-41,13,12,2,'#766650',null);
 if(!won){
  // Beacon has a continuously rotating bright segment and a subtle halo.
  const illumination=.52+.45*Math.sin(clock*(b.enraged?12:7));
  g.save();g.globalAlpha=(.12+.11*fury)*illumination;ellipse(g,0,-263,32+fury*11,19+fury*7,'#ffb04e');g.restore();
  round(g,-24,-267,48,18,7,'#934332','#203a42',3);ellipse(g,0,-260,15,8,wind?'#ffd180':'#d86144');
  ellipse(g,Math.sin(clock*8)*12,-262,7,4,'#ffe797');
  if(wind||b.enraged)for(let i=-1;i<=1;i++)line(g,[[i*18,-270],[i*26,-279-breath*4]],'#d95235',3)
 }
 drawArm(1,right);
 if(b.guard){const high=b.guardKind==='punch';g.strokeStyle='#d3e6ee';g.lineWidth=6;g.beginPath();g.arc(50,high?-140:-75,64,-1.1,1.1);g.stroke();g.save();g.scale(b.face,1);txt(g,high?'KRYT ↑':'KRYT ↓',0,-280,16,'#f9efcc',900,'center');g.restore()}
 if(live&&slam){bossArc(g,90,-28,88,'#f4cb70',.95);for(let i=0;i<5;i++)line(g,[[85+i*24,-10],[101+i*32,-33-i*5]],'#d9944a',4)}
 if(live&&charge)for(let i=0;i<5;i++)line(g,[[-110-i*12,-28-i*42],[-190-i*6,-24-i*42]],'#f6d78e',4);
 if(live&&a.kind==='glove')for(let i=0;i<3;i++)line(g,[[80+i*9,-150+i*9],[right[0]-28,-150+i*9]],'#f5c583a0',3);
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
// Source-image facial landmarks, in the same original atlas coordinates as
// traveller(). The frightened pose adds new animated expressions without
// changing the normal walking/standing sprites.
const fearLandmarks=[
 {eyes:[[214,63],[242,63]],mouth:[228,84]},
 {eyes:[[604,61],[632,61]],mouth:[617,82]},
 {eyes:[[974,60],[1004,60]],mouth:[989,80]},
 {eyes:[[1359,60],[1385,60]],mouth:[1372,82]},
 {eyes:[[1744,71],[1770,71]],mouth:[1757,91]}
];
function drawFrightenedTraveller(g,i,x,y,clock,knocked){
 const person=people[i],atlas=art.cast,mid=[81,217,349,483,620][i]*1983/700,land=fearLandmarks[i];
 const wave=Math.sin(clock*20+i*1.7),scale=.52*person.scale,
 recoil=(knocked?6:2)+Math.sin(clock*5+i)*2;
 ellipse(g,x,y+7,49*scale,9,'#061b2b70');
 g.save();g.translate(x+wave*3,y-Math.abs(wave)*recoil);g.rotate(Math.sin(clock*13+i)*.025);g.scale(scale,scale);
 if(atlas?.naturalWidth){
  // The actual original front-view artwork.
  g.drawImage(atlas,mid-108,0,216,395,-108,-395,216,395);
  for(let k=0;k<2;k++){
   const [ex,ey]=land.eyes[k],ax=ex-mid,ay=ey-395;
   ellipse(g,ax,ay,8.4,10.6,'#fff6df','#44332e',1.8);
   ellipse(g,ax+Math.sin(clock*4+i)*1.5,ay+1,3.8,5.2,'#273b42');
   ellipse(g,ax+1,ay-2,1.3,1.9,'#fff');
   line(g,[[ax-9,ay-16],[ax,ay-20],[ax+9,ay-15]],person.hair,3.3);
   if(i===0||i===2)ellipse(g,ax,ay,13,13,null,'#40362e',2.4)
  }
  const [mx,my]=land.mouth,open=7+Math.abs(Math.sin(clock*9+i))*5;
  ellipse(g,mx-mid,my-395,12,open,'#623b32','#4b322b',2);
  ellipse(g,mx-mid,my-393+open*.46,6,3,'#d98978');
  // A pale flash like a cold sweat on each cheek.
  for(const side of [-1,1])line(g,[[mx-mid+side*24,my-403],[mx-mid+side*26,my-397]],'#fbe5be',1.7)
 }else drawPerson(g,{...person},0,0,2.1,0,false);
 // Cartoon sweat drops drip at different rates; the silhouette shivers.
 for(let j=0;j<3;j++){
  const age=(clock*(1.0+j*.13)+i*.23+j*.31)%1,side=j%2?1:-1;
  g.save();g.globalAlpha=1-age*.66;
  const dx=side*(70+age*18),dy=-348+age*76;
  poly(g,[[dx,dy-15],[dx-7,dy],[dx-5,dy+7],[dx+3,dy+9],[dx+8,dy+2]],'#a6e3ec','#2d6276',1.8);
  g.restore()
 }
 for(let j=0;j<3;j++){const v=wave*3+j*13;line(g,[[-104-v,-244+j*35],[-112-v,-234+j*35],[-104-v,-224+j*35]],'#ffe0a2',2.3)}
 if(knocked){for(let j=0;j<3;j++){let a=clock*3+j*2*Math.PI/3,xx=Math.cos(a)*51,yy=-400+Math.sin(a)*8;txt(g,'✦',xx,yy,27,'#f9d56d',900,'center')}}
 g.restore()
}
function drawBossRoster(g,q,clock){
 g.clearRect(0,0,960,500);
 if(art.hall?.naturalWidth)g.drawImage(art.hall,0,0,960,500);
 g.fillStyle='#102d3ce6';g.fillRect(0,0,960,500);
 // The victorious ATM looms behind the huddle, steam escaping from its vents.
 g.save();g.globalAlpha=.20;g.translate(660,95);g.scale(.68,.68);
 drawArcadeATM(g,{...q.duel,b:{...q.duel.b,x:220}},clock);g.restore();
 round(g,170,15,620,72,8,'#172a38f2','#e1b467',3);
 txt(g,'KDO SE ODVÁŽÍ?',480,47,30,'#ffe7ae',950,'center');
 txt(g,'Bankomat vyhrál kolo '+q.round+' · rodina se hlásí… nikdo.',480,72,15,'#edcfa2',700,'center');
 for(let i=0;i<5;i++){
  const x=96+i*192,person=people[i],last=i===q.person;
  const focused=q.panel.querySelector('[data-fighter="'+i+'"]')===document.activeElement;
  round(g,x-88,101,176,383,10,last?'#6a413d90':'#243e4cb0',focused?'#ffdd8e':last?'#c16f54':'#6e8784',focused?4:2);
  // Raised speech bubbles show evasive jokes; after a few seconds everyone
  // has a second excuse for not wanting to fight.
  const quote=bossFearQuotes[i][Math.floor(clock/3)%2],words=quote.split(' '),rows=[];let row='';
  for(const word of words){if((row+' '+word).trim().length>20&&row){rows.push(row);row=word}else row=(row+' '+word).trim()}if(row)rows.push(row);
  round(g,x-78,112,156,58,8,'#f9e9c9','#ad8459',2);
  poly(g,[[x-9,169],[x+5,169],[x-3,181]],'#f9e9c9','#ad8459',1.5);
  for(let j=0;j<rows.length;j++)txt(g,rows[j],x,139+(j-(rows.length-1)/2)*17,13,'#273e46',800,'center');
  const bottom=416;
  drawFrightenedTraveller(g,i,x,bottom,clock,last);
  // Fixed card caption rather than an extra UI overlay.
  round(g,x-76,431,152,42,6,last?'#854637':'#173647','#d3ac6b',1.5);
  txt(g,(i+1)+' · '+person.name,x,449,18,'#fff0c8',900,'center');
  txt(g,last?'ODMÍTNUTÝ VÝBĚR':q.losses.includes(i)?'JIŽ PORAŽEN':'VYBER BOJOVNÍKA',x,465,9,'#f3c58e',800,'center');
 }
}
function drawAtmBoss(now){
 const q=atmBoss;if(!q)return;
 if(q.session!==S||S.stage!==2||!q.panel.isConnected){stopAtmBoss();return}
 const dt=(now-q.last)/1000;q.last=now;
 if($('#scenes').open){bossClear()}else if(!q.paused)atmTick(q.duel,dt);
 karateAudio.frame();bossControls();
 const d=q.duel,p=d.p,b=d.b,g=q.panel.querySelector('canvas').getContext('2d'),clock=d.phase==='intro'?now/1000:d.total,w=960,h=500;
 if(atmRosterReady(d)){drawBossRoster(g,q,d.time);return}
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
 for(let i=0,j=0;i<5;i++){if(i===q.person)continue;const x=390+j++*55,person=people[i],cheer=p.combo>=2||d.phase==='won';drawPerson(g,person,x+(d.phase==='lost'?Math.sin(clock*22+i)*4:0),380-(cheer?Math.abs(Math.sin(clock*10+i))*11:d.phase==='lost'?Math.abs(Math.sin(clock*14+i))*5:0),person.scale*.60,0,false)}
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
 txt(g,(d.humanBoss?'P1 · ':'')+people[q.person].name.toUpperCase(),27,33,20,'#fff2ce',950);txt(g,d.humanBoss?'P2 · BANKOMAT':'ROZČÍLENÝ ATM',933,33,20,b.enraged?'#ff9970':'#fff2ce',950,'right');
 bossHealth(g,29,44,359,p,'#81c4a0');bossHealth(g,572,44,359,b,b.enraged?'#e65337':'#e59654',true);
 txt(g,Math.ceil(p.hp)+' / 100',30,86,12,'#e8e1c0',800);txt(g,Math.ceil(b.hp)+' / '+b.max,931,86,12,'#e8e1c0',800,'right');
 round(g,418,12,124,80,7,'#ba8144','#302f2e',3);txt(g,'ČAS',480,33,12,'#2b363b',900,'center');txt(g,String(Math.ceil(d.remaining)).padStart(2,'0'),480,78,43,d.remaining<10?'#811e1c':'#fff0c8',950,'center');
 round(g,20,461,258,23,4,'#192e39','#cdae73',2);round(g,23,464,252*p.meter/100,17,2,p.meter>=60?'#ffda79':'#62b9b7',null);
 txt(g,'KIAI · '+Math.floor(p.meter)+'%',149,477,14,p.meter>=60?'#1e2d38':'#fff3d4',900,'center');
 if(p.combo>=2&&p.comboTime>0)txt(g,p.combo+'× KOMBO',940,478,21,'#ffe0a3',950,'right');
 if(d.remarkTime>0&&d.phase==='fight')txt(g,d.remark,480,111,19,'#ffecb3',950,'center');
 if(d.phase==='intro')bossBanner(g,'BANKOMAT vs. '+people[q.person].name.toUpperCase(),'„'+q.choice+'“?!  •  '+d.profile.tag,105);
 else if(d.phase==='won')bossBanner(g,'勝利!  JENY ZACHRÁNĚNY','„SUMIMASEN! Už nikdy nepřevádím milion!“',125);
 else if(d.phase==='lost')bossBanner(g,'BANKOMAT VÍTĚZÍ',d.remaining<=0?'Čas vypršel.':'„Váš výběr byl rozhodně zamítnut.“',125);
 else if(q.paused)bossBanner(g,'PAUZA','Pokračuj klávesou P nebo Enter.',125);
}
