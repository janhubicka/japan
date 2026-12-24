'use strict';
// Episode two: a compressed, explicitly fictional dispatch puzzle over real
// Tokyo station connections; then transfers and an actual walking route.
const TRANSFERS=[
 {title:'Nippori · 日暮里',line:'JR Yamanote',color:'#83ba46',goal:'池袋方面 · Ikebukuro',time:18,steps:[
 [['JR Yamanote · JY','#83ba46'],['京成 · Keisei','#3874ae'],['出口 · Exit','#d8b15e']],
 [['池袋方面 · Ikebukuro','#83ba46'],['上野方面 · Ueno','#83ba46'],['常磐線 · Jōban','#4ca58d']],
 [['JY · 乗り場 / Platform','#83ba46'],['WC · トイレ','#b38b9e'],['京成上野 · Keisei-Ueno','#3874ae']]
 ]},
 {title:'Sugamo · 巣鴨',line:'Toei Mita',color:'#467cdd',goal:'西高島平方面 · Nishi-Takashimadaira',time:20,steps:[
 [['都営三田線 · Mita I','#467cdd'],['JR Yamanote · JY','#83ba46'],['出口 · Exit','#d8b15e']],
 [['西高島平 · Nishi-Takashimadaira','#467cdd'],['目黒 · Meguro','#467cdd'],['池袋 · Ikebukuro','#83ba46']],
 [['I · 乗り場 / Platform','#467cdd'],['JR · 改札 / Gate','#83ba46'],['商店街 · Shops','#c99d54']]
 ]}
];
function startJourney(mode='rail',level=0){
 document.body.classList.add('journey');$('#journeyControls').classList.remove('hidden');
 S.journey={mode:'rail',level,rail:null,transfer:null,night:null,score:0,controlKey:'',lastControls:0,arrivals:[],trafficFaults:0};
 S.away=[];active=0;update();setHot();
 if(mode==='night')beginNight();
 else if(mode==='transfer')beginTransfer(level);
 else beginRail(level)
}
function journeyTask(){
 const j=S.journey;if(!j)return ['Cesta do Tokia','Skyliner, Yamanote a Mita.'];
 if(j.mode==='rail'){const cfg=RAIL_LEVELS[j.level];return [cfg.title+' → '+TOKYO_NODES[cfg.route.at(-1)][0],'Přestav výhybky a zadrž vlak před obsazeným úsekem. V cíli nastav STOP.']}
 if(j.mode==='transfer'){const d=TRANSFERS[j.level];return ['Přestup · '+d.title,'Sleduj barvu '+d.line+' a správný směr. Všechny dostaň na další nástupiště.']}
 return ['Noční Tokio · Nishi-Sugamo','Honza nebo Eva vedou. Najděte mapu čtvrti, adresu, pivo, jídlo a pití.']
}
function journeyInventory(){
 const j=S.journey;if(!j)return ['🚆 0/3'];
 if(j.mode==='rail')return ['🚆 '+(j.level+1)+'/3','👥 '+j.rail?.trains?.filter(v=>v.player&&v.done).length+'/'+RAIL_LEVELS[j.level].passengers,'⚑ '+j.trafficFaults+' zádržek'];
 if(j.mode==='transfer')return ['🚆 '+(j.level+1)+'/3','🚶 '+(j.transfer?.step||0)+'/3'];
 const n=j.night;return n?['📍 '+Math.round(n.walked)+' m','🗺 '+(n.hasMap?'✓':'–'),'🍺 '+(n.received.beer?'✓':'–'),'🍙 '+(n.received.food?'✓':'–'),'🧃 '+(n.received.drink?'✓':'–')]:['🚶 Nishi-Sugamo']
}
function beginRail(level){
 const j=S.journey;j.mode='rail';j.level=level;j.faultShown=false;j.railEnding=false;j.rail=newRail(level);j.controlKey='';j.lastControls=0;
 $('#speech').classList.add('hidden');$('#heat').classList.add('hidden');update();journeyControls(true);
 const cfg=RAIL_LEVELS[level],destination=TOKYO_NODES[cfg.route.at(-1)][0];
 openModal(level===0?'Epizoda 2 · Dva Skylinery':cfg.title,
 level===0?'Eva, Ema a Hugo odjeli prvním vlakem. Honza a Tomáš jedou za nimi. Ovládáš oba vlaky! Dostaň je do Nippori bez vjezdu na obsazenou kolej.':'Teď už cestuje celá výprava pohromadě. Dostaň ji do '+destination+'.',
 '<small>VÝHYBKY · NÁVĚSTIDLA</small>Modré, zelené a světle modré koleje odpovídají skutečným linkám. V herním modelu má každý úsek jen jednu společnou kolej. Nastav výhybky, sleduj červený signál a použij ZADRŽET včas. Na konci přepni na STOP.',
 [{label:'Převzít řízení',primary:true,action:()=>{closeModal();j.rail.run=true;journeyControls(true)}}],'',false)
}
function railSetSwitch(node){
 const r=S.journey.rail,cfg=RAIL_LEVELS[r.level];if(r.fault||r.complete)return;
 r.switches[node]=(r.switches[node]+1)%cfg.switches[node].length;play(440,.1,'triangle');journeyControls(true)
}
function railHold(id){
 const r=S.journey.rail,tr=r.trains.find(v=>v.id===id);if(!tr||tr.done||r.fault||r.complete)return;
 tr.hold=!tr.hold;play(tr.hold?300:620,.12,'triangle');journeyControls(true)
}
function railFault(f){
 const j=S.journey;if(j.faultShown)return;j.faultShown=true;j.trafficFaults++;danger();
 const title=f.kind==='signal'?'ČERVENÁ! Nouzové brzdění':f.kind==='timeout'?'Vlak má zpoždění!':'VÝHYBKA! Špatný směr';
 const sub=f.kind==='signal'?f.train+' měl vjet na obsazenou kolej. Bezpečnostní brzda oba vlaky zastavila.':f.kind==='timeout'?'Dispečer vzdal čekání a volá další spoj.':'Výprava dojela do stanice '+TOKYO_NODES[f.at][0]+' místo plánované zastávky.';
 openModal(title,sub,'Tomáš: „Mám už zase pilotovat? Já bych si radši sedl.“',[{label:'Zopakovat tento úsek',primary:true,action:()=>{j.faultShown=false;closeModal();beginRail(j.level)}}],'',false)
}
function railFinished(){
 const j=S.journey;if(j.railEnding)return;j.railEnding=true;j.arrivals.push(j.level);j.score+=1;jingle();update();
 const level=j.level;
 openModal('Vlak dorazil!','Všechny vlaky bezpečně zastavily ve stanici '+TOKYO_NODES[RAIL_LEVELS[level].route.at(-1)][0]+'.',
 level===0?'Eva: „Kde jste byli? My už umíme japonskou rozhlasovou znělku!“':level===1?'Hugo: „A kde je modrá šipka?“':'Tomáš: „Konečně žádné výhybky!“',
 [{label:level<2?'Přestoupit':'Vystoupit do nočního Tokia',primary:true,action:()=>{closeModal();j.railEnding=false;level<2?beginTransfer(level):beginNight()}}],'',false)
}
function beginTransfer(level){
 const j=S.journey;j.mode='transfer';j.level=level;j.controlKey='';j.transfer={step:0,time:TRANSFERS[level].time,run:false,move:0,wrong:0,order:[],ready:true};shuffleSigns();update();journeyControls(true);
 const d=TRANSFERS[level];
 openModal('Běžíme na přestup!',d.line+' — '+d.goal,'Sleduj správné šipky a rychle zvol nástupiště. Špatná odbočka stojí čas. Všichni musí doběhnout společně.',[{label:'Běžet',primary:true,action:()=>{closeModal();j.transfer.run=true;journeyControls(true)}}],'',false)
}
function shuffleSigns(){
 const tr=S.journey.transfer;
 // A new order at every sign; correct index cannot be inferred from position.
 const order=[0,1,2];for(let i=2;i>0;i--){const k=Math.floor(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]]}tr.order=order
}
function transferChoice(slot){
 const j=S.journey,tr=j.transfer;if(!tr.run||tr.move>0||tr.step>=3||tr.time<=0)return;
 const correct=tr.order[slot]===0;
 if(correct){tr.step++;tr.move=.72;play(740,.18);if(tr.step<3)shuffleSigns();update()}
 else{tr.time=Math.max(0,tr.time-3.1);tr.wrong++;tr.move=.48;tr.bonk=true;danger();speak('Hugo',['„To byla toaleta, ale moc hezká!“','„Máme nový rekord v běhu špatným směrem!“','„Tudy jedině na ramen!“'][tr.wrong%3],2000)}
 journeyControls(true)
}
function updateTransfer(dt){
 const j=S.journey,tr=j.transfer;if(!tr.run||$('#scenes').open||!$('#modal').classList.contains('hidden'))return;
 tr.time=Math.max(0,tr.time-dt);tr.move=Math.max(0,tr.move-dt);
 if(tr.move===0&&tr.bonk)tr.bonk=false;
 if(tr.step===3&&tr.move===0){tr.run=false;jingle();beginRail(j.level+1);return}
 if(tr.time<=0){
  tr.run=false;danger();openModal('Dveře se zavřely!','Výprava doběhla na nástupiště, ale její vlak právě odjíždí.','Japonské vlaky jsou přesné. Naštěstí jede další.',[{label:'Zkusit přestup znovu',primary:true,action:()=>{closeModal();beginTransfer(j.level)}}],'',false)
 }
}
function beginNight(){beginIsoNight()}
function journeyKey(e){
 const j=S.journey;if(!j)return;
 if(j.mode==='transfer'&&['1','2','3'].includes(e.key)){e.preventDefault();transferChoice(+e.key-1);return}
 if(j.mode==='night')isoNightKey(e);
}
function journeyControls(force=false){
 const j=S.journey,root=$('#journeyControls');if(!j||S.stage!==6){root.classList.add('hidden');return}
 root.classList.remove('hidden');
 const key=j.mode+'-'+j.level;
 // Rebuild only on transitions. Preserve focus while live status changes.
 if(j.controlKey!==key){
  root.replaceChildren();j.controlKey=key;
  const left=document.createElement('div'),right=document.createElement('div');left.className='journey-group';right.className='journey-group';root.append(left,right);
  if(j.mode==='rail'){
   left.innerHTML='<div class="journey-title">VÝHYBKY</div>';right.innerHTML='<div class="journey-title">NÁVĚSTIDLA / JÍZDA</div>';
   const cfg=RAIL_LEVELS[j.level];
   Object.keys(cfg.switches).forEach(node=>{const b=document.createElement('button');b.className='switch-control';b.id='sw-'+node;b.onclick=()=>railSetSwitch(node);left.append(b)});
   j.rail.trains.filter(x=>x.player).forEach(tr=>{const b=document.createElement('button');b.className='signal-control';b.id='signal-'+tr.id;b.onclick=()=>railHold(tr.id);right.append(b)})
  }else if(j.mode==='transfer'){
   left.classList.add('wide');left.innerHTML='<div class="journey-title">KUDY BĚŽÍME?</div>';right.remove();
   for(let i=0;i<3;i++){const b=document.createElement('button');b.id='dir-'+i;b.onclick=()=>transferChoice(i);left.append(b)}
  }else{
   buildIsoControls(left,right);
  }
 }
 if(!force&&performance.now()-j.lastControls<140)return;j.lastControls=performance.now();
 if(j.mode==='rail'){
  const r=j.rail;if(!r)return;const cfg=RAIL_LEVELS[r.level];
  for(const [node,choices] of Object.entries(cfg.switches)){
   const b=$('#sw-'+node),choice=choices[r.switches[node]];
   b.textContent=TOKYO_NODES[node][0]+' → '+(choice==='STOP'?'STOP':TOKYO_NODES[choice][0]);
   b.classList.toggle('route-correct',choice==='STOP');b.disabled=!!r.fault||r.complete
  }
  for(const tr of r.trains.filter(x=>x.player)){
   const b=$('#signal-'+tr.id),status=railSignal(r,tr);
   b.textContent=tr.name+' · '+(tr.done?'✓ CÍL':tr.hold?(status==='red'?'ČERVENÁ · ČEKÁ':'ROZJET'):tr.next?'ZADRŽET na další stanici':(status==='red'?'ČERVENÁ! ZADRŽET ':'ZADRŽET ')+'('+Math.ceil(tr.dwell)+' s)');
   b.dataset.status=status;b.disabled=tr.done||!!r.fault||r.complete||!r.run;b.setAttribute('aria-pressed',String(tr.hold));
   b.title=tr.done?'Ve stanici':status==='red'?'Obsazený úsek! Zadržte vlak.':tr.hold?'Vlak stojí nebo zastaví v další stanici.':'Vlak pokračuje'
  }
 }else if(j.mode==='transfer'){
  const tr=j.transfer,defs=TRANSFERS[j.level],signs=defs.steps[Math.min(2,tr.step)];
  tr.order.forEach((v,i)=>{const b=$('#dir-'+i),item=signs[v];b.textContent=['←','↑','→'][i]+' '+item[0];b.style.setProperty('--route-color',item[1]);b.disabled=!tr.run||!!tr.move||tr.step>=3})
 }else{
  refreshIsoControls(j.night);
 }
}
function drawJourney(now,dt){
 const j=S.journey;if(!j)return;
 if(j.mode==='rail'){
  const r=j.rail;
  if(r.run&&!$('#scenes').open&&$('#modal').classList.contains('hidden')){railTick(r,Math.min(dt,.1));if(!r.fault&&!r.complete&&r.time>RAIL_LEVELS[r.level].budget)r.fault={kind:'timeout',at:RAIL_LEVELS[r.level].route[0]};}
  drawRailMap(r);if(r.fault)railFault(r.fault);else if(r.complete)railFinished()
 }else if(j.mode==='transfer'){updateTransfer(dt);if(S.journey.mode==='transfer')drawTransfer(j.transfer,TRANSFERS[j.level]);else drawRailMap(j.rail)}
 else{tickIsoNight(j.night,dt);if(S.stage===6)drawIsoNight(j.night)}
 if(S.stage===6){journeyControls();const inv=journeyInventory().map(x=>'<span class="item">'+x+'</span>').join('');if($('#inventory').innerHTML!==inv)$('#inventory').innerHTML=inv;$('#loc').textContent=j.mode==='rail'?RAIL_LEVELS[j.level].title:j.mode==='transfer'?TRANSFERS[j.level].title:'NISHI-SUGAMO';$('#jpLoc').textContent=j.mode==='night'?'西巣鴨':'東京';canvas.setAttribute('aria-label',j.mode==='rail'?'Schéma tokijské železnice s pohybujícími se vlaky':j.mode==='transfer'?'Barevné šipky na přestupu':'Noční ulice a mapa pěší trasy')}
}
function railPath(c,ids,col,width=8,alpha=1){
 c.save();c.globalAlpha=alpha;line(c,ids.map(id=>TOKYO_NODES[id].slice(2,4)),col,width);c.restore()
}
function drawRailMap(r){
 if(!r)return;
 const cfg=RAIL_LEVELS[r.level],route=cfg.route;
 c.fillStyle=grd(c,0,0,W,H,[[0,'#122f40'],[1,'#0c222f']]);c.fillRect(0,0,W,H);
 // Sumida River and inset geographic silhouettes provide orientation.
 c.save();c.globalAlpha=.12;for(let i=0;i<8;i++){let x=i*176;line(c,[[x,65],[x,665]],'#78a6af',1)}for(let i=0;i<7;i++)line(c,[[30,80+i*90],[1250,80+i*90]],'#7cb7b7',1);c.restore();
 c.save();c.globalAlpha=.25;line(c,[[825,70],[810,170],[833,222],[851,264],[800,380],[875,480],[930,550],[1020,640],[1250,670]],'#64a8c6',22);c.restore();
 txt(c,'東京  ·  TOKIJSKÁ ŽELEZNIČNÍ SÍŤ',36,49,26,'#ffdea4',900);txt(c,cfg.title,1240,50,24,cfg.color,900,'right');
 txt(c,'N',42,106,17,'#9cc5bd',800,'center');poly(c,[[42,112],[34,132],[42,127],[50,132]],'#9cc5bd',null);
 // Whole Yamanote loop plus actual local Mita and Keisei connections.
 for(const l of TOKYO_LINES)for(const path of l.routes)railPath(c,path,l.color,7,l.name===TOKYO_LINES[r.level].name?.88:.29);
 railPath(c,route,'#0b1c28',18,.94);railPath(c,route,cfg.color,9,1);
 for(const id of Object.keys(TOKYO_NODES)){
  const [name,jp,x,y,dx,dy]=TOKYO_NODES[id],isRoute=route.includes(id),major=['ike','shinjuku','shibuya','shinagawa','tokyo','ueno','nip','sugamo','nishi','nrt1','nrt2','kueno','itabashi','koma','tabata'].includes(id);
  const isEnd=route.at(-1)===id;
  ellipse(c,x,y,isEnd?14:isRoute?9:4.7,isEnd?14:isRoute?9:4.7,isRoute?'#fff5cd':'#7da9ab',isRoute?cfg.color:'#163749',isRoute?3:1.6);
  if(isEnd)ellipse(c,x,y,19,19,null,'#ffc460',2.3);
  if(isRoute||major||Object.values(cfg.switches).flat().includes(id)){
   const sz=isRoute?19:14;const align=dx>40?'left':dx<-36?'right':'center';let col=isRoute?'#fff1c8':'#a2bebd';
   if(isRoute&&Math.hypot(dx,dy)>34)line(c,[[x,y],[x+dx*.7,y+dy*.73]],'#b1ccbb88',1.8);
   c.save();c.strokeStyle='#102d3e';c.lineWidth=5;c.font='850 '+sz+'px system-ui';c.textAlign=align;c.strokeText(name,x+dx,y+dy);txt(c,name,x+dx,y+dy,sz,col,850,align);c.restore();
  }
 }
 for(const [id,choices] of Object.entries(cfg.switches)){
  const [,,x,y]=TOKYO_NODES[id],next=choices[r.switches[id]],ok=next===cfg.route[cfg.route.indexOf(id)+1]||next==='STOP';
  if(next!=='STOP'){const [,,nx,ny]=TOKYO_NODES[next],angle=Math.atan2(ny-y,nx-x);c.save();c.translate(x,y);c.rotate(angle);poly(c,[[8,-8],[27,0],[8,8]],'#ffde87','#102536',2);c.restore()}
  else{round(c,x-13,y-13,26,26,5,'#b84943','#ffe1b3',3);txt(c,'■',x,y+6,19,'#fff0d6',900,'center')}
 }
 for(const tr of r.trains){
  if(!tr.player&&(tr.done||tr.index===0&&!tr.next&&tr.dwell>3))continue;
  const [,,ax,ay]=TOKYO_NODES[tr.at],end=tr.next?TOKYO_NODES[tr.next]:null;
  const bx=end?end[2]:ax,by=end?end[3]:ay,v=tr.next?Math.min(1,tr.progress):0,ang=end?Math.atan2(by-ay,bx-ax):0;
  let xx=ax+(bx-ax)*v,yy=ay+(by-ay)*v;
  if(!tr.next){xx+=tr.player?tr.id==='P1'?-16:16:0;yy+=tr.player?12:-12}
  const signal=railSignal(r,tr),col=tr.player?'#f7d074':'#8ca7b1';
  c.save();c.translate(xx,yy);c.rotate(ang);round(c,-23,-10,46,20,6,col,tr.player?'#71492e':'#334f61',2.3);round(c,-15,-6,9,12,2,'#33526b',null);round(c,-2,-6,9,12,2,'#33526b',null);round(c,12,-6,6,12,2,'#e5e9d8',null);c.restore();
  if(tr.player){
   const label=tr.done?'✓':tr.id==='P0'?'1':'2';
   ellipse(c,xx,yy-19,12,12,signal==='red'?'#d64540':'#f3d37a','#172f3d',2);txt(c,label,xx,yy-14,15,signal==='red'?'#fff':'#173344',900,'center')
  }
 }
 const left=36,by=680;line(c,[[left,by],[left+30,by]],'#5aaade',7);txt(c,'Keisei',left+40,by+6,18,'#d7e5df',750);
 line(c,[[176,by],[206,by]],'#8dc44b',7);txt(c,'Yamanote',216,by+6,18,'#d7e5df',750);
 line(c,[[355,by],[385,by]],'#5d9ef2',7);txt(c,'Mita',395,by+6,18,'#d7e5df',750);
 txt(c,'Žluté vlaky = výprava · šedé = provoz',620,by+6,18,'#ffe0a6',850);
 const seconds=Math.max(0,Math.ceil(RAIL_LEVELS[r.level].budget-r.time));txt(c,seconds+' s',1240,by+6,22,seconds<10?'#ff927a':'#d6e8df',900,'right');
 // A live compact signal panel in free map space to the right of the loop.
 let row=0;
 for(const tr of r.trains.filter(v=>v.player)){
  const xx=1013,yy=454+row++*89,st=railSignal(r,tr);
  round(c,xx,yy,235,77,8,'#14394b','#618a92',2);
  ellipse(c,xx+20,yy+22,8,8,st==='red'?'#ef5d49':st==='holding'?'#e7b54e':'#83d79b','#0e252d',2);
  txt(c,tr.name,xx+35,yy+27,15,'#f9e3b2',850);
  const status=tr.done?'V cíli':tr.next?'→ '+TOKYO_NODES[tr.next][0]:st==='red'?'ČERVENÁ! ZADRŽET':tr.hold?'Čeká · rozjeď':('Odjezd za '+Math.ceil(tr.dwell)+' s');
  txt(c,status,xx+14,yy+57,17,st==='red'?'#ff967d':'#d6e5d9',850)
 }
}
function drawTransfer(tr,d){
 printScene('hall');
 c.fillStyle='#10344587';c.fillRect(0,0,W,H);
 // Glass overhead sign with three colored directional arrows.
 round(c,65,58,1150,93,12,'#14364a','#f6d69d',4);
 txt(c,d.title,90,98,33,'#f9e4b7',900);
 txt(c,d.line+' → '+d.goal,90,132,23,d.color,850);
 txt(c,Math.ceil(tr.time)+' s',1190,117,43,tr.time<6?'#ff907a':'#fbdc93',950,'right');
 const signs=d.steps[Math.min(2,tr.step)];
 tr.order.forEach((k,i)=>{
  const [name,col]=signs[k],x=82+i*384,y=197;
  round(c,x,y,349,134,10,'#18394aee',col,5);
  txt(c,['←','↑','→'][i],x+174,y+63,48,col,950,'center');
  const size=name.length>31?17:21;txt(c,name,x+174,y+105,size,'#fff0d1',800,'center')
 });
 const running=tr.move>0,phase=running?1-tr.move/(tr.bonk?.48:.72):0;
 for(let i=0;i<5;i++){
  const p=people[i],x=255+i*151+(running?(tr.bonk?-1:1)*Math.sin(phase*Math.PI)*67:0),y=590+Math.sin(i*1.3)*8;
  p.flip=tr.bonk?-1:1;drawPerson(c,p,x,y,p.scale*.88,running?t*16:0,false)
 }
 round(c,425,634,430,54,10,'#133447eb','#e9d6a5',2);
 txt(c,'Přestup '+tr.step+'/3   '+['○○○','●○○','●●○','●●●'][tr.step],640,670,24,'#ffe0a3',900,'center');
}
