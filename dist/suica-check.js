'use strict';
// Fictional arcade conversation with an anthropomorphic ticket machine.
// The only genuine document fact involved is Ema's age (11).
const SUICA_CHECK_QUESTIONS=[
 {jp:'駅員ですか？',ask:'Automat: „Jste vůbec zaměstnanec nádraží?“',clue:'Honza: „Eki… to je stanice. Co bylo to druhé slovo?“',
  help:'Ema šeptá: „Ekiin, tati! Ne ramen!“',
  options:[
   {jp:'ラーメンです！',read:'Rāmen desu!',good:false,kind:'ramen',line:'Automat vytiskne jídelní lístek. „Nudle u okénka nepracují!“'},
   {jp:'駅員です…たぶん。',read:'Ekiin desu… tabun.',good:true,kind:'nod',line:'„Zaměstnanec… asi?“ Automat si podezřívavě přimhouří oči. Honza se ukloní.'},
   {jp:'ペンギンです。',read:'Pengin desu.',good:false,kind:'penguin',line:'Automat povolá kontrolního tučňáka. Eva se marně snaží nesmát.'}]},
 {jp:'何歳ですか？',ask:'„Věk té malé cestující. Přečtěte číslo, prosím.“',clue:'Honza: „Jú… iči… sai? Viděl jsem v pase jedenáct.“',
  help:'Ema: „Jedenáct je jūichi. Nepřidávej další nulu!“',
  options:[
   {jp:'十三歳。',read:'Jūsan-sai.',good:false,kind:'hugo',line:'„Třináct?“ Hugo se automaticky předkloní. Ema protestuje: „To je HUGO!“'},
   {jp:'百十歳！',read:'Hyakujū-sai!',good:false,kind:'old',line:'„Sto deset?!“ Automat začne Emě tisknout přání ke stým narozeninám.'},
   {jp:'十一歳です。',read:'Jūissai desu.',good:true,kind:'passport',line:'„11 let.“ Automat souhlasí s pasem. Honza tajně oslaví svou japonštinu.'}]},
 {jp:'確認しましたか？',ask:'„Byl věk skutečně zkontrolován?“',clue:'Honza: „Kakunin… to bylo napsané na tom okénku!“',
  help:'Hugo: „Kakunin = ověření. Nebo snad chceš další porci nudlí?“',
  options:[
   {jp:'はい、確認しました！',read:'Hai, kakunin shimashita!',good:true,kind:'nod',line:'„Ano, zkontrolováno!“ Automat překvapeně zamrká. Ale chce ještě úřední razítko.'},
   {jp:'わかりません。',read:'Wakarimasen.',good:false,kind:'paper',line:'„Nerozumím.“ Automat vyjede s osmdesátistránkovým manuálem. Samozřejmě japonsky.'},
   {jp:'おかわりください！',read:'Okawari kudasai!',good:false,kind:'ramen',line:'„Přidat porci!“ Z útrob automatu vyjede další miska nudlí.'}]}
];
function newSuicaInterrogation(){
 return {phase:'question',question:0,stamp:0,suspicion:82,errors:0,attempts:0,stampMisses:0,approved:false,reply:'Ema podala pas. Automat si teď prohlíží Honzu…',kind:'scan',correct:false,next:'question'}
}
function suicaCheckAnswer(n,index){
 if(n.phase!=='question')return false;
 const a=SUICA_CHECK_QUESTIONS[n.question]?.options[index];if(!a)return false;
 n.correct=a.good;n.kind=a.kind;n.reply=a.line;
 if(a.good){n.suspicion=Math.max(18,n.suspicion-17);n.attempts=0;n.next=n.question===SUICA_CHECK_QUESTIONS.length-1?'stamp':'question'}
 else{n.errors++;n.attempts++;n.suspicion=Math.min(100,n.suspicion+14);n.next='question';
  if(n.suspicion===100)n.reply+=' PODEZŘENÍ MAXIMUM! Automat se musí třikrát nadechnout.'}
 n.phase='feedback';return true
}
function suicaStampWindow(n){
 const center=n.stamp===0?.34:.69,half=Math.min(.29,.105+n.stampMisses*.045);
 return {low:Math.max(.025,center-half),high:Math.min(.975,center+half),period:(n.stamp===0?2150:1580)+Math.min(1800,n.stampMisses*250)}
}
function suicaStampPosition(n,ms){
 const {period}=suicaStampWindow(n),u=(Math.max(0,ms)%period)/period;
 return 1-Math.abs(2*u-1)
}
function suicaCheckStamp(n,position){
 if(n.phase!=='stamp'||!Number.isFinite(position)||position<0||position>1)return false;
 const {low,high}=suicaStampWindow(n),good=position>=low&&position<=high;
 n.correct=good;n.phase='feedback';
 if(good){n.stamp++;n.stampMisses=0;n.suspicion=Math.max(0,n.suspicion-22);n.kind='stamp';
  n.next=n.stamp===2?'win':'stamp';n.reply=n.stamp===2?'„確認済！“ Dvakrát potvrzeno. Automat už nemá jedinou námitku!':'Razítko přesně na místě! „Teď ještě druhá kopie, prosím.“'}
 else{n.errors++;n.stampMisses++;n.suspicion=Math.min(100,n.suspicion+13);n.kind='miss';n.next='stamp';
  n.reply=n.stampMisses%2?'PRÁSK! Razítko místo formuláře skončilo na Honzově rukávu.':'Razítko zasáhlo prázdný papír. Automat vyžaduje naprosto dokonalou kopii.'}
 return true
}
function suicaCheckContinue(n){
 if(n.phase!=='feedback')return false;
 if(n.next==='win'){n.phase='win';n.approved=true;n.suspicion=0;n.kind='win';return true}
 if(n.next==='question'&&n.correct)n.question++;
 if(n.suspicion>=100)n.suspicion=72;
 n.phase=n.next;n.kind=n.phase==='stamp'?'ready':'scan';return true
}

