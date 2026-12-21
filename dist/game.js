'use strict';
const $=s=>document.querySelector(s), canvas=$('#scene'), c=canvas.getContext('2d'), W=1280,H=720;
const C={ink:'#233b46',cream:'#fff2d6',red:'#c64e42',teal:'#458a88',sky:'#8abdc5',green:'#98bb9e'};
const people=[
 {name:'Honza',role:'Zná Japonsko',short:'japonština',shirt:'#486c91',pants:'#3c465d',bag:'#d3a553',hair:'#654536',skin:'#f3c397',scale:1.04,style:'honza'},
 {name:'Eva',role:'Finance',short:'peníze',shirt:'#c64e5b',pants:'#38465a',bag:'#457f7f',hair:'#614034',skin:'#f2c3a0',scale:1.12,style:'eva'},
 {name:'Tomáš',role:'Finance',short:'peníze',shirt:'#7f9b66',pants:'#4d515b',bag:'#8e665c',hair:'#a6a4a0',skin:'#e6b796',scale:1.04,style:'tomas'},
 {name:'Hugo',role:'Rychlé ruce',short:'rychlost',shirt:'#dfa84a',pants:'#415968',bag:'#4b8797',hair:'#76513a',skin:'#edbc91',scale:.84,style:'hugo'},
 {name:'Emma',role:'13 let · pozornost',short:'postřeh',shirt:'#9373ab',pants:'#365d6a',bag:'#e6aa51',hair:'#ab885b',skin:'#f3c4a0',scale:.72,style:'emma'}
];
const chapters=['Přílet','Pasová kontrola','Jeny','Suica','Vlak','Místenky','Tokyo!'];
let S={}, started=false, startTime=0, sceneStart=0, t=0,last=0,active=0, talking=0, toastID, timer=null, audio=null,sound=false, hot=[], walking=null, dialogClose=null;
const art={};
for(const name of ['cover','hall','runway','tokyo']){
 const img=new Image();img.src=name+'.webp';art[name]=img;
}
function printScene(name){
 const img=art[name];if(img.naturalWidth)c.drawImage(img,0,0,W,H);
 else {c.fillStyle='#f8d59c';c.fillRect(0,0,W,H)}
}
function petals(){
 for(let i=0;i<34;i++){
  const y=(i*173+t*(21+i%7*4))%760-20,x=(1410+i*231-t*(17+i%8*3)+Math.sin(t+i)*28)%1420;
  if(!started&&x<560&&y<460)continue;
  c.save();c.translate(x,y);c.rotate(i+t*.95);c.scale(.65+i%4*.19,Math.cos(i+t)*.36+.66);
  ellipse(c,0,0,7,3.8,i%2?'#ffc3b5':'#fff0d9','#c7655255',1);c.restore();
 }
}
function reset(){
 document.body.classList.add('cover');hot=[];
 if(timer)clearInterval(timer);timer=null;
 S={stage:0,passes:[],cash:[],suica:0,age:false,window:false,language:false,cleaned:false,reserved:[],extra:[],away:[],late:false,seconds:0,landed:false,phase:'intro',moves:0};
 started=false;active=0;walking=null;startTime=performance.now();sceneStart=startTime;
 people.forEach((p,i)=>{p.x=350+i*115;p.target=p.x;p.y=565;p.flip=1});
 $('#overlay').classList.remove('hidden');$('#modal').classList.add('hidden');$('#heat').classList.add('hidden');$('#speech').classList.add('hidden');$('#toast').classList.remove('visible');$('#hotspots').innerHTML='';update();
}
function play(freq=420,dur=.11,type='sine',vol=.04){
 if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch(e){}
}
function jingle(){[523,659,784,1047].forEach((n,i)=>setTimeout(()=>play(n,.23,'triangle'),i*115))}
function danger(){[440,360,260].forEach((f,i)=>setTimeout(()=>play(f,.16,'triangle',.055),i*125))}
function speak(who,msg,dur=5200){$('#speaker').textContent=who;$('#say').textContent=msg;$('#speech').classList.remove('hidden');talking=performance.now()+dur}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').classList.remove('visible'),2700)}
function choose(i){if(!$('#modal').classList.contains('hidden'))return;if(walking){toast('Moment, postava právě dochází k cíli.');return}if(S.away.includes(i)){toast('Tato postava už sedí ve vlaku.');return}active=i;play(520,.07);update();if(started&&S.stage!==0&&!$('#modal').classList.contains('hidden'))return;if(started&&S.stage>0&&S.stage<6)speak(people[i].name,['„Já vím, co znamenají skoro všechny cedule.“','„Já mám kartu. Ale kdo rozumí tomu automatu?“','„Hlavně klid. A kde je bankomat?“','„Jsem rychlejší než ta fronta!“','„Můžu se podívat na ty malé nápisy?“'][i],2900)}
function move(x){const p=people[active];p.flip=x<p.x?-1:1;p.target=Math.max(65,Math.min(W-65,x))}
function travel(n){
 S.stage=n;sceneStart=performance.now();walking=null;closeModal();$('#heat').classList.add('hidden');
 people.forEach((p,i)=>{p.target=p.x=305+i*122;p.flip=1});
 if(n===1)speak('Honza','„Vítejte v Japonsku! Zaprvé: správná fronta. Zadruhé: žádná improvizace.“');
 if(n===2)speak('Eva','„Všichni máme pas. Teď potřebujeme jeny. Bankomat, nebo automat na nudle?“');
 if(n===3)speak('Honza','„Zelená karta Suica. Věřte mi. Jen prosím nemačkejte všechno najednou.“');
 if(n===4)speak('Hugo','„To je náš vlak? Proč ho právě všichni uklízejí?“');
 if(n===5)speak('Honza','„POZOR! Suica nestačí. Na Narita Express potřebujeme ještě rezervaci!“',6500);
 if(n===6){S.phase='end';S.away=[];jingle();speak('Emma','„Tak konečně všichni v Tokiu. A to jsme teprve začali!“',8000)}
 update();setHot();
}
function update(){
 $('#chapter').textContent=chapters[S.stage];$('#dots').innerHTML=chapters.map((_,i)=>'<span class="dot '+(i<S.stage?'done':i===S.stage?'now':'')+'"></span>').join('');
 const task=[
 ['Připoutejte se. Přistáváme!','Přežijte dramatický přílet.'],
 ['Projděte pasovou kontrolou','Každý musí předložit svůj pas. Nejprve zjistěte správnou frontu.'],
 ['Najděte japonské jeny','Bankomat zvládnou pouze Eva a Tomáš. Pozor na automat s občerstvením.'],
 [S.suica===5?'Pět karet je připraveno!':'Kupte 5 karet Suica',!S.route?'Honza musí najít trasu na mapě linek.':S.age?'Ověření věku je hotové. Dokončete nákup v automatu.':'Honza rozumí nápisům. Emma najde malé okénko pro ověření věku.'],
 [S.cleaned?'Vlak je připraven k odjezdu':S.rhythm?'Počkejte na vlak a úklid':'Zopakujte znělku nástupiště',S.rhythm?'V Japonsku je i úklid rychlejší než naše skupina.':'Hugo má rychlé ruce. Dovede zopakovat světelný signál?'],
 [S.late?'Dostaňte Honzu a Tomáše do dalšího vlaku':'Rychle! Kupte místenky',S.late?'První tři už odjeli. Zbývají dvě poslední místenky.':'Eva, Emma a Hugo musí koupit své místenky včas!'],
 ['Epizoda dokončena!','Všichni dorazili do Tokia. Pokračování příště…']
 ][S.stage];
 $('#task').textContent=task[0];$('#guide').textContent=task[1];
 $('#inventory').innerHTML=['🛂 '+S.passes.length+'/5','¥ '+(S.cash.length*10000-S.suica*2000-(S.reserved.length+S.extra.length)*1500).toLocaleString('cs-CZ'),'▣ Suica '+S.suica+'/5','🎟 '+(S.reserved.length+S.extra.length)+'/5'].map(x=>'<span class="item">'+x+'</span>').join('');
 const party=$('#party');party.innerHTML='';
 people.forEach((p,i)=>{const b=document.createElement('button');b.className='character '+(active===i?'active ':'')+(S.away.includes(i)?'away':'');b.title=p.role;b.setAttribute('aria-label',p.name+' – '+p.role);b.innerHTML='<span class="key">'+(i+1)+'</span><canvas class="avatar" width="100" height="90"></canvas><b>'+p.name+'</b><small>'+p.short+(S.away.includes(i)?' · 🚆':'')+'</small>';b.onclick=()=>choose(i);party.append(b);let g=b.querySelector('canvas').getContext('2d');drawPerson(g,p,50,157,.83,0,false,true);});
}
function hotItem(label,x,y,fn,done=false){return{label,x,y,fn,done}}
function setHot(){
 if(!started){$('#hotspots').innerHTML='';return}
 switch(S.stage){
 case 0:hot=S.landed?[hotItem('Vystoupit z letadla',1000,510,()=>travel(1))]:[];break;
 case 1:hot=[hotItem('Informační cedule',386,210,signPassport,S.correctLine),hotItem('Pasová kontrola',940,340,passport,S.passes.length===5)];if(S.passes.length===5)hot.push(hotItem('Příletová hala',1130,530,()=>travel(2)));break;
 case 2:hot=[hotItem('Bankomat ATM',750,322,atm,S.cash.length===2),hotItem('Automat na pití',190,335,vending),hotItem('CEDULE JR',1060,195,()=>speak('Honza','„JR a železnice! Po získání peněz tudy do stanice.“'))];if(S.cash.length===2)hot.push(hotItem('Ke stanici',1140,535,()=>travel(3)));break;
 case 3:hot=[hotItem('Automat Suica',760,268,suica,S.suica===5),hotItem('Malé okénko',1050,350,windowCheck,S.age),hotItem('Mapa linek',280,250,mapPuzzle,S.route)];if(S.window&&!S.age)hot.push(hotItem('Dětský pas',1130,510,verifyAge));if(S.suica===5)hot.push(hotItem('Vstup na nástupiště',1120,525,()=>travel(4)));break;
 case 4:hot=[hotItem(S.cleaned?'Nastoupit':!S.rhythm?'Znělka nástupiště':trainWait?'Probíhá úklid…':'Počkat na vlak',970,490,waitTrain,S.cleaned),hotItem('Elektronická tabule',400,165,()=>speak('Honza','„Narita Express. N’EX. Tohle je rychlovlak do Tokia.“'))];break;
 case 5:hot=[hotItem(S.late?'Automat · další vlak':'Automat · místenky!',790,300,reserve,S.late?S.extra.length===2:S.reserved.length===3),hotItem(S.late?'Nástupiště 2':'Odjezd N’EX',1120,498,board)];break;
 default:hot=[hotItem('Hrát znovu',1090,522,reset)];break;
 }
 let h=$('#hotspots');h.innerHTML='';hot.forEach(item=>{const b=document.createElement('button');b.className='hot'+(item.done?' completed':'');b.style.left=(item.x/W*100)+'%';b.style.top=(item.y/H*100)+'%';b.textContent=item.label;b.onclick=()=>act(item);h.append(b)}); 
}
function act(item){if(walking||S.train==='depart'&&S.stage===5)return;play(600,.08);if(S.stage===0||S.stage===6){item.fn();return}move(item.x+(active-2)*38);walking={item,start:performance.now()};}
function requireChar(ids,msg){if(ids.includes(active))return true;speak(people[active].name,msg);toast('Zkus jinou postavu (1–5).');danger();return false}
function openModal(title,sub,screen,options,extra='',close=true){
 const m=$('#modal');m.classList.remove('hidden');m.innerHTML='<div class="dialog" role="dialog" aria-modal="true"><h2>'+title+'</h2><p class="sub">'+sub+'</p><div class="screen">'+screen+'</div>'+extra+'<div class="menu"></div><div class="msg" aria-live="polite"></div>'+(close?'<button class="close">Zpět do hry</button>':'')+'</div>';
 if(/ATM|Suica|指定席|特急券|JR 東日本/.test(title)){options=options.slice();for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}}options.forEach(o=>{const b=document.createElement('button');b.className='choice '+(o.primary?'primary':'');b.textContent=o.label;b.onclick=()=>{play(430,.08);o.action(b)};m.querySelector('.menu').append(b)});if(S.stage===5&&!S.late&&timer){m.querySelector('.dialog').insertAdjacentHTML('afterbegin','<b id="remaining">'+$('#clock').textContent+'</b>')}if(close)m.querySelector('.close').onclick=closeModal;dialogClose=close;
}
function closeModal(){ $('#modal').classList.add('hidden');dialogClose=null}
function bad(b,msg){b.classList.add('wrong');$('#modal .msg').textContent=msg;danger();setTimeout(()=>b.classList.remove('wrong'),400)}
const err=(label,msg)=>({label,action:b=>bad(b,msg)});
function signPassport(){if(!requireChar([0],'„Na ceduli jsou samé znaky! Honzo?“'))return;openModal('入国審査 · Imigrace','Honza rozpoznává cedule. Která fronta je pro naši rodinu?','<small>NARITA TERMINAL</small>どの列に並びますか？',[{label:'外国人 · Foreign visitors',action:()=>{S.correctLine=true;closeModal();update();setHot();jingle();speak('Honza','„Gaikokujin. Cizinci! Tudy, prosím.“')}},err('日本人 · Japanese nationals','Nejsme japonští občané!'),err('乗継 · Transfer','Nečekáme na další let.'),err('トイレ · Toilet','Tohle je toaleta!')])}
function passport(){if(!S.correctLine){speak('Úředník','„Next? Foreign residents? Which line?“');toast('Nejprve přeložte ceduli s Honzou.');return}if(S.passes.includes(active)){toast(people[active].name+' už má razítko.');return}
 let p=people[active];openModal('Pasová kontrola',''+p.name+' stojí před přepážkou. Vyber správný doklad.','<small>IMMIGRATION</small>「パスポートをお願いします。」',[{label:'Předložit pas',action:()=>{S.passes.push(active);closeModal();jingle();speak('Úředník','„Welcome to Japan!“ Razítko získává '+p.name+'!');update();setHot()}},err('Ukázat batoh','To není cestovní doklad.'),err('Nabídnout řízek','Úředník odmítá snídani.'),err('Mávnout rukou','Úředník ukazuje na pas.')]);}
