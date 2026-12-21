'use strict';
// An in-game passport puzzle, not web authentication. Never store or send the typed name.
const passportRoutes=Object.freeze([
 {id:0,name:'Honza',role:'Průvodce',perk:'Doplňující překlady u japonských automatů.',intro:'„Tak, pas… tedy heslo! Japonštinu nechte na mně.“'},
 {id:1,name:'Eva',role:'Pokladník',perk:'5 000 jenů z rezervy a nápověda u bankomatu.',intro:'„Doklady mám. Peněženku taky. A ještě rezervu pro případ nouze!“'},
 {id:2,name:'Tomáš',role:'Pilot',perk:'Rychlejší reakce při řízení letadla.',intro:'„Heslo? Hlavně ať už nemusím pilotovat letadlo.“'},
 {id:3,name:'Hugo',role:'Sprinter',perk:'Hugo běhá rychleji a výprava má 70 sekund na místenky.',intro:'„Odbavte nás rychle, prosím. Já už běžím k letadlu!“'},
 {id:4,name:'Emma',role:'Detektivka',perk:'Dva dílky mapy jsou od začátku správně natočené.',intro:'„Na ceduli je napsáno password, ne passport!“'}
]);
let passportProfile=null,passportStampTimer=null;
function recognizePassport(value){
 const normalize=s=>String(s).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const key=normalize(value);
 return passportRoutes.find(p=>normalize(p.name)===key)|| (key==='ema'?passportRoutes[4]:null);
}
function profileIs(i){return passportProfile?.id===i}
function reservationTime(){return profileIs(3)?70:55}
function passportHint(title){
 if(profileIs(0)){
  if(title.startsWith('ATM · お'))return ' Honzův slovníček: hikidashi znamená výběr hotovosti.';
  if(title.startsWith('JR 東日本'))return ' Honzův slovníček: shinki kōnyū znamená nový nákup.';
  if(title.startsWith('Suica · Zaplacení'))return ' Honzův slovníček: genkin znamená hotovost.';
  if(title.startsWith('指定席'))return ' Honzův slovníček: shiteiseki = rezervované místo.';
 }
 if(profileIs(1)&&title==='ATM · Výběr')return ' Eva: „Stačí desítka tisíc. Milion by se nám do batohů nevešel!“';
 return '';
}
function setProfileUI(){
 const badge=$('#profileTag');
 badge.textContent=passportProfile?'Režim: '+passportProfile.name:'';
 badge.title=passportProfile?.perk||'';
 badge.classList.toggle('hidden',!passportProfile);
 $('#profileTitle').textContent=passportProfile?passportProfile.name+' · '+passportProfile.role:'';
 $('#profilePerk').textContent=passportProfile?.perk||'';
}
function resetPassport(preserve=false){
 clearTimeout(passportStampTimer);passportStampTimer=null;
 if(!preserve)passportProfile=null;
 const panel=$('#checkpoint'),form=$('#passportForm'),field=$('#passportPassword');
 panel.classList.toggle('hidden',!!passportProfile);
 document.body.classList.toggle('checkpoint',!passportProfile);
 $('#overlay').classList.toggle('hidden',!passportProfile);
 form.classList.remove('approved','denied');form.reset();$('#passportSubmit').disabled=false;
 field.disabled=false;field.removeAttribute('aria-invalid');$('#passportMessage').textContent='';
 $('#passportStamp').classList.add('hidden');
 if(!passportProfile)$('#egg').classList.add('hidden');
 setProfileUI()
}
function setupPassport(){
 const form=$('#passportForm'),field=$('#passportPassword'),msg=$('#passportMessage');
 form.addEventListener('submit',e=>{
  e.preventDefault();if(passportStampTimer||passportProfile)return;
  const match=recognizePassport(field.value);
  field.value='';
  form.classList.remove('denied','approved');
  void form.offsetWidth;
  if(!match){
   form.classList.add('denied');field.setAttribute('aria-invalid','true');
   msg.textContent='Úředník: „To není heslo žádného z našich pěti cestovatelů!“';
   danger();field.focus();return
  }
  passportProfile=match;S.profile=match.id;active=match.id;
  field.disabled=true;$('#passportSubmit').disabled=true;field.removeAttribute('aria-invalid');
  form.classList.add('approved');$('#passportStamp').classList.remove('hidden');
  msg.textContent=match.intro;
  setProfileUI();jingle();
  passportStampTimer=setTimeout(()=>{
   passportStampTimer=null;
   $('#checkpoint').classList.add('hidden');document.body.classList.remove('checkpoint');
   $('#overlay').classList.remove('hidden');$('#launch').focus();update()
  },1250)
 });
 field.addEventListener('input',()=>{form.classList.remove('denied');field.removeAttribute('aria-invalid');msg.textContent=''});
}
function drawCheckpoint(){
 printScene('abu');
 // The group waits at the booth; coats and backpacks match the rest of the game.
 people.forEach((p,i)=>{
  const x=709+i*97,y=643+i%2*4;
  drawPerson(c,p,x,y,p.scale*.69,0,passportProfile?.id===i)
 });
}
