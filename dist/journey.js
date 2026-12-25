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
 if(j.mode==='rail'){const cfg=RAIL_LEVELS[j.level];return [cfg.title+' → '+TOKYO_NODES[cfg.route.at(-1)][0],'Klikej na výhybky přímo v mapě. Žluté vlaky dovez do cíle; ostatní nech jezdit včas.']}
 if(j.mode==='transfer'){const d=TRANSFERS[j.level];return ['Přestup · '+d.title,'Sleduj barvu '+d.line+' a správný směr. Všechny dostaň na další nástupiště.']}
 return ['Noční Tokio · Nishi-Sugamo','Honza nebo Eva vedou. Najděte mapu čtvrti, adresu, pivo, jídlo a pití.']
}
function journeyInventory(){
 const j=S.journey;if(!j)return ['🚆 0/3'];
 if(j.mode==='rail')return ['🚆 '+(j.level+1)+'/3','👥 '+j.rail?.trains?.filter(v=>v.player&&v.done).length+'/'+RAIL_LEVELS[j.level].passengers,'⏱ Přesnost '+(j.rail?.reliability??100)+' %','⚑ '+(j.rail?.history?.length??0)+' incidentů'];
 if(j.mode==='transfer')return ['🚆 '+(j.level+1)+'/3','🚶 '+(j.transfer?.step||0)+'/3'];
 const n=j.night;return n?['📍 '+Math.round(n.walked)+' m','🗺 '+(n.hasMap?'✓':'–'),'🍺 '+(n.received.beer?'✓':'–'),'🍙 '+(n.received.food?'✓':'–'),'🧃 '+(n.received.drink?'✓':'–')]:['🚶 Nishi-Sugamo']
}
function beginRail(level){
 const j=S.journey;j.mode='rail';j.level=level;j.faultShown=false;j.railEnding=false;j.rail=newRail(level);j.apology=null;j.controlKey='';j.lastControls=0;
 $('#speech').classList.add('hidden');$('#heat').classList.add('hidden');update();journeyControls(true);
 const cfg=RAIL_LEVELS[level],destination=TOKYO_NODES[cfg.route.at(-1)][0];
 openModal(level===0?'Epizoda 2 · Dva Skylinery':cfg.title,
 level===0?'Eva, Ema a Hugo odjeli prvním vlakem. Honza a Tomáš jedou za nimi. Ovládáš oba vlaky! Dostaň je do Nippori bez vjezdu na obsazenou kolej.':'Teď už cestuje celá výprava pohromadě. Dostaň ji do '+destination+'.',
 '<small>DISPEČINK · KLIKEJ PŘÍMO NA MAPU</small>Zlatá kolečka jsou výhybky. Šipka ukazuje další směr; ■ znamená STOP. Barevné vlaky jezdí samy, ale i je můžeš poslat špatně. Sleduj jejich zamýšlený směr i červené návěstidlo. Na čas zadrž žluté vlaky, v cíli nastav STOP. Zelené výhybky AUTO řídí staniční automatika.',
 [{label:'Převzít řízení',primary:true,action:()=>{closeModal();j.rail.run=true;journeyControls(true)}}],'',false)
}
function railSetSwitch(node){
 const r=S.journey.rail,cfg=RAIL_LEVELS[r.level];if(r.fault||r.complete)return;
 if(!r.run)return;
 r.switches[node]=(r.switches[node]+1)%cfg.switches[node].length;r.lastSwitch=node;play(440,.1,'triangle');journeyControls(true)
}
function railHold(id){
 const r=S.journey.rail,tr=r.trains.find(v=>v.id===id);if(!tr||tr.done||r.fault||r.complete)return;
 tr.hold=!tr.hold;play(tr.hold?300:620,.12,'triangle');journeyControls(true)
}
function railFault(f){
 const j=S.journey;if(j.faultShown)return;j.faultShown=true;j.trafficFaults++;danger();
 const title=f.kind==='crash'?'BUM! Železniční polibek':f.kind==='timeout'?'Vlak má zpoždění!':'VÝHYBKA! Špatný směr';
 const sub=f.kind==='crash'?f.train+' a '+f.other+' se potkaly na stejné koleji. Bezpečnostní brzda! Přednosta právě omdlel.':f.kind==='timeout'?'Dispečer vzdal čekání a volá další spoj.':'Výprava dojela do stanice '+TOKYO_NODES[f.at][0]+' místo plánované zastávky.';
 openModal(title,sub,'Tomáš: „Mám už zase pilotovat? Já bych si radši sedl.“',[{label:'Zopakovat tento úsek',primary:true,action:()=>{j.faultShown=false;closeModal();beginRail(j.level)}}],'',false)
}
function railFinished(){
 const j=S.journey;if(j.railEnding)return;j.railEnding=true;j.arrivals.push(j.level);j.score+=1;jingle();update();
 const level=j.level;
 const r=j.rail;
 openModal(r.reliability>=95?'Japonská přesnost!':'Vlak dorazil!', 'Výprava bezpečně zastavila ve stanici '+TOKYO_NODES[RAIL_LEVELS[level].route.at(-1)][0]+'.',
 '<small>PŘESNOST SÍTĚ</small><strong>'+r.reliability+' %</strong> · '+r.delays+' zpoždění · '+r.diversions+' zbloudilých vlaků · '+r.history.length+' omluv.<br>'+ (r.reliability>=95?'Přednosta vám uděluje zlaté hodinky!':level===0?'Eva: „Kde jste byli? My už umíme japonskou rozhlasovou znělku!“':level===1?'Hugo: „A kde je modrá šipka?“':'Tomáš: „Konečně žádné výhybky!“'),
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
 const j=S.journey,tr=j.transfer;if(!tr.run||($('#scenes').open||document.querySelector('#padGuide')?.open)||!$('#modal').classList.contains('hidden'))return;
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
 const j=S.journey,root=$('#journeyControls');if(!j||S.stage!==6){root.classList.add('hidden');$('#railSwitches').classList.add('hidden');return}
 root.classList.remove('hidden');$('#railSwitches').classList.toggle('hidden',j.mode!=='rail');
 const key=j.mode+'-'+j.level;
 // Rebuild only on transitions. Preserve focus while live status changes.
 if(j.controlKey!==key){
  root.replaceChildren();j.controlKey=key;
  const left=document.createElement('div'),right=document.createElement('div');left.className='journey-group';right.className='journey-group';root.append(left,right);
  if(j.mode==='rail'){
   left.innerHTML='<div class="journey-title">DISPEČINK · VÝHYBKY V MAPĚ</div><div class="rail-status" id="rail-status" role="status"></div><div class="rail-instructions">Klikni na kolečko na mapě; sleduj šipku a cílovou stanici. Zelené AUTO řídí síť automaticky.</div>';right.innerHTML='<div class="journey-title">ŽLUTÉ VLAKY / JÍZDA</div>';
   const cfg=RAIL_LEVELS[j.level];
   const layer=$('#railSwitches');layer.replaceChildren();Object.keys(cfg.switches).forEach(node=>{const b=document.createElement('button');b.className='rail-switch';b.id='sw-'+node;b.type='button';b.innerHTML='<span class="switch-glyph" aria-hidden="true"></span>';const [,,x,y]=TOKYO_NODES[node];b.style.left=(x/1280*100)+'%';b.style.top=(y/720*100)+'%';b.dataset.city=String(cfg.switches[node].includes('AUTO'));b.onclick=()=>railSetSwitch(node);layer.append(b)});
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
   const label=choice==='STOP'?'STOP':choice==='AUTO'?'AUTO':TOKYO_NODES[choice][0];
   b.dataset.choice=choice;b.dataset.caption=TOKYO_NODES[node][0]+' · '+label;b.title=b.dataset.caption+' – klikni pro přestavení';b.setAttribute('aria-label','Výhybka '+b.title);
   b.firstChild.textContent=choice==='STOP'?'■':choice==='AUTO'?'A':'➜';
   const [, ,x,y]=TOKYO_NODES[node],target=TOKYO_NODES[choice];b.style.setProperty('--switch-angle',target?Math.atan2(target[3]-y,target[2]-x)*180/Math.PI+'deg':'0deg');
   b.disabled=!!r.fault||r.complete||!r.run
  }
  const status=$('#rail-status'),sw=r.lastSwitch,choice=sw&&cfg.switches[sw][r.switches[sw]];status.textContent=sw?TOKYO_NODES[sw][0]+' → '+(TOKYO_NODES[choice]?.[0]||choice):'Přesnost '+r.reliability+' % · '+r.trains.filter(x=>!x.done&&!x.player&&x.next).length+' vlaků v pohybu';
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
  if(r.run&&!($('#scenes').open||document.querySelector('#padGuide')?.open)&&$('#modal').classList.contains('hidden')){
   // Staff cutaways stop the game clock, so an apology never causes another delay.
   if(j.apology){j.apology.elapsed+=Math.min(dt,.1);if(j.apology.elapsed>=2.9)j.apology=null}
   if(!j.apology&&r.events.length){j.apology={event:r.events.shift(),elapsed:0};danger()}
   if(!j.apology&&!r.events.length&&!r.fault&&!r.complete){railTick(r,Math.min(dt,.1));if(r.events.length){j.apology={event:r.events.shift(),elapsed:0};danger()}}
  }
  drawRailMap(r);if(j.apology)drawRailApology(j.apology,r);else if(!r.events.length){if(r.fault)railFault(r.fault);else if(r.complete)railFinished()}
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
 c.fillStyle=grd(c,0,0,W,H,[[0,'#173c4a'],[1,'#0c2533']]);c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.12;for(let i=0;i<8;i++){let x=i*176;line(c,[[x,65],[x,630]],'#78a6af',1)}for(let i=0;i<7;i++)line(c,[[30,80+i*90],[1250,80+i*90]],'#7cb7b7',1);c.restore();
 c.save();c.globalAlpha=.19;line(c,[[846,70],[810,170],[833,222],[851,264],[850,380],[875,480],[930,550],[1020,640],[1250,670]],'#64a8c6',22);c.restore();
 txt(c,'東京  ·  TOKIJSKÝ DISPEČINK',28,40,26,'#ffdea4',900);txt(c,cfg.title+' → '+TOKYO_NODES[route.at(-1)][0],1250,40,23,cfg.color,900,'right');
 txt(c,'N',42,106,17,'#9cc5bd',800,'center');poly(c,[[42,112],[34,132],[42,127],[50,132]],'#9cc5bd',null);
 // Use thin, independently colored corridors behind the thick highlighted trip.
 for(const l of TOKYO_LINES)for(const path of l.routes){railPath(c,path,'#081e2b',8,.76);railPath(c,path,l.color,4.5,.87)}
 railPath(c,route,'#081c29',15,1);railPath(c,route,'#ffe0a2',10,.9);railPath(c,route,cfg.color,6.8,1);
 const choicesUsed=Object.values(cfg.switches).flat();
 const major=['ike','shinjuku','shibuya','shinagawa','tokyo','ueno','nip','sugamo','nishi','nrt1','nrt2','kueno','itabashi','koma','tabata','asakusa','oshiage','otemachi','iidabashi','nakano','kitasenju','ginza','ryogoku','toyosu','aki','roppongi','akabane','nerima','kinshi','yotsuya'];
 for(const id of Object.keys(TOKYO_NODES)){
  if(id==='korakuen')continue; // shared Kasuga/Korakuen interchange position
  const [name,jp,x,y,dx,dy]=TOKYO_NODES[id],isRoute=route.includes(id),isEnd=route.at(-1)===id,sw=cfg.switches[id];
  ellipse(c,x,y,isEnd?14:isRoute?8:4.2,isEnd?14:isRoute?8:4.2,isRoute?'#fff5cd':'#b0c9c4',isRoute?cfg.color:'#163749',isRoute?2.8:1.6);
  if(isEnd)ellipse(c,x,y,20,20,null,'#ffc460',2.5);
  if(isRoute||major.includes(id)||choicesUsed.includes(id)||sw){
   const sz=isRoute?17:13.5;const align=dx>40?'left':dx<-36?'right':'center';let col=isRoute?'#fff3c9':'#c6dad4';
   const labelY=y+(sw&&Math.abs(dy)<20?-23:dy);
   if(isRoute&&Math.hypot(dx,dy)>34)line(c,[[x,y],[x+dx*.7,y+(labelY-y)*.73]],'#b1ccbb88',1.8);
   c.save();c.strokeStyle='#102d3e';c.lineWidth=4;c.font='850 '+sz+'px system-ui';c.textAlign=align;c.strokeText(name,x+dx,labelY);txt(c,name,x+dx,labelY,sz,col,850,align);c.restore();
  }
 }
 for(const [id,choices] of Object.entries(cfg.switches)){
  const [,,x,y]=TOKYO_NODES[id],next=choices[r.switches[id]];
  if(next!=='STOP'&&next!=='AUTO'){const [,,nx,ny]=TOKYO_NODES[next],angle=Math.atan2(ny-y,nx-x);c.save();c.translate(x,y);c.rotate(angle);line(c,[[13,0],[32,0]],'#ffdd81',5);poly(c,[[26,-7],[39,0],[26,7]],'#ffde87','#102536',1.5);c.restore()}
  // A small incoming-train plate is a live timetable, not a second control.
  const inbound=r.trains.filter(tr=>!tr.done&&!tr.player&&tr.dwell<3&&(tr.next===id||!tr.next&&tr.at===id)&&choices.includes(tr.next===id?tr.path[tr.index+2]:railCorrect(r,tr)));
  if(inbound.length){
   const tr=inbound[0],expected=tr.next===id?tr.path[tr.index+2]:railCorrect(r,tr),label=TOKYO_NODES[expected]?.[0]||expected;
   const mismatch=next!=='AUTO'&&next!==expected,plate=label.length>13?label.slice(0,12)+'…':label;
   const px=Math.max(68,Math.min(1210,x)),py=y+33;
   round(c,px-57,py-12,114,19,4,mismatch?'#9c492f':'#244d59',mismatch?'#ffb071':tr.color,1.3);
   txt(c,plate,px,py+2,12,'#fff0c9',850,'center');
  }
 }
 for(const tr of r.trains){
  if(!tr.player&&(tr.done&&(!tr.diverted||r.time-tr.retiredAt>2.5)||tr.index===0&&!tr.next&&tr.dwell>2.5))continue;
  const [,,ax,ay]=TOKYO_NODES[tr.at],end=tr.next?TOKYO_NODES[tr.next]:null;
  const bx=end?end[2]:ax,by=end?end[3]:ay,v=tr.next?Math.min(1,tr.progress):0,ang=end?Math.atan2(by-ay,bx-ax):0;
  let xx=ax+(bx-ax)*v,yy=ay+(by-ay)*v;
  if(!tr.next){xx+=tr.player?tr.id==='P1'?-16:16:0;yy+=tr.player?12:-12}
  const signal=railSignal(r,tr),col=tr.player?'#f7d074':tr.diverted?'#ff784d':tr.color||'#8ca7b1',size=tr.player?1:.72;
  c.save();c.translate(xx,yy);c.rotate(ang);c.scale(size,size);
  if(tr.player){c.shadowColor='#fdd481';c.shadowBlur=8}
  round(c,-23,-10,46,20,5,col,tr.player?'#71492e':'#071e2b',2.3);c.shadowBlur=0;round(c,-15,-6,9,12,2,'#23475b',null);round(c,-2,-6,9,12,2,'#23475b',null);round(c,12,-6,6,12,2,'#f5ecd4',null);c.restore();
  if(tr.player||tr.diverted||tr.delayReported&&!tr.next){
   const label=tr.player?(tr.done?'✓':tr.id==='P0'?'1':'2'):tr.diverted?'!':'…';
   ellipse(c,xx,yy-19,tr.player?12:9,tr.player?12:9,signal==='red'||tr.diverted?'#d64540':'#f3d37a','#172f3d',2);txt(c,label,xx,yy-14,tr.player?15:12,signal==='red'||tr.diverted?'#fff':'#173344',900,'center');
  }
 }
 // The left side is an operational dashboard; the map keeps the full right side.
 round(c,24,392,218,216,9,'#122f40ef','#567986',2);
 txt(c,'PŘESNOST SÍTĚ',39,419,14,'#b3d5cb',850);
 txt(c,r.reliability+' %',40,460,38,r.reliability>=85?'#a4e5ac':r.reliability>=55?'#ffcf77':'#ff967d',900);
 round(c,40,472,184,9,4,'#0a1e2b',null);if(r.reliability)round(c,40,472,184*r.reliability/100,9,4,r.reliability>=85?'#8bd29a':'#e6aa50',null);
 txt(c,'Zpoždění  '+r.delays,40,505,17,'#e5e9d8',800);
 txt(c,'Zbloudilé  '+r.diversions,40,530,17,'#e5e9d8',800);
 txt(c,'Omluvy  '+r.history.length,40,555,17,'#ffda9d',800);
 const active=r.trains.filter(tr=>!tr.done&&!tr.player&&tr.next).length;
 txt(c,'Provoz: '+active+' vlaků',40,585,15,'#afd5d2',800);
 // Clear two-row line legend spanning the bottom.
 round(c,22,638,1236,66,8,'#0b202dee','#426571',1.5);
 TOKYO_LINES.forEach((l,i)=>{const xx=42+(i%8)*141,yy=i<8?657:686;line(c,[[xx,yy],[xx+19,yy]],l.color,5);txt(c,l.code+' '+l.name.replace('Skyliner / Narita Sky Access','Keisei').replace('JR Keihin-Tōhoku','Keihin').replace('JR Yamanote','Yamanote').replace('Toei ','').replace('JR ',''),xx+25,yy+5,12.5,'#e1e9db',750)});
 const seconds=Math.max(0,Math.ceil(cfg.budget-r.time));txt(c,seconds+' s',1240,691,24,seconds<10?'#ff927a':'#ffe3ab',900,'right');
 txt(c,'Žluté = výprava   ·   barevné = běžný provoz',1250,621,13,'#ffd991',850,'right');
}
function drawRailEmployee(g,x,y,elapsed,index){
 // Uniform, cap, satchel and animated bow. The first second is a sprint.
 const running=elapsed<.77+index*.13,bow=running?0:Math.max(0,Math.sin((elapsed-.76)*Math.PI*1.6-index*.4))*.95;
 const stride=running?Math.sin(elapsed*37+index*2)*16:0;
 g.save();g.translate(x,y);ellipse(g,0,1,25,5,'#061d2980');
 line(g,[[-8,-31],[-10-stride,-1]],'#19384b',9);line(g,[[8,-31],[9+stride,-1]],'#19384b',9);
 g.save();g.translate(0,-29);g.rotate(-bow);
 round(g,-17,-34,34,41,7,'#325b74','#0c2738',2);line(g,[[0,-30],[0,2]],'#e4c378',2);
 poly(g,[[-6,-31],[6,-31],[2,-19],[-2,-16]],'#f7eed4',null);
 line(g,[[-15,-24],[-23,-12+stride*.3],[-13,-3]],'#325b74',8);line(g,[[15,-24],[22,-10-stride*.2],[12,0]],'#325b74',8);
 ellipse(g,-13,-2,5,5,'#ffe0ad');ellipse(g,12,0,5,5,'#ffe0ad');
 ellipse(g,0,-49,16,19,'#efc59c','#19384b',2);
 round(g,-19,-69,38,12,4,'#233e56','#102534',2);round(g,-20,-59,40,6,3,'#e3b962','#102534',1);
 line(g,[[-12,-48],[-4,-48]],'#243a42',2);line(g,[[5,-48],[12,-48]],'#243a42',2);
 ellipse(g,0,-39,3,5,'#a94e40');g.restore();
 if(running){line(g,[[-39,-54],[-28,-54]],'#f8e4af99',2);line(g,[[-43,-44],[-30,-44]],'#f8e4af99',2)}
 g.restore();
}
function drawRailApology(ap,r){
 const e=ap.event,sec=ap.elapsed;
 const x=851,y=368,w=402,h=242;
 c.save();
 round(c,x,y,w,h,12,'#f7ead0','#0d2636',5);
 round(c,x+8,y+8,w-16,35,6,e.kind==='crash'?'#ad3833':'#23586b',null);
 const title={delay:'ZPOŽDĚNÍ',diversion:'ŠPATNÁ TRASA',route:'ŠPATNÁ STANICE',crash:'BUM! NOUZOVÉ BRZDĚNÍ',timeout:'ČAS VYPRŠEL'}[e.kind];
 txt(c,title,x+20,y+32,16,'#fff2cd',900);
 txt(c,'#'+e.number,x+w-20,y+32,14,'#ffc989',850,'right');
 c.save();c.beginPath();c.rect(x+10,y+45,w-20,99);c.clip();
 // Comically frantic station employees run in from the left, then bow together.
 for(let i=0;i<3;i++){const f=Math.min(1,Math.max(0,(sec-i*.12)/.65)),xx=x-40+(100+i*55)*f;drawRailEmployee(c,xx,y+138,sec,i)}
 // Two waiting passengers and a business suitcase.
 for(let i=0;i<2;i++){let px=x+272+i*55,bob=Math.sin(sec*8+i)*2;ellipse(c,px,y+75+bob,13,16,'#e9bd94','#19384b',2);round(c,px-13,y+92+bob,26,41,6,i?'#bc746e':'#557d70','#19384b',2);line(c,[[px-6,y+132],[px-6,y+141]],'#19384b',6);line(c,[[px+6,y+132],[px+6,y+141]],'#19384b',6);txt(c,'?',px,y+60,14,'#c64536',900,'center')}
 round(c,x+347,y+116,24,24,4,'#715e55','#233e45',2);
 c.restore();
 txt(c,'SUMIMASEN!   すみません！',x+w/2,y+161,22,'#ac352e',950,'center');
 const place=TOKYO_NODES[e.at]?.[0]||'Tokio';txt(c,e.train+' · '+place,x+w/2,y+180,13,'#23505c',850,'center');
 const words=e.joke.split(' ');let lineText='',rows=[];
 for(const word of words){const test=lineText?lineText+' '+word:word;c.font='700 14px system-ui';if(c.measureText(test).width>w-30&&lineText){rows.push(lineText);lineText=word}else lineText=test}if(lineText)rows.push(lineText);
 rows.slice(0,3).forEach((row,i)=>txt(c,row,x+w/2,y+201+i*15,14,'#334c51',750,'center'));
 c.restore();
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