function atm(){if(!requireChar([1,2],'„Já nemám přístup k penězům. Zkus Evu nebo Tomáše.“'))return;if(S.cash.includes(active)){toast('Peníze už vyzvednuty. Ještě druhý dospělý.');return}
 openModal('ATM · お引き出し','Displej je přepnutý do japonštiny a hlas mluví závratnou rychlostí.','<small>WELCOME</small>お取引を選んでください',[err('残高照会','Zůstatek. To není výběr.'),{label:'お引き出し · ¥',action:()=>atmAmount()},err('振込','Převod peněz! Raději ne.'),err('暗証番号変更','Ne, PIN měnit nechceme.')]);}
function atmAmount(){openModal('ATM · Výběr','Kolik jenů má podle Honzy smysl vybrat na první část cesty?','<small>金額を指定してください</small>¥ _____',[err('¥ 100','Na vlak by to nestačilo.'),{label:'¥ 10 000',action:()=>{S.cash.push(active);closeModal();update();setHot();jingle();speak(people[active].name,'„Deset tisíc jenů! Automat mi dokonce poděkoval.“')}},err('¥ 1 000 000','Příliš ambiciózní!'),err('キャンセル','Storno. Zkus to znovu.')]);}
function vending(){
 const names=['Zelený čaj','Horká káva','Melounová limonáda','Záhadná plechovka'];
 openModal('自動販売機 · Automat na pití','Tohle opravdu není bankomat. Ale ten výběr…','<small>HOT / COLD</small>いらっしゃいませ！',names.map((n,i)=>({label:n,action:()=>{closeModal();speak(people[active].name,['„Vypadá to jako čaj. A chutná to jako čaj!“','„Horká káva z plechovky? To je budoucnost.“','„Chutná to jako limonáda z jiné planety.“','„Netuším, co to je, ale Japonci vědí, co dělají.“'][i]);toast('Pauza na občerstvení. Peníze si schovejte.')}})));}
