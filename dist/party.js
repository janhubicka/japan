'use strict';
// Local multiplayer and standard-mapped Gamepad API. All progress stays local.
let partyMode=false;
try{partyMode=localStorage.getItem('hubickatour-party')==='1'}catch{}
const partyKeys=new Set(),partyPads=[{},{}],partyEdges=[{},{}],partyTouch=new Set();
let partyFocus=null,partyNavAt=0,partyContext='',partyPadCount=0,partySlots=[null,null],partyFlightTouch=0,partyAltitudeTouch=false,partyPadPrompt=false;
// Two disjoint clusters on a Czech QWERTZ or US QWERTY ThinkPad:
// no numpad, punctuation, Enter/Space or modifier combinations required.
const partyKeyMaps=[
 {left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS'],a:['KeyV'],x:['KeyQ'],y:['KeyE'],b:['KeyF'],lb:['KeyR'],rb:['KeyC']},
 {left:['KeyJ','ArrowLeft'],right:['KeyL','ArrowRight'],up:['KeyI','ArrowUp'],down:['KeyK','ArrowDown'],a:['KeyN'],x:['KeyU'],y:['KeyO'],b:['KeyP'],lb:['KeyH'],rb:['KeyM']}
];
function partyKeyAction(code){
 for(const [player,map] of partyKeyMaps.entries())for(const [action,codes] of Object.entries(map))if(codes.includes(code))return {player,action};
 return null
}
function partyPadState(g){
 if(!g)return {};
 const b=i=>!!g.buttons[i]?.pressed||g.buttons[i]?.value>.55,x=g.axes[0]||0,y=g.axes[1]||0;
 return {left:x<-.38||b(14),right:x>.38||b(15),up:y<-.38||b(12),down:y>.38||b(13),a:b(0),b:b(1),x:b(2),y:b(3),lb:b(4)||b(6),rb:b(5)||b(7),menu:b(9),back:b(8)};
}
function partyTouchButton(root,label,key,action=null){const b=document.createElement('button');b.type='button';b.textContent=label;b.className='party-p2-button';
 if(action)b.onclick=action;else{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);partyTouch.add(key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>partyTouch.delete(key)}
 root.append(b);return b}
function partyHeld(i,key){return !!partyPads[i][key]||partyMode&&((partyKeyMaps[i][key]||[]).some(code=>partyKeys.has(code))||(i===1&&partyTouch.has(key)))}
function partyWrestling(i){return {left:partyHeld(i,'left'),right:partyHeld(i,'right'),up:partyHeld(i,'up'),down:partyHeld(i,'down'),drive:partyHeld(i,'x'),guard:partyHeld(i,'lb')}}
function partyAtmP1(){return {left:partyHeld(0,'left'),right:partyHeld(0,'right'),jump:partyHeld(0,'up')||partyHeld(0,'a'),down:partyHeld(0,'down'),punch:partyHeld(0,'x'),kick:partyHeld(0,'y'),guard:partyHeld(0,'lb'),special:partyHeld(0,'rb')}}
function partyAtmP2(){return {left:partyHeld(1,'left'),right:partyHeld(1,'right'),guard:partyHeld(1,'lb'),glove:partyHeld(1,'x'),charge:partyHeld(1,'y'),coins:partyHeld(1,'b'),receipt:partyHeld(1,'a'),slam:partyHeld(1,'rb')}}
// Two equal moving masses along the cabin. Positive = towards the nose.
// The displayed pitch is exactly the centre-of-mass offset, not a second pilot's bank.
const PARTY_FLIGHT_SPEED=234,PARTY_PITCH_MAX=.30,PARTY_FLIGHT_AGILITY=5.5;
function partyFlightBalance(f,dt,p1,p2){
 const move=(pos,cmd)=>pos+Math.max(-dt*PARTY_FLIGHT_AGILITY,Math.min(dt*PARTY_FLIGHT_AGILITY,Math.max(-1,Math.min(1,cmd))-pos));
 f.pos=move(f.pos||0,p1);f.pos2=move(f.pos2||0,p2);
 f.mass=(f.pos+f.pos2)/2;f.pitch=PARTY_PITCH_MAX*f.mass;
 return f.mass
}
function partyModeUI(){
 const b=$('#partyMode');if(!b)return;
 b.textContent=partyMode?'👥 Party 2P':'● Sólo';b.setAttribute('aria-pressed',String(partyMode));b.disabled=started;
 $('#padSetParty').textContent=partyMode?'👥 Party 2P (změnit)':'● Sólo (změnit)';$('#padSetParty').disabled=started;
 document.querySelector('[data-run="-1"]').textContent=partyMode?'P1 A ◀ Dozadu':'◀ Dozadu · stoupat';
 document.querySelector('[data-run="1"]').textContent=partyMode?'Dopředu ▶ D P1':'Dopředu · klesat ▶';
 $('#partySummary').textContent=partyMode?'Dva hráči · let kooperativně, bankomat a sumó proti sobě.':'Jeden hráč · původní dobrodružství.';
 document.body.classList.toggle('party-mode',partyMode);
}
function partySetMode(value){if(started){toast('Režim měň před odletem. Pro novou hru použij ↻.');return}partyMode=value;try{localStorage.setItem('hubickatour-party',value?'1':'0')}catch{}partyKeys.clear();partyModeUI()}
function setupParty(){
 $('#partyMode').onclick=()=>partySetMode(!partyMode);
 $('#partyToggle').onclick=()=>partySetMode(!partyMode);
 $('#padHelp').onclick=()=>{if(partyRealTime()==='flight')pauseFlight();if(partyRealTime()==='atm'){atmBoss.paused=true;bossClear();bossControls(true);karateAudio.sync()}$('#padGuide').showModal();partyFocus=null};
 $('#padGuide .close').onclick=()=>$('#padGuide').close();
 $('#padSound').onclick=()=>{$('#sound').click();$('#padSound').textContent=sound?'Vypnout zvuk':'Zapnout zvuk'};
 $('#padSetParty').onclick=()=>partySetMode(!partyMode);
 $('#padReset').onclick=()=>{$('#padGuide').close();reset()};
 $('#padKeyboard').onclick=()=>partyKeyboard();
 const kb=$('#padKeys');for(const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
  const b=document.createElement('button');b.type='button';b.textContent=ch;b.onclick=()=>{const f=$('#passportPassword');if(f.value.length<24){f.value+=ch;f.dispatchEvent(new Event('input'));partyPasswordMask()}};kb.append(b)
 }
 $('#padErase').onclick=()=>{const f=$('#passportPassword');f.value=f.value.slice(0,-1);f.dispatchEvent(new Event('input'));partyPasswordMask()};
 $('#padSubmit').onclick=()=>{$('#padInput').close();$('#passportForm').requestSubmit()};
 $('#padCancel').onclick=()=>$('#padInput').close();
 for(const b of document.querySelectorAll('[data-bank]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);partyFlightTouch=+b.dataset.bank};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>partyFlightTouch=0;
 }
 window.addEventListener('keydown',e=>{
  if(!partyMode||e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;
  const scene=partyRealTime();if(scene==='night'&&['ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();partyKeys.add(e.code);return}
  const input=partyKeyAction(e.code);if(!input)return;const {player,action}=input;
  const dir=['left','right','up','down'].includes(action);
  // Real-time scenes consume both clusters before the solo handlers.
  // Change of scene clears old held keys but never discards the first input.
  if(scene!==partyContext){partyKeys.clear();partyTouch.clear();partyContext=scene;partyMark(null)}
  if(scene){
   e.preventDefault();e.stopImmediatePropagation();partyKeys.add(e.code);
   if(e.repeat)return;
   if(scene==='sumo'){
    if(action==='y')sumoAttack(S.sumo,'grapple',player===0);
    if(action==='b')sumoAttack(S.sumo,'sweep',player===0);
    if(action==='rb'&&player===0)sumoBoot(S.sumo)
   }else if(scene==='broth'||scene==='food'){
    if(action==='x'||action==='a')sumoMoment(scene==='broth'?'dash':'eat')
   }else if(scene==='night'){
    if(action==='a')nightInteract();if(action==='x')nightDodgeAction();if(action==='y')nightToggleMap(S.journey.night);
    if(action==='lb')partyCycle(-1);if(action==='rb')partyCycle(1);if(action==='b')nightWait()
   }else if(scene==='transfer'){
    if(action==='left')transferChoice(0);if(action==='up'||action==='a'||action==='x')transferChoice(1);if(action==='right')transferChoice(2)
   }
   return
  }
  // Both players can navigate puzzles/menus with only their own half.
  // E is not intercepted here, preserving the original "egg" debug code.
  if(dir||['a','x','b','lb','rb'].includes(action)){
   e.preventDefault();e.stopImmediatePropagation();
   if(dir){partyNav(action);return}
   if(e.repeat)return;
   if(action==='a'||action==='x'){partySelect();return}
   if(action==='b'){partyBack();return}
   if(action==='lb')partyCycle(-1);if(action==='rb')partyCycle(1)
  }
 },true);
 window.addEventListener('keyup',e=>{partyKeys.delete(e.code)},true);
 const clear=()=>{partyKeys.clear();partyTouch.clear();partyFlightTouch=0;partyAltitudeTouch=false;partyFocus=null};
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 partyModeUI();
}
function partyKeyboard(){if(!passportProfile&&!passportStampTimer){$('#padInput').showModal();partyFocus=null;partyPasswordMask()}}
function partyPasswordMask(){$('#padMasked').textContent='Heslo: '+('•'.repeat($('#passportPassword').value.length)||'—')}
function partyRealTime(){
 if(!started||document.hidden||$('#scenes').open||$('#padGuide').open||$('#padInput').open)return '';
 if(atmBoss?.duel.phase==='fight'&&!atmBoss.paused)return 'atm';
 if(!$('#modal').classList.contains('hidden'))return '';
 if(flight&&!flight.departure&&!flight.paused&&!flight.done)return 'flight';
 if(S.stage>=9&&S.stage<=11&&S.sumo?.phase==='play')return S.stage===11?'sumo':S.stage===9?'broth':'food';
 if(S.stage===6&&S.journey?.mode==='night'&&S.journey.night.phase==='play')return 'night';
 if(S.stage===6&&S.journey?.mode==='transfer'&&S.journey.transfer.run)return 'transfer';
 return ''
}
function partyVisible(b){
 if(!b||b.disabled||b.closest('[hidden],.hidden')||b.getClientRects().length===0)return false;
 const st=getComputedStyle(b);return st.visibility!=='hidden'&&st.display!=='none'
}
function partyRoot(){
 if($('#padInput').open)return $('#padInput');if($('#padGuide').open)return $('#padGuide');if($('#scenes').open)return $('#scenes');
 if(!$('#modal').classList.contains('hidden'))return $('#modal');
 if(!$('#checkpoint').classList.contains('hidden'))return $('#checkpoint');
 if(!$('#overlay').classList.contains('hidden'))return $('#overlay');
 return $('#game')
}
function partyCandidates(){return [...partyRoot().querySelectorAll('button,input')].filter(partyVisible)}
function partyMark(b){if(partyFocus!==b){partyFocus?.classList.remove('pad-focus');partyFocus=b;partyFocus?.classList.add('pad-focus')}}
function partyNav(dir){
 const list=partyCandidates();if(!list.length){partyMark(null);return}
 let current=list.includes(partyFocus)?partyFocus:list.includes(document.activeElement)?document.activeElement:null;
 if(!current){partyMark(list[0]);return}
 const r=current.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 const [dx,dy]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[dir];let best=null,score=Infinity;
 for(const b of list){if(b===current)continue;const s=b.getBoundingClientRect(),vx=s.left+s.width/2-x,vy=s.top+s.height/2-y,along=vx*dx+vy*dy,cross=Math.abs(vx*dy-vy*dx);if(along>4&&along+cross*2.1<score){score=along+cross*2.1;best=b}}
 if(!best){const i=list.indexOf(current);best=list[(i+(dx+dy)+list.length)%list.length]}
 partyMark(best);if(partyRoot()!==$('#game'))best.scrollIntoView({block:'nearest',inline:'nearest'});
}
function partySelect(){
 const list=partyCandidates();const b=list.includes(partyFocus)?partyFocus:list.includes(document.activeElement)?document.activeElement:list[0];
 if(!b)return;if(b.id==='passportPassword'){partyKeyboard();return}if(b.id==='restart'){if(!started){reset();return}if($('#padGuide').open)return;$('#padGuide').showModal();return}
 b.click()
}
function partyBack(){if($('#padInput').open)$('#padInput').close();else if($('#padGuide').open)$('#padGuide').close();else if($('#scenes').open)$('#scenes').close();else if(!$('#modal').classList.contains('hidden')&&dialogClose)closeModal();else if(!started&&!passportProfile)partyKeyboard()}
function partyCycle(step){if(!started||S.stage>=8||S.stage===0||!$('#modal').classList.contains('hidden')||walking)return;for(let i=1;i<=5;i++){const n=(active+step*i+10)%5;if(!S.away.includes(n)){choose(n);break}}}
function partyFrame(now){
 let pads=[];try{pads=Array.from(navigator.getGamepads?.()||[]).filter(g=>g&&g.connected&&g.mapping==='standard').sort((a,b)=>a.index-b.index)}catch{}
 const count=pads.length;if(count!==partyPadCount){partyPadCount=count;$('#padCount').textContent=count?count+'× gamepad':'Gamepady';if(count){partyFocus=null;partyPadPrompt=true}}
 // Keep P2 as P2 if the first controller is unplugged.
 for(const g of pads)if(!partySlots.includes(g.index)){const free=partySlots.findIndex(i=>i===null||!pads.some(p=>p.index===i));if(free>=0)partySlots[free]=g.index}
 if(!count)partySlots=[null,null];
 const old=partyPads.map(x=>x);for(let i=0;i<2;i++){partyPads[i]=partyPadState(pads.find(g=>g.index===partySlots[i]));partyEdges[i]={};for(const k of Object.keys(partyPads[i]))partyEdges[i][k]=partyPads[i][k]&&!old[i][k]}
 if($('#partyMode').disabled!==started)partyModeUI();
 const scene=partyRealTime();if(scene!==partyContext){partyKeys.clear();partyTouch.clear();partyContext=scene;partyMark(null);partyNavAt=0;}
 const edge=(i,k)=>!!partyEdges[i][k],pressed=(k)=>edge(0,k)||partyMode&&edge(1,k);
 const directions=['left','right','up','down'];
 if(scene==='flight'){
  if(partyMode||pads.some(g=>g.index===partySlots[0])||old[0].left||old[0].right||old[0].up||old[0].down){
   const altitude=(partyHeld(0,'right')||partyHeld(0,'down')?1:0)-(partyHeld(0,'left')||partyHeld(0,'up')?1:0);
   if(!partyAltitudeTouch&&(partyMode||altitude||old[0].left||old[0].right||old[0].up||old[0].down))steer(altitude);
  }
  flight.partySteer=partyMode?((partyHeld(1,'right')||partyHeld(1,'down')?1:0)-(partyHeld(1,'left')||partyHeld(1,'up')?1:0)||partyFlightTouch):0;
  document.querySelectorAll('[data-bank]').forEach(b=>b.classList.toggle('held',+b.dataset.bank===flight.partySteer));
  if(pressed('menu'))pauseFlight();return
 }
 if(scene==='atm'){
  bossInputSync();
  if(atmBoss.duel.humanBoss){const h=partyAtmP2();for(const k of Object.keys(h)){if(h[k])atmBossPress(atmBoss.duel,k);else atmBossRelease(atmBoss.duel,k)}}
  if(pressed('menu')){atmBoss.paused=true;bossClear();bossControls(true);karateAudio.sync()}return
 }
 if(scene==='sumo'){
  const s=S.sumo;
  if(edge(0,'y'))sumoAttack(s,'grapple');if(edge(0,'b'))sumoAttack(s,'sweep');if(edge(0,'rb'))sumoBoot(s);
  if(s.versus){if(edge(1,'y'))sumoAttack(s,'grapple',false);if(edge(1,'b'))sumoAttack(s,'sweep',false)}
  if(pressed('menu'))$('#padGuide').showModal();return
 }
 if(scene==='broth'||scene==='food'){
  if(pressed('a')||pressed('x'))sumoMoment(scene==='broth'?'dash':'eat');if(pressed('menu'))$('#padGuide').showModal();return
 }
 if(scene==='night'){
  let dir=directions.filter(k=>partyHeld(0,k)||partyMode&&partyHeld(1,k));partyNightDirection=dir;
  if(dir.length){const n=S.journey.night;n.route=[];n.target=null}
  if(pressed('a'))nightInteract();if(pressed('x'))nightDodgeAction();if(pressed('y'))nightToggleMap(S.journey.night);if(pressed('lb'))partyCycle(-1);if(pressed('rb'))partyCycle(1);if(pressed('b'))nightWait();if(pressed('menu'))$('#padGuide').showModal();return
 }else partyNightDirection=[];
 if(scene==='transfer'){if(pressed('left'))transferChoice(0);if(pressed('up')||pressed('a'))transferChoice(1);if(pressed('right'))transferChoice(2);if(pressed('menu'))$('#padGuide').showModal();return}
 if(!count)return;
 if(pressed('menu')){if($('#padGuide').open)$('#padGuide').close();else $('#padGuide').showModal();partyMark(null);return}
 if(pressed('b')){partyBack();return}
 if(pressed('lb'))partyCycle(-1);if(pressed('rb'))partyCycle(1);
 if(pressed('back')&&passportProfile&&!passportStampTimer&&!$('#padGuide').open&&!$('#padInput').open){$('#egg').classList.remove('hidden');$('#scenes').showModal();return}
 if(pressed('a')){partySelect();return}
 const dir=directions.find(k=>pressed(k))||directions.find(k=>partyPads[0][k]||partyMode&&partyPads[1][k]);
 if(dir&&(pressed(dir)||now>=partyNavAt)){partyNav(dir);partyNavAt=now+190}
 if(partyPadPrompt){partyPadPrompt=false;if(!partyFocus)partyNav('right')}
}
let partyNightDirection=[];
function partyNightSprint(){return partyMode&&(partyKeys.has('ShiftLeft')||partyKeys.has('ShiftRight'))}
if(typeof module!=='undefined')module.exports={partyPadState,partyFlightBalance,PARTY_FLIGHT_SPEED,PARTY_PITCH_MAX,partyKeyMaps,partyKeyAction};