let suicaCheck=null;
function startSuicaCheck(){
 if(suicaCheck||S.stage!==3||!S.window||S.age||active!==4)return false;
 const modal=$('#modal'),dialog=modal.querySelector('.dialog');if(!dialog)return false;
 active=0;update();$('#speech').classList.add('hidden');
 const panel=document.createElement('section');panel.className='suica-check-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Suica: podezřelý úředník');
 panel.innerHTML='<header class="suica-check-head"><div><small>年齢確認 · AGE CHECK</small><strong>Honza vs. podezřívavá Suica</strong></div><div class="suica-check-progress"></div></header><canvas width="960" height="300" aria-label="Honza za okénkem, Ema s pasem a podezřívavý automat"></canvas><div class="suica-check-trust"><span>Podezření automatu</span><div class="suica-check-meter" role="progressbar" aria-label="Podezření automatu" aria-valuemin="0" aria-valuemax="100"><i></i></div><b></b></div><div class="suica-check-content"></div>';
 dialog.hidden=true;modal.append(panel);dialogClose=false;
 suicaCheck={session:S,dialog,panel,g:panel.querySelector('canvas').getContext('2d'),n:newSuicaInterrogation(),since:performance.now()};
 renderSuicaCheckUI();return true
}
function stopSuicaCheck(){
 if(!suicaCheck)return;const q=suicaCheck;suicaCheck=null;q.panel.remove();if(q.dialog.isConnected)q.dialog.hidden=false
}
function suicaCheckAction(index){
 const q=suicaCheck;if(!q||q.n.phase!=='question')return;
 if(suicaCheckAnswer(q.n,index)){q.since=performance.now();renderSuicaCheckUI()}
}
function suicaCheckHit(){
 const q=suicaCheck;if(!q||q.n.phase!=='stamp')return;
 if(suicaCheckStamp(q.n,suicaStampPosition(q.n,performance.now()-q.since))){q.since=performance.now();renderSuicaCheckUI()}
}
function suicaCheckNext(){
 const q=suicaCheck;if(!q)return;
 if(q.n.phase==='win'){
  if(!q.n.approved||q.session!==S||S.stage!==3)return;
  stopSuicaCheck();finishSuicaVerification(q.session);return
 }
 if(suicaCheckContinue(q.n)){q.since=performance.now();renderSuicaCheckUI()}
}
function suicaCheckKey(e){
 const q=suicaCheck;if(!q)return false;
 if(e.key==='Escape'){e.preventDefault();return true}
 if(q.n.phase==='question'&&['1','2','3'].includes(e.key)){e.preventDefault();if(!e.repeat)suicaCheckAction(Number(e.key)-1);return true}
 if(q.n.phase==='stamp'&&e.key===' '){e.preventDefault();if(!e.repeat)suicaCheckHit();return true}
 return true
}
function renderSuicaCheckUI(){
 const q=suicaCheck;if(!q)return;const {n,panel}=q;
 const progress=n.phase==='win'?5:n.question+n.stamp+(n.phase==='stamp'||(n.phase==='feedback'&&['stamp','miss'].includes(n.kind))?1:0)+(n.phase==='feedback'&&n.correct&&!['stamp','miss'].includes(n.kind)?1:0);
 panel.querySelector('.suica-check-progress').textContent=Math.min(5,progress)+' / 5 · ověření';
 const meter=panel.querySelector('.suica-check-meter');meter.setAttribute('aria-valuenow',String(n.suspicion));meter.firstElementChild.style.width=n.suspicion+'%';meter.firstElementChild.style.background=n.suspicion>=70?'#c75445':n.suspicion>=40?'#e4ad55':'#5ca77a';panel.querySelector('.suica-check-trust b').textContent=n.suspicion+'%';
 const content=panel.querySelector('.suica-check-content');
 function button(label,fn,cls=''){const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;return b}
 if(n.phase==='question'){
  const d=SUICA_CHECK_QUESTIONS[n.question];content.innerHTML='<div class="suica-check-prompt"><b></b><small></small></div><div class="suica-check-options"></div><p class="suica-check-hint" aria-live="polite"></p>';
  content.querySelector('b').textContent=d.jp+'  ·  '+d.ask;content.querySelector('small').textContent=n.attempts?d.help:d.clue;
  d.options.forEach((op,i)=>{const b=button('',()=>suicaCheckAction(i),'suica-check-option');b.textContent=(i+1)+' · '+op.jp+' / '+op.read;content.querySelector('.suica-check-options').append(b)});
  content.querySelector('.suica-check-hint').textContent=n.attempts?'Vyber znovu – Ema už Honzovi napovídá.':'Vyber, co má Honza říct (1–3).';
 }else if(n.phase==='stamp'){
  const {low,high}=suicaStampWindow(n);content.innerHTML='<div class="suica-check-prompt"><b>Úřední razítko · '+(n.stamp+1)+'/2</b><small>Stiskni mezerník nebo tlačítko přesně, když ukazatel projíždí zeleným polem.</small></div><div class="suica-stamp-track" aria-hidden="true"><div class="suica-stamp-zone"></div><i></i></div>';
  const zone=content.querySelector('.suica-stamp-zone');zone.style.left=low*100+'%';zone.style.width=(high-low)*100+'%';content.append(button('MEZERNÍK · RAZÍTKO!',suicaCheckHit,'suica-check-next'));
 }else{
  content.innerHTML='<div class="suica-check-prompt" role="status" aria-live="polite"><b></b><small></small></div>';
  const win=n.phase==='win';content.querySelector('b').textContent=win?'確認済 ✓ · DĚTSKÝ TARIF SCHVÁLEN!':n.correct?'Automat: „Hmm…“':'Automat: „???“';
  content.querySelector('small').textContent=win?'Ema má správný věk. Honza konečně přesvědčil stroj! Eva nebo Tomáš mohou zaplatit.':n.reply;
  const next=button(win?'Zpět k nákupu Suica':n.correct?'Pokračovat':'Zkusit znovu',suicaCheckNext,'suica-check-next');content.append(next);next.focus();
 }
}
function drawSuicaCheck(now){
 const q=suicaCheck;if(!q)return;if(q.session!==S||S.stage!==3||!q.panel.isConnected){stopSuicaCheck();return}
 const {g,n}=q,a=(now-q.since)/1000,age=now/1000,win=n.phase==='win',bad=n.phase==='feedback'&&!n.correct,good=n.phase==='feedback'&&n.correct;
 const ink='#203b48',paper='#f7e6bd',alert=bad||n.suspicion>=90,sw=bad?Math.sin(a*24)*Math.exp(-a*.8)*7:Math.sin(age*3)*1.5;
 if(n.phase==='stamp'){const cursor=q.panel.querySelector('.suica-stamp-track i');if(cursor)cursor.style.left=suicaStampPosition(n,now-q.since)*100+'%'}
 g.clearRect(0,0,960,300);g.fillStyle=paper;g.fillRect(0,0,960,300);
 for(let i=0;i<16;i++)line(g,[[i*65,0],[i*65,245]],'#e5d3a9',1.2);
 round(g,0,244,960,56,0,'#c7ae83',null);for(let i=0;i<9;i++)line(g,[[i*122,244],[i*145-75,300]],'#b69b74',2);
 // A tiny employee shutter between the two kiosks; Honza has no uniform.
 round(g,26,34,165,208,9,'#a9bcb0',ink,3);round(g,40,47,137,38,5,'#527d70',ink,2);txt(g,'Suica',108,75,25,'#fff0c9',850,'center');round(g,49,94,119,74,5,'#6a8984',ink,2);round(g,61,185,96,23,5,ink,null);
 round(g,195,32,260,222,6,'#aebdb2',ink,3);round(g,210,47,230,30,3,'#334d58',ink,2);txt(g,'年齢確認 · OKÉNKO',325,68,17,'#ffe9b8',850,'center');
 round(g,221,86,208,153,4,'#405c65',ink,3);
 g.save();g.beginPath();g.rect(224,89,202,145);g.clip();
 const bob=bad?Math.sin(a*10)*6:good?Math.sin(Math.min(a,1)*Math.PI)*6:Math.sin(age*2.5)*2;
 g.save();g.translate(325,292+bob);g.rotate(bad?Math.sin(a*10)*.065:good?Math.sin(a*3)*.035:0);drawPerson(g,people[0],0,0,1.08,0,false);g.restore();g.restore();
 round(g,211,202,231,20,3,'#dac399',ink,3);
 txt(g,'HONZA',325,238,17,ink,850,'center');
 // Sweat, frantically offered passport, and Ema impatiently waiting.
 const sweat=win?0:Math.min(4,Math.ceil(n.suspicion/25));for(let i=0;i<sweat;i++){let y=106+((age*27+i*15)%70);ellipse(g,384+i*7,y,3.8,7,'#84d1d9','#3a869c',1)}
 drawPerson(g,people[4],139,276,.81+Math.max(0,Math.sin(age*4))*.015,0,false);txt(g,'EMA',137,291,13,ink,850,'center');
 g.save();g.translate(194,199+Math.sin(age*4)*2);g.rotate(-.16);round(g,-23,-16,46,32,4,'#a54b47',ink,2);txt(g,'PAS',0,5,13,'#fff0ce',850,'center');g.restore();
 // The giant Suica eye watches Honza and the passport.
 g.save();g.translate(668+sw,244);g.rotate(win?Math.sin(a*4)*.06:bad?sw*.009:0);
 round(g,-163,-226,326,228,15,win?'#93b989':alert?'#b46c5b':'#558b80',ink,4);
 round(g,-148,-215,296,40,7,'#294a54',ink,3);txt(g,'Suica · 年齢確認',0,-188,25,'#fff4cf',900,'center');
 round(g,-133,-164,266,108,8,win?'#d9edba':alert?'#f0c5a5':'#d7e4c4',ink,3);
 for(const side of [-1,1]){
  const cx=side*55,blink=(age%3.1<.1)?2:win?9:alert?8:13;
  ellipse(g,cx,-126,24,21,'#fcf3d9',ink,2);ellipse(g,cx-7+Math.sin(age*1.6)*4,-127,10,blink,ink);
  line(g,[[cx-23,-148+(side===-1?-1:1)*(alert?8:2)],[cx+23,-148+(side===-1?1:-1)*(alert?8:2)]],ink,5);
 }
 if(win||good){g.beginPath();g.arc(0,-95,18,0,Math.PI);g.strokeStyle=ink;g.lineWidth=4;g.stroke()}else if(bad){ellipse(g,0,-91,16,13,'#9b4339',ink,2);txt(g,'!',0,-85,16,'#fff2ce',900,'center')}else line(g,[[-16,-93],[16,-93]],ink,4);
 round(g,-119,-40,238,21,5,ink,null);txt(g,win?'確認済 ✓':bad?'???':n.phase==='stamp'?'判子 · RAZÍTKO':'確認中…',0,-8,18,'#fff3d4',850,'center');
 if(win){line(g,[[-163,-60],[-204,-17],[-224,-27]],ink,12);line(g,[[163,-60],[203,-17],[223,-27]],ink,12)}
 else if(alert){line(g,[[-163,-74],[-190,-103],[-191,-125]],ink,10);line(g,[[163,-74],[190,-103],[191,-125]],ink,10)}
 else {line(g,[[-163,-61],[-188,-40],[-200,-64]],ink,8);line(g,[[163,-61],[187,-40],[199,-64]],ink,8)}
 g.restore();
 if(n.phase==='question'){const scan=106+((age*95)%92);line(g,[[535,132],[428,scan],[224,scan]],'#b54d4699',2);ellipse(g,428,scan,4,4,'#e56b47')}
 // Custom punchlines for the misunderstanding, including an overdramatic stamp.
 const pop=Math.min(1,a*3),fx=480,fy=202-Math.sin(pop*Math.PI)*56;
 if(bad||good){
  g.save();g.translate(fx,fy);g.rotate(Math.sin(a*6)*.1);
  if(n.kind==='ramen'){ellipse(g,0,0,38,11,'#974d39',ink,2);poly(g,[[-38,0],[-26,27],[26,27],[38,0]],'#d59b57',ink,2);for(let i=0;i<5;i++){line(g,[[-21+i*10,-3],[-15+i*8,-18],[-18+i*9,-24]],'#e7c879',3)}line(g,[[-6,-9],[31,-41]],ink,3);line(g,[[4,-7],[38,-37]],ink,3)}
  if(n.kind==='penguin'){ellipse(g,0,-12,28,40,ink);ellipse(g,2,-7,19,29,'#fff5df');ellipse(g,-5,-47,21,20,ink);ellipse(g,2,-48,5,5,'#fff');ellipse(g,3,-48,2,2,ink);poly(g,[[12,-40],[34,-33],[12,-28]],'#e6a650',ink,1);ellipse(g,-12,27,12,5,'#e6a650');ellipse(g,11,27,12,5,'#e6a650')}
  if(n.kind==='old'||n.kind==='paper'){const len=Math.min(100,a*45+18);round(g,-23,-32,46,len,2,'#fff5d8',ink,2);for(let y=-23;y<len-36;y+=8)line(g,[[-15,y],[15,y]],'#788b82',1.3);txt(g,n.kind==='old'?'110!':'説明書',0,-7,14,'#b55445',900,'center')}
  if(n.kind==='hugo'){txt(g,'13?!',0,-6,32,'#b64f43',900,'center')}
  if(n.kind==='stamp'||n.kind==='miss'){round(g,-21,-44,42,45,8,'#784a39',ink,2);round(g,-36,0,72,17,3,'#bc594a',ink,2);txt(g,n.kind==='miss'?'×':'✓',0,42,34,n.kind==='miss'?'#b75443':'#40845c',900,'center')}
  if(n.kind==='passport'||n.kind==='nod')txt(g,'✓',0,5,37,'#438958',900,'center');g.restore()
 }
 if(win){for(let i=0;i<44;i++){const x=(i*173+Math.sin(age+i)*28)%950,y=(i*89+a*(58+i%5*11))%299;g.save();g.translate(x,y);g.rotate(i+a*2);g.fillStyle=['#edbd5d','#b95143','#5eaf87'][i%3];g.fillRect(-5,-3,10,6);g.restore()}round(g,453,14,449,35,6,'#365f51',ink,2);txt(g,'確認済！  ·  HONZA USPĚL!',677,39,22,'#fff1c8',950,'center')}
}