function suica(){if(S.payReady&&S.suica!==5&&[1,2].includes(active)){suicaPay();return}if(S.suica===5){toast('Všech pět zelených karet je v batůžcích.');return}if(!S.route){speak('Honza','„Nejdřív si na mapě sestavíme cestu do Tokia.“');return}if(!S.language&&!requireChar([0],'„Co to má znamenat? パン? ハン? Honzo, pomoc!“'))return;suicaMenu()}
function suicaMenu(){
 openModal('JR 東日本 · 券売機','Přívětivý automat má 47 tlačítek. Tohle je jen první obrazovka.','<small>きっぷ・ICカード</small>ご希望のサービスをお選びください',[err('定期券','Předplatné, nikoliv karta.'),{label:'Suica 新規購入',action:()=>{S.language=true;suicaType()}},err('入場券','Vstupenka na nástupiště!'),err('払い戻し','Vrácení peněz!'),err('指定席','Místenky. Honza je zatím přehlíží.'),err('領収書','Nákup účtenky bez nákupu…')]);
}
function suicaType(){openModal('Suica · Typ karty','Automat chce vědět, zda kupujete kartu pro dospělého nebo dítě.','<small>ご利用者</small>大人 / 小児',[{label:'大人 · Dospělí',action:()=>suicaCount()}, {label:'小児 · Děti',action:()=>{closeModal();speak('Automat','„ピー！ Potřebuji ověření věku u okénka.“');toast('Najdi malé okénko. Emma si ho všimne nejlépe.')}}]);}
function suicaCount(){openModal('Suica · Počet','Máte pět členů výpravy. Automat si ale ještě vyžádá ověření věku mladších cestovatelů.','<small>人数を選択</small>購入枚数 ?',[err('1 枚','To nestačí všem.'),err('3 枚','Kdo zůstane v Naritě?'),{label:'5 枚',action:()=>{if(!S.age){closeModal();speak('Automat','„年齢確認！ Nejdříve ověřte věk u okénka.“');toast('Emma musí najít okénko, Honza jej otevře.');return}suicaPay()}},err('10 枚','Výprava se ještě nerozmnožila.')]);}
function windowCheck(){
 if(S.age){toast('Věk ověřen. Zpět k automatu.');return}
 if(!S.foundWindow){if(!requireChar([4],'„Kde to okénko vůbec je? Emmo, ty uvidíš i malý nápis.“'))return;S.foundWindow=true;speak('Emma','„Tady je malinké okénko! Nápis 年齢確認. Ale je zavřené.“');toast('Přepni na Honzu a otevři okénko z chodbičky.');setHot();return}
 if(!S.window){if(!requireChar([0],'„Honza ví, kudy do veřejné chodbičky vedle samoobslužného okénka.“'))return;S.window=true;people[0].target=1120;speak('Honza','„Moment! Tohle je samoobslužné ověřovací okénko. Zahraju si na úředníka! Další, prosím!“');toast('Nyní vyber Emmu a ukaž pas u okénka.');setHot();return}
 speak('Honza','„Další! Předložte pas, prosím.“');verifyAge()
}
function verifyAge(){if(!requireChar([4,3],'„Teď potřebujeme pas mladších cestovatelů, nejlépe Emmy.“'))return;
 openModal('Honza u okénka','Honza nasadí pomyslnou úřednickou čepici a velmi vážně nahlédne do pasů. Jako samozvaný úředník v divadelním okénku se tváří důležitě.','<small>年齢確認 · AGE CHECK</small>Emma: 13 let. Hugo: mladší člen výpravy.',[
 {label:'Potvrdit skutečný věk',action:()=>{S.age=true;closeModal();jingle();update();setHot();speak('Honza','„Věk souhlasí. Prosím, držte se skutečného věku! Další, prosím!“')}},
 err('Hádat věk podle výšky','Tak úředník nepracuje.'),err('Všichni 7 let','Ani omylem. Použij skutečné údaje.'),err('Otisk batůžku','Pas je stále užitečnější.')
 ]);
}
function suicaPay(){openModal('Suica · Zaplacení','Pět karet. Vlož jeny a nezapomeň na zelené potvrzení.','<small>合計</small>お支払い  ¥ 10 000',[{label:'現金 · Hotovost',action:()=>{if(![1,2].includes(active)){closeModal();speak('Honza','„Peníze má Eva nebo Tomáš. Popros je, ať zaplatí.“');S.payReady=true;setHot();return}finalSuica()}},err('Cancel · 取消','Ne! Tolik práce…'),err('領収書のみ','Jen účtenka nestačí.'),err('電子マネー','Ještě nemáme karty!')]);}
function finalSuica(){S.payReady=false;S.suica=5;closeModal();jingle();speak('Automat','„ピピピピピ！“ Pět zelených Suica karet konečně vypadne.');update();setHot()}
let trainWait=false;
function waitTrain(){if(!S.rhythm){memoryGame();return}if(S.cleaned){travel(5);briefing();return}
 if(trainWait)return;trainWait=true;S.train='arriving';setHot();sceneStart=performance.now();speak('Hugo','„PŘIJÍŽDÍ! A je opravdu dlouhý!“');play(130,.6,'sawtooth',.04);
 setTimeout(()=>{if(S.stage!==4){trainWait=false;return}S.train='cleaning';sceneStart=performance.now();speak('Eva','„Všichni se uklonili a teď uklízejí celý vlak. To je choreografie!“');jingle();setTimeout(()=>{if(S.stage!==4){trainWait=false;return}S.train='ready';S.cleaned=true;trainWait=false;update();setHot();speak('Emma','„Dveře se otevřely. A všechna sedadla se otočila najednou!“');},4200)},2600)
}
function beginTimer(){if(timer)clearInterval(timer);$('#heat').classList.remove('hidden');S.seconds=55;$('#clock').textContent='00:55';timer=setInterval(()=>{if(S.stage!==5||S.late){clearInterval(timer);return}S.seconds--;$('#clock').textContent='00:'+String(S.seconds).padStart(2,'0');if($('#remaining'))$('#remaining').textContent=$('#clock').textContent;if(S.seconds<=10){$('#heat').style.background=S.seconds%2?'#e65337':'#a52e32';play(680,.06,'square',.025)}if(S.seconds<=0){clearInterval(timer);timer=null;closeModal();if(S.reserved.length===3)departFirst();else{S.retries=(S.retries||0)+1;S.reserved=[];walking=null;update();setHot();briefing(true)}}},1000)}
function reserve(){
 if(S.late){if(!requireChar([0,2],'„Vy ostatní už jste ve vlaku.“'))return;if(S.extra.includes(active)){toast('Tato místenka už je koupená.');return}reservationMenu(true);return}
 if(!requireChar([1,3,4],'„Honza studuje původní japonský návod a Tomáš má pomalejší automat. Eva, Hugo nebo Emma musí jednat!“'))return;
 if(S.reserved.includes(active)){toast('Tato postava už má místenku. Přepni na další.');return}reservationMenu(false)
}
function reservationMenu(late){
 openModal('指定席 · Místenky','Tlačítka se znovu promíchala. Vyber rezervované sedadlo do Tokia pro '+people[active].name+'.','<small>NARITA EXPRESS · N’EX</small>特急券・指定席',[err('自由席','Volné sezení? N’EX chce místenku.'),err('普通きっぷ','Pouhá jízdenka nestačí.'),{label:'指定席 · Reserved seat',action:()=>seatDest(late)},err('グリーン車','Luxusní vůz, ale teď opravdu spěcháme!')]);}
function seatDest(late){openModal('特急券 · Trasa','Vyber správný cíl.','<small>行き先</small>成田空港 → ?',[err('新宿','Teď jedeme na Tokyo Station.'),{label:'東京 · Tokyo',action:()=>seatConfirm(late)},err('成田','Tady už jsme!'),err('京都','To je až další kapitola.')]);}
function confirmTicket(late){openModal('指定席 · Potvrzení','Honza z dálky mává a křičí „Midori!“ (zelená).','<small>確認</small>予約を確定しますか？',[{label:'確定 · 確認',primary:true,action:()=>{let p=active;if(late){S.extra.push(p)}else{S.reserved.push(p)}closeModal();jingle();speak(people[p].name,'„Místenka! A dokonce i na správný vlak.“');update();setHot();if(!late&&S.reserved.length===3)departFirst();else if(late&&S.extra.length===2)speak('Tomáš','„Dvě místenky na další vlak. Nakonec se nám podařilo úplně všechno!“')}},err('取消','Storno! Ne, ne, ne!')]);}
function departFirst(){if(S.late)return;clearInterval(timer);timer=null;S.late=true;S.away=[1,3,4];S.departed=performance.now();active=0;$('#heat').classList.add('hidden');closeModal();danger();speak('Eva','„HONZO! TOMÁŠI! MY JEDEME! UVIDÍME SE V TOKIU!“',6000);toast('První vlak odjel. Honza a Tomáš musí koupit další místenky.');update();setHot()}
function board(){if(S.train==='depart')return;if(!S.late){speak('Průvodčí','„Reserved seats, please!“');toast('Nejdřív rezervujte místenky pro Evu, Emmu a Huga.');return}if(S.extra.length<2){toast('Honza a Tomáš potřebují oba místenku.');return}S.train='depart';$('#hotspots').innerHTML='';S.departed=performance.now();speak('Honza','„Ještě že v Japonsku jezdí další vlak. Tokio, už jedeme!“');const trip=S;setTimeout(()=>{if(trip===S)travel(6)},2200)}
/* Original hand-drawn vector animation rendered directly onto canvas. */
function round(g,x,y,w,h,r=8,fill='#fff',stroke=C.ink,lw=3){g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function ellipse(g,x,y,rx,ry,fill,stroke=null,lw=3){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function poly(g,pts,fill,stroke=C.ink,lw=3){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>g.lineTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function line(g,pts,col=C.ink,lw=3){g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.stroke()}
function txt(g,s,x,y,size=25,col=C.ink,bold=700,align='left'){g.font=bold+' '+size+'px system-ui, sans-serif';g.textAlign=align;g.fillStyle=col;g.fillText(s,x,y)}
function grd(g,x,y,x2,y2,stops){let d=g.createLinearGradient(x,y,x2,y2);stops.forEach(([a,b])=>d.addColorStop(a,b));return d}
function drawPerson(g,p,x,y,scale=p.scale,step=0,selected=false,portrait=false){
 g.save();g.translate(x,y);g.scale(scale,scale); if(!portrait)ellipse(g,0,4,36,9,'#263b4c37');
 const bob=portrait?0:Math.sin(step)*2.5;g.translate(0,bob); if(p.flip===-1&&!portrait)g.scale(-1,1);
 // legs, backpack, jacket
 let leg=portrait?0:Math.sin(step)*9;
 line(g,[[-12,-44],[-13+leg,-22],[-11+leg,-7]],p.pants,18);line(g,[[12,-44],[12-leg,-22],[12-leg,-7]],p.pants,18);
 g.save();g.translate(-11+leg,0);g.rotate(leg*.012);round(g,-15,-9,29,13,5,'#374653');g.restore();
 g.save();g.translate(12-leg,0);g.rotate(-leg*.012);round(g,-7,-9,28,13,5,'#374653');g.restore();
 round(g,-39,-105,34,65,13,p.bag);round(g,-43,-70,15,19,5,p.bag);line(g,[[-27,-92],[-28,-64]],'#d9d3a5',3);
 // rear hair and ponytail
 if(p.style==='eva'||p.style==='emma'){round(g,-30,-155,60,p.style==='emma'?106:80,22,p.hair);}
 if(p.style==='tomas'){poly(g,[[-18,-151],[-37,-140],[-41,-111],[-34,-85],[-23,-111],[-20,-135]],p.hair);ellipse(g,-32,-132,8,7,'#777d7e',C.ink);}
 round(g,-28,-99,57,58,14,p.shirt);round(g,-34,-96,15,43,9,p.shirt);round(g,20,-96,15,44,9,p.shirt);ellipse(g,-27,-52,7,9,p.skin,C.ink,2);ellipse(g,27,-51,7,9,p.skin,C.ink,2);
 line(g,[[-12,-98],[-14,-70]],p.bag,6);line(g,[[16,-96],[16,-71]],p.bag,6);line(g,[[-10,-102],[0,-94],[9,-102]],'#fff4dc',2);
 round(g,-7,-117,14,20,6,p.skin);ellipse(g,-27,-135,6,9,p.skin,C.ink,2);ellipse(g,27,-135,6,9,p.skin,C.ink,2);ellipse(g,0,-140,28,34,p.skin,C.ink);
 if(p.style==='honza'||p.style==='hugo'){poly(g,[[-29,-139],[-33,-153],[-27,-168],[-10,-176],[10,-175],[28,-164],[30,-144],[20,-151],[17,-156],[7,-151],[-7,-155],[-19,-144]],p.hair);line(g,[[-22,-163],[-7,-166],[6,-161]],'#997451',3)}
 else if(p.style==='eva'||p.style==='emma'){poly(g,[[-29,-135],[-33,-155],[-20,-171],[0,-176],[20,-168],[31,-152],[27,-133],[21,-157],[8,-165],[-4,-152],[-16,-149],[-23,-138]],p.hair);line(g,[[-24,-158],[-16,-167],[-7,-166]],p.style==='emma'?'#d2ac70':'#966a49',3)}
 else if(p.style==='tomas'){ellipse(g,-19,-156,7,10,p.hair);ellipse(g,20,-154,6,9,p.hair);line(g,[[-10,-166],[4,-169],[14,-164]],'#fbe1b9',2)}
 ellipse(g,-11,-140,3.8,5.2,C.ink);ellipse(g,11,-140,3.8,5.2,C.ink);ellipse(g,-12,-141,1,1.3,'#fff');ellipse(g,10,-141,1,1.3,'#fff');
 if(p.style==='honza'||p.style==='tomas'){round(g,-21,-150,18,18,5,null,C.ink,2.4);round(g,3,-150,18,18,5,null,C.ink,2.4);line(g,[[-3,-142],[3,-142]],C.ink,2);}
 line(g,[[0,-138],[-2,-130],[3,-130]],'#b77c67',2);g.beginPath();g.moveTo(-8,-121);g.quadraticCurveTo(0,-115,8,-122);g.strokeStyle='#8c5549';g.lineWidth=2.2;g.stroke();
 ellipse(g,-18,-128,5,3,'#e69682a3');ellipse(g,18,-128,5,3,'#e69682a3');
 if(selected&&!portrait){poly(g,[[-9,-200],[9,-200],[0,-185]],'#ffca64',C.ink,2);ellipse(g,0,5,41,12,null,'#ffb83d',3)}
 g.restore();
}
function sign(x,y,w,h,title,sub,fill='#164653'){
 round(c,x,y,w,h,9,fill,C.ink,4);txt(c,title,x+w/2,y+h*.47,Math.min(h*.32,34),'#fff4da',850,'center');txt(c,sub,x+w/2,y+h*.78,Math.min(h*.22,18),'#c4ddcb',600,'center');
}
function light(x,y,w){round(c,x,y,w,12,6,'#fff6ce',null);c.fillStyle='#ffedbc2a';c.fillRect(x-18,y+12,w+36,75)}
function background(kind){printScene('hall')}
function plane(x,y,s,angle=0,shadow=false){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
 // far wing
 poly(c,[[-25,3],[-163,30],[-194,55],[-152,55],[97,10]],'#b6c3bd',C.ink,3);
 // fuselage
 c.beginPath();c.moveTo(-236,0);c.bezierCurveTo(-230,-23,-180,-34,-105,-34);c.lineTo(146,-34);c.quadraticCurveTo(196,-31,221,-8);c.quadraticCurveTo(242,7,216,16);c.quadraticCurveTo(161,33,90,30);c.lineTo(-188,30);c.quadraticCurveTo(-230,27,-236,0);c.fillStyle='#fff4dd';c.fill();c.strokeStyle=C.ink;c.lineWidth=4;c.stroke();
 poly(c,[[-205,-21],[-240,-104],[-200,-111],[-125,-28]],'#b3413e');poly(c,[[-232,-94],[-202,-95],[-150,-30],[-177,-33]],'#e6af80',null);
 // wing main
 poly(c,[[15,12],[-91,92],[-47,100],[120,20]],'#d3ded7');poly(c,[[-89,92],[-64,83],[-45,100],[-47,100]],'#b4473c',null);
 // nacelle and landing gear
 ellipse(c,4,54,34,17,'#afc4c6',C.ink,3);ellipse(c,30,54,12,15,'#466b78',C.ink,2);
 line(c,[[-133,28],[-130,49]],C.ink,5);ellipse(c,-130,53,13,12,'#233a42','#758a81');line(c,[[166,24],[165,48]],C.ink,5);ellipse(c,165,52,10,10,'#233a42','#758a81');
 line(c,[[-208,6],[216,6]],'#ae3c37',6);
 for(let xx=-160;xx<137;xx+=25){round(c,xx,-17,13,9,3,'#44818d',C.ink,1.5)}
 poly(c,[[174,-21],[197,-14],[204,-4],[174,-5]],'#416978',C.ink,2);
 txt(c,'HUBIČKA AIR',0,-19,15,'#334b58',850,'center');c.restore();
}
function landing(now){
 const elapsed=(now-sceneStart)/1000,p=started?Math.min(elapsed/6.5,1):.05;
 if(!started){printScene('cover');petals();return}
 printScene('runway');
  let x=started?100+p*890:840,y=started?160+p*314:255, sc=started?.85+p*.37:1.04, a=started?-.17+p*.18:-.14;
 if(p>.73&&p<.91){let shake=Math.sin(elapsed*60)*9*(1-p);x+=shake;y+=shake;for(let i=0;i<8;i++)ellipse(c,x-145*sc-i*21,y+63+i*2,22+i*5,12+i*2,'#e8e3cf5b')}
 if(p>.93){y=466;sc=1.17}
 plane(x,y,sc,a);
 if(started&&p<.72){for(let i=0;i<10;i++){let xx=(i*173-t*700)%1500;line(c,[[xx,100+i*55],[xx+70,94+i*55]],'#fff4d83c',3)}}
 if(started&&p<.31){txt(c,'TURBULENCE!',W/2,115,53,'#ffeaad',950,'center');txt(c,'成田空港まであと少し',W/2,145,20,'#fff3d4',700,'center')}
 if(started&&p>.7&&p<.85){txt(c,'ドン!!!',W/2,150,75,'#ffe58f',950,'center');txt(c,'BUM!',W/2,205,30,'#f5e1b5',900,'center')}
 if(S.landed){txt(c,'NARITA',92,210,90,'#fff0c8',950);txt(c,'成田国際空港',100,245,30,'#ffdd9e',800)}
}
function gate(){
 background('passport');sign(146,112,478,100,'入国審査 · IMMIGRATION','外国人 / FOREIGN VISITORS');sign(674,120,400,76,'日本へようこそ','WELCOME TO JAPAN','#2e716e');
 // counters
 for(let i=0;i<3;i++){let x=730+i*160;round(c,x,266,138,169,6,'#7d9d9c',C.ink,4);round(c,x+5,269,126,77,5,'#d2eee2','#557f87',3);c.fillStyle='#aacccc';c.fillRect(x+65,270,5,76);drawPerson(c,{...people[2],shirt:'#416172',style:'tomas',scale:.54,bag:'#67828b'},x+71,365,.53,0,false);round(c,x-5,339,148,19,5,'#c8d6cb',C.ink,3);round(c,x+10,360,116,76,5,'#b4c3b9',C.ink,3);txt(c,'0'+(i+1),x+69,405,27,'#55727a',850,'center')}
 // lines and crowd
 for(let i=0;i<4;i++){let x=165+i*132;ellipse(c,x,505,20,6,'#43626c5f');round(c,x-5,432,10,75,4,'#768b8b',C.ink,2);ellipse(c,x,432,12,6,'#d7ded1',C.ink,2);if(i<3)line(c,[[x+8,439],[x+124,439]],'#b94c43',5)}
 for(let i=0;i<5;i++){drawNPC(185+i*85,470-i%2*17,.73,['#748b92','#b28e5a','#879f7c'][i%3],i)}
 sign(25,249,139,92,'パスポート','PASSPORT','#ad4e40');
}
function drawNPC(x,y,s,shirt,i){drawPerson(c,{...people[i%5],shirt,bag:'#8a8b7b',style:i%2?'hugo':'tomas',flip:1},x,y,s,0,false)}
function machine(x,y,kind,variant=0){
 let main=kind==='atm'?'#648c85':kind==='drink'?'#cb5348':'#8ca49b';
 round(c,x,y,182,269,12,main,C.ink,5);round(c,x+9,y+8,164,45,6,'#e3dfc5',C.ink,2);
 txt(c,kind==='atm'?'ATM':kind==='drink'?'自動販売機':kind==='seat'?'指定席':'Suica',x+91,y+38,26,'#1c454b',900,'center');
 if(kind==='drink'){
 round(c,x+13,y+61,155,121,5,'#d1e4d7',C.ink,2);
 for(let j=0;j<3;j++){for(let i=0;i<6;i++){round(c,x+20+i*24,y+70+j*35,14,25,4,['#b7b568','#d1895d','#80a8a6','#efd49d'][(i+j)%4],C.ink,1);line(c,[[x+21+i*24,y+76+j*35],[x+32+i*24,y+76+j*35]],'#faf1c6',2)}}
 round(c,x+36,y+209,108,33,7,'#334b55',C.ink,2);txt(c,'HOT  /  COLD',x+91,y+200,12,'#fff1c8',800,'center')
 }else{round(c,x+19,y+63,144,85,6,'#233d4a',C.ink,3);round(c,x+27,y+72,128,63,4,'#b7d9c0',null);txt(c,kind==='atm'?'お引き出し':kind==='seat'?'N’EX · 東京':'きっぷ・IC',x+91,y+99,16,'#285a59',800,'center');
 for(let i=0;i<5;i++)round(c,x+35+i*23,y+112,15,12,2,['#7eaf9c','#cdbb78','#94b3aa','#a0bbb6','#d19d68'][i],null);
 round(c,x+21,y+162,62,18,3,'#2f434a',C.ink,1);round(c,x+98,y+158,62,28,3,'#dae0c7',C.ink,2);for(let j=0;j<3;j++)for(let i=0;i<4;i++)round(c,x+105+i*12,y+161+j*7,8,5,1,'#557980',null);
 round(c,x+28,y+209,127,28,5,'#2b4248',C.ink,2);line(c,[[x+48,y+222],[x+136,y+222]],'#7d9b8f',3);ellipse(c,x+155,y+199,5,5,'#c2e6a0')
 }
}
function arrivals(){
 background('arrivals');sign(800,105,424,89,'JR  鉄道 · TRAINS','東京 / TOKYO  →');sign(465,115,255,68,'到着 · ARRIVALS','Welcome to Narita','#ad5145');
 machine(110,220,'drink');machine(660,200,'atm');machine(850,212,'atm');
 // convenience stall
 round(c,354,229,200,173,9,'#e9d8ae',C.ink,4);for(let i=0;i<7;i++)c.fillStyle=i%2?'#e7d9b8':'#b95349',c.fillRect(354+i*28.5,229,29,41);
 txt(c,'おにぎり',454,295,26,'#9b4b42',850,'center');round(c,376,317,156,56,6,'#8dc0bc',C.ink,3);
 for(let i=0;i<4;i++)poly(c,[[387+i*37,359],[400+i*37,332],[415+i*37,359]],'#f3e7c7',C.ink,2)
 // escalator entrance
 poly(c,[[1160,365],[1278,363],[1278,585],[1110,585]],'#5a7479',C.ink,4);for(let y=390;y<585;y+=20)line(c,[[1160-(y-365)*.23,y],[1280,y]],'#a7c3be',3);line(c,[[1146,354],[1091,590]],'#3c4d58',7)
}
function station(){
 background('station');sign(110,115,384,100,'JR  TRAIN TICKETS','きっぷうりば');sign(524,115,360,88,'Suica · ICカード','IC card / tickets','#397a70');
 round(c,134,215,280,213,7,'#e1e3cc',C.ink,4);txt(c,'JR  路線図',274,245,20,'#2f5c64',800,'center');
 const lines=[['#c34b3c',[[155,288],[232,288],[232,345],[371,345],[393,370]]],['#47947b',[[158,367],[213,340],[274,340],[323,279],[393,279]]],['#6791bc',[[158,309],[244,309],[288,366],[354,366],[393,325]]],['#d8a74b',[[185,255],[185,390],[315,390],[315,321],[384,321]]]];
 lines.forEach(([color,pts])=>{line(c,pts,color,7);pts.forEach(([x,y])=>ellipse(c,x,y,5,5,'#fff5ce',color,2))});
 machine(558,206,'suica');machine(750,206,'suica');round(c,985,175,275,309,6,'#b1c1b6',C.ink,4);sign(1000,198,245,63,'ご案内','INFORMATION','#7b6f54');
 round(c,1021,294,134,117,6,'#354e54',C.ink,4);if(S.window){round(c,1027,300,122,105,5,'#a2bbb1',null);drawPerson(c,{...people[0],shirt:'#436d7f',bag:'#b8a17e',flip:1},1087,405,.55,0,false);round(c,1063,315,47,10,3,'#315261',C.ink,2);}else{round(c,1028,302,119,102,4,'#d0e0cb',C.ink,2);for(let y=310;y<397;y+=13)line(c,[[1032,y],[1144,y]],'#8ea69f',2)}
 round(c,1006,405,170,13,5,'#e7d7ac',C.ink,3);txt(c,'年齢確認',1090,440,17,'#455c5c',850,'center');
 round(c,1177,280,69,190,5,'#869c96',C.ink,3);round(c,1188,325,8,19,2,'#d9c78e',C.ink,1);
}
function train(x,y,doors=false,cleaning=false){
 c.save();c.translate(x,y);c.fillStyle='#2d4049';c.fillRect(-120,234,1700,38);for(let i=0;i<7;i++){ellipse(c,i*245+80,246,28,19,'#263e46',C.ink,4);ellipse(c,i*245+150,246,28,19,'#293943',C.ink,4)}
 c.beginPath();c.moveTo(-120,65);c.lineTo(1070,65);c.quadraticCurveTo(1160,65,1224,118);c.lineTo(1275,166);c.quadraticCurveTo(1305,214,1241,235);c.lineTo(-120,235);c.closePath();c.fillStyle='#f6eddc';c.fill();c.strokeStyle=C.ink;c.lineWidth=5;c.stroke();
 c.fillStyle='#253f4c';c.fillRect(-120,96,1200,75);poly(c,[[1040,95],[1110,96],[1181,132],[1216,164],[1050,164]],'#253f4c',null);poly(c,[[1160,105],[1218,139],[1260,180],[1225,185],[1181,149]],'#73959a',C.ink,3);
 c.fillStyle='#c74237';c.fillRect(-120,174,1360,18);c.fillStyle='#d5bea1';c.fillRect(-120,218,1355,8);
 for(let i=0;i<14;i++){round(c,-95+i*85,103,54,54,8,'#75a4af','#c7d9ce',2);poly(c,[[-87+i*85,109],[-68+i*85,109],[-88+i*85,135]],'#d6e0d648',null)}
 for(let i=0;i<4;i++){let xx=100+i*301;round(c,xx,94,58,135,6,doors?'#40595e':'#dadfd1',C.ink,3);if(!doors)round(c,xx+9,105,40,52,4,'#87b4b7',C.ink,2);else{round(c,xx+7,200,44,15,3,'#e2cb87',C.ink,2);line(c,[[xx+5,166],[xx+51,166]],'#7b9b9f',2)}}
 txt(c,'N’EX',1095,199,38,'#b73834',950,'center');txt(c,'NARITA EXPRESS',1040,217,13,'#273b43',900,'center');ellipse(c,1255,202,15,8,'#ffebae',C.ink,2);
 if(cleaning){for(let i=0;i<4;i++){let xx=130+i*300+(Math.sin(t*5+i)*38);drawNPC(xx,307,.65,'#d5a4ab',i);line(c,[[xx+20,240],[xx+30,300]],'#6c574e',5);line(c,[[xx+9,300],[xx+44,300]],'#e7ca83',7)}}
 c.restore()
}
function platform(reservation=false){
 background('station');sign(160,94,420,100,'成田エクスプレス · N’EX','東京 TOKYO · Platform 1','#243943');
 round(c,672,102,452,93,7,'#1e322f',C.ink,4);txt(c,S.late?'次の列車  NEXT TRAIN':'まもなく発車  BOARDING',898,140,21,'#ffd56d',850,'center');txt(c,'NARITA EXPRESS → TOKYO',898,172,23,'#9ce0b8',800,'center');
 c.fillStyle='#354e53';c.fillRect(0,364,W,108);for(let i=0;i<12;i++)round(c,i*125,418,86,8,2,'#bfa977',null);line(c,[[0,400],[W,400]],'#cad2ba',4);line(c,[[0,438],[W,438]],'#cad2ba',4);
 let off=0;if(!reservation&&!S.train)off=-1450;
 if(S.train==='arriving')off=-1450*(1-Math.min(1,(performance.now()-sceneStart)/2500));
 if(reservation&&S.late){let age=(performance.now()-S.departed)/1000;off=age<2.1?age*660:Math.min(0,-1450+Math.max(0,age-3)*610);}
 if(S.train==='depart')off=(performance.now()-S.departed)*.62;
 if(off<1550)train(off,174,S.cleaned&&!reservation||S.late,S.train==='cleaning');
 poly(c,[[0,473],[1280,473],[1280,720],[0,720]],grd(c,0,473,0,720,[[0,'#a7baba'],[1,'#d4d0b1']]),null);
 c.fillStyle='#ecc65b';c.fillRect(0,472,W,25);for(let x=12;x<W;x+=25)ellipse(c,x,484,4,3,'#9b8947');
 for(let i=-8;i<17;i++)line(c,[[640+i*100,497],[640+i*168,720]],'#8baba58c',2);
 [527,575,643].forEach(y=>line(c,[[0,y],[W,y]],'#819da08a',2));
 if(reservation){machine(704,224,'seat');round(c,608,424,276,19,6,'#3f5961',C.ink,3)}
 if(S.train==='cleaning'){for(let i=0;i<3;i++){let x=250+i*350;txt(c,'✧',x+Math.sin(t*4+i)*30,377+Math.cos(t*2+i)*13,40,'#fff1ba',900)}}
}
function tokyo(){
 printScene('tokyo');
 for(let i=0;i<3;i++){
  let age=(t*.6+i*.34)%1;
  c.save();c.globalAlpha=1-age;
  for(let k=0;k<32;k++){
   let a=k*Math.PI/16,r=120*age**.6,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
   let x=[210,630,1040][i],y=120+i%2*34+age*age*80;
   line(c,[[x+dx*.84,y+dy*.84],[x+dx,y+dy]],['#ffdb75','#ffe9d0','#fa956c'][i],3);
  }
  c.restore()
 }
}
function render(now){
 t=now/1000;let dt=Math.min(.05,(now-last)/1000||.016);last=now;
 c.clearRect(0,0,W,H);
 if(S.stage===0){landing(now);if(started&&!S.landed&&(now-sceneStart)>6500){S.landed=true;setHot();jingle();speak('Honza','„To bylo skoro jako přistání rakety. Vítejte v Naritě!“');}}
 if(S.stage===1)gate();if(S.stage===2)arrivals();if(S.stage===3)station();if(S.stage===4)platform();if(S.stage===5)platform(true);if(S.stage===6)tokyo();
 if(S.stage>0){
 if(S.stage===6){people.forEach((p,i)=>p.target=420+i*115)}
 let shown=people.map((p,i)=>({p,i})).filter(({i})=>!S.away.includes(i)&&!(S.stage===3&&S.window&&!S.age&&i===0));
 for(const {p,i} of shown){
 const dx=p.target-p.x;if(Math.abs(dx)>2)p.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*540);
 const walk=Math.abs(dx)>3?now/75:Math.sin(t*2+i)*.3;
 drawPerson(c,p,p.x,p.y,p.scale,walk,i===active);
 // names with selected bubble
 if(i===active){round(c,p.x-43,p.y+15,86,25,6,'#ffe4a0',C.ink,2);txt(c,p.name,p.x,p.y+33,15,C.ink,850,'center')}
 else{round(c,p.x-36,p.y+12,72,22,4,'#17374aeb',null);txt(c,p.name,p.x,p.y+28,14,'#fff2d6',700,'center')}
 }
 if(walking&&(Math.abs(people[active].x-people[active].target)<4||now-walking.start>800)){const a=walking.item;walking=null;a.fn()}
 }
 if(S.stage>0)petals();if(talking&&now>talking){$('#speech').classList.add('hidden');talking=0}
 const labels=[['NARITA • RWY 16R','成田国際空港'],['PASOVÁ KONTROLA','入国審査'],['PŘÍLETOVÁ HALA','到着ロビー'],['NÁKUP SUICA','JR 券売機'],['NÁSTUPIŠTĚ 1','成田エクスプレス'],[S.late?'DALŠÍ VLAK':'MÍSTENKY • POZOR!','指定席'],['TOKYO STATION','東京駅']];
 $('#loc').textContent=labels[S.stage][0];$('#jpLoc').textContent=labels[S.stage][1];
 requestAnimationFrame(render)
}
$('#launch').onclick=()=>{
 document.body.classList.remove('cover');started=true;sceneStart=performance.now();$('#overlay').classList.add('hidden');update();play(90,.6,'sawtooth');speak('Kapitán','„Dámy a pánové, přilétáme do Tokia. Prosíme, držte se batůžků!“',2800);
 setTimeout(()=>{if(started&&S.stage===0){speak('Hugo','„PROČ SE TO TAK TŘESE?!“',1700);danger()}},2800);setTimeout(()=>{if(started&&S.stage===0){play(65,.3,'sawtooth',.09);play(135,.6,'square',.04);speak('Eva','„HONZO! ŘÍKALS, ŽE UMÍŠ LÉTAT DO JAPONSKA!“',2200)}},4800);
};
$('#sound').onclick=music;
$('#restart').onclick=()=>{if(confirm('Začít celou epizodu znovu?')){clearInterval(timer);trainWait=false;reset()}};
canvas.addEventListener('pointerdown',e=>{if(!started||S.stage===0||S.stage===6)return;let r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;
 const i=people.findIndex((p,i)=>!S.away.includes(i)&&Math.abs(p.x-x)<36&&y>p.y-195*p.scale&&y<p.y);if(i>=0){choose(i);return}move(x)});
window.addEventListener('keydown',e=>{if($('#modal').classList.contains('hidden')===false){if(e.key==='Escape'&&dialogClose)closeModal();return}if(!started)return;if(e.key>='1'&&e.key<='5')choose(Number(e.key)-1);if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(people[active].target+(e.key==='ArrowLeft'?-90:90));}if(e.key==='Enter'&&hot.length&&started&&e.target.tagName!=='BUTTON'){e.preventDefault();const p=people[active];act(hot.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b));}});
reset();requestAnimationFrame(render);

// A torn pocket route map. Bits run clockwise from north.
function mapPuzzle(){
 if(!requireChar([0],'„Honzo, ten plánek vypadá jako schéma čtyř ledniček!“'))return;
 if(S.route){speak('Honza','„Cesta vede přesně po červené. Teď potřebujeme karty Suica.“');return}
 S.tiles??=[10,12,6,3,3,12,9,10,3].map(mask=>{let n=Math.floor(Math.random()*4);while(n--)mask=rotate(mask);return mask});
 function rotate(m){return (m*2)%16+(m>>3)}
 const symbols={3:'└',6:'┌',12:'┐',9:'┘',5:'│',10:'─'};
 openModal('Roztržená mapa','Honza složil mapu z devíti útržků. Klikáním otáčej dílky. Spoj levý okraj nahoře s pravým okrajem dole.','成田 Narita ↔ 東京 Tokio',[
 {label:'Nápověda',action:()=>{$('#modal .msg').textContent='Začni vodorovně, pak dolů, doprava, dolů a doprava.'}},
 {label:'Zkontrolovat',primary:true,action:b=>{if(!trace()){bad(b,'Trať končí ve slepé ulici. Tam vlak nepojede.');return}
 S.route=true;closeModal();update();setHot();jingle();speak('Honza','„Trať funguje! Kdo mi složil mapu do origami?“')}}
 ],'<div class="route"></div>');
 const grid=$('.route');
 function trace(){
  grid.querySelectorAll('button').forEach(b=>b.classList.remove('on'));
  let i=0,entry=8;
  for(let n=0;n<9;n++){
   const m=S.tiles[i];if(!(m&entry))break;
   grid.children[i].classList.add('on');
   let out=m^entry;
   if(i===8&&out===2)return true;
   if(out===2&&i%3===2||out===8&&i%3===0)break;
   i+=({1:-3,2:1,4:3,8:-1})[out];entry=({1:4,2:8,4:1,8:2})[out];
  }return false
 }
 S.tiles.forEach((m,i)=>{
  const b=document.createElement('button');b.className='tile';grid.append(b);
  function paint(){b.textContent=symbols[S.tiles[i]];b.setAttribute('aria-label','Dílek '+(i+1)+' '+b.textContent)}
  paint();b.onclick=()=>{S.tiles[i]=rotate(S.tiles[i]);paint();trace();play(380+i*32,.1)}
 });trace()
}
function memoryGame(){
 if(!requireChar([3],'„Hugo si pamatuje i znělku mikrovlnky. Ať to zkusí on!“'))return;
 const motif=S.motif??=Array.from({length:5},(_,i)=>(i+Math.floor(Math.random()*4))%4);
 const marks=['桜','山','月','波'],hz=[523,659,784,880];
 let index=0,playing=false;
 openModal('Hugova znělka','Sleduj čtyři svítící tlačítka. Pak zopakuj pět tónů ve stejném pořadí. Funguje i beze zvuku.','<div id="phrase">○○○○○</div>',
 marks.map((label,i)=>({label,action:()=>tap(i)})),
 '<div id="replay"></div>');
 const root=$('#modal .dialog'),notes=Array.from(root.querySelectorAll('.choice')),phrase=$('#phrase'),msg=root.querySelector('.msg');
 notes.forEach((b,i)=>{b.classList.add('note');b.textContent+='  '+['Sakura','Hora','Měsíc','Vlna'][i]});
 const again=document.createElement('button');again.className='choice';again.textContent='Přehrát znělku';$('#replay').append(again);again.style.marginBottom='12px';
 function flash(i){play(hz[i],.29,'triangle',.14);notes[i].classList.add('flash');setTimeout(()=>notes[i].classList.remove('flash'),320)}
 again.onclick=()=>{
  if(playing)return;playing=true;again.disabled=true;index=0;phrase.textContent='○○○○○';msg.textContent='Sleduj světla…';
  motif.forEach((v,i)=>setTimeout(()=>{if(root.isConnected&&!$('#modal').classList.contains('hidden'))flash(v)},450+i*650));
  setTimeout(()=>{playing=false;again.disabled=false;again.textContent='Přehrát znovu';msg.textContent='Teď ty, Hugo!'},3650)
 };
 function tap(i){
  if(playing)return;if(again.textContent==='Přehrát znělku'){msg.textContent='Nejdřív spusť znělku.';return}
  flash(i);
  if(i!==motif[index]){index=0;phrase.textContent='○○○○○';msg.textContent='Tohle zní jako výtah. Zkus celou melodii znovu.';return}
  index++;phrase.textContent=motif.slice(0,index).map(v=>marks[v]).join('')+'○'.repeat(5-index);msg.textContent='';
  if(index===5){S.rhythm=true;closeModal();setHot();update();jingle();speak('Hugo','„Ještě jednou a najmou mě jako staniční rozhlas!“')}
 }
}
function briefing(retry=false){
 openModal(retry?'Ještě jeden pokus':'Posledních 55 sekund',retry?'Vlak odjel. Vrať čas na začátek nákupu místenek. Ostatní úkoly zůstávají hotové.':'Suica nestačí! Přepínej mezi Evou, Emmou a Hugem. Každý potřebuje místenku do Tokia. Čas začne až po stisknutí tlačítka.',
 'Vůz 3 · Řada 7<br>A je u okna, B uprostřed, C u uličky.<br>Emma fotí krajinu, Eva potřebuje do uličky. Hugo sedí mezi nimi.',
 [{label:retry?'Vrátit čas':'Spustit odpočet',primary:true,action:()=>{closeModal();choose(1);beginTimer()}}],'',false);
}
function seatConfirm(late){
 const seats=late?['9A','9B']:['7A','7B','7C'];
 const want=['9A','7C','9B','7B','7A'][active];
 openModal('座席 · Výběr místa',late?'Honza chce z okna sledovat koleje. Tomáš sedí vedle něj u uličky.':'Emma fotí z okna. Hugo sedí mezi Emmou a Evou. Eva musí mít přístup do uličky.',
 people[active].name+' · '+(late?'Okno ｜ 9A　9B ｜ Ulička':'Okno ｜ 7A　7B　7C ｜ Ulička'),
 seats.map(label=>({label,action:b=>{if(label===want)confirmTicket(late);else bad(b,'Tady by někdo musel sedět na batohu. Zkus jiné místo.')}})))
}
