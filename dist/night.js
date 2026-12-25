'use strict';
// Isometric night walk: the street graph uses actual route geometry. Sets,
// shopfronts and people are original fictional game scenery.
const nightG=makeNightGraph();
const nightKeys=new Set(),nightKeyMap={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
const NightScale=2.7,NightZoom=1.8;
const nightP=(n,p)=>[W*.5+(p.x-n.camera.x-p.y+n.camera.y)*NightScale,H*.53+(p.x-n.camera.x+p.y-n.camera.y)*NightScale*.51];
const nightScreen=(n,p)=>{const [x,y]=nightP(n,p);return [W*.5+(x-W*.5)*NightZoom,H*.53+(y-H*.53)*NightZoom]};
const nightWorld=(n,x,y)=>({x:n.camera.x+((x-W*.5)/NightZoom/NightScale+(y-H*.53)/NightZoom/(NightScale*.51))/2,y:n.camera.y+(-(x-W*.5)/NightZoom/NightScale+(y-H*.53)/NightZoom/(NightScale*.51))/2});
const nightN=i=>nightG.nodes[i];
const nightRnd=i=>{const f=Math.sin(i*127.1+311.7)*43758.5453;return f-Math.floor(f)};
const nightMix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const nightDepth=p=>p.x+p.y;
function nightPosition(m){return m.to===null?nightN(m.at):nightMix(nightN(m.at),nightN(m.to),m.u)}
function nightMover(at){return {at,to:null,u:0,walk:0,face:1}}
function nightWalk(m,amount,select,onNode){
 let total=0;
 for(let i=0;i<20&&amount>.001;i++){
  if(m.to===null){const next=select(m.at);if(next===undefined||next===null||next===m.at)break;m.to=next;m.u=0}
  const a=nightN(m.at),b=nightN(m.to),d=nightDist(a,b),left=(1-m.u)*d,move=Math.min(left,amount);
  m.u+=move/d;amount-=move;total+=move;if(Math.abs(b.x-a.x-b.y+a.y)>.2)m.face=b.x-a.x-b.y+a.y>0?1:-1;m.walk+=move*.8;
  if(m.u>=.999999){m.at=m.to;m.to=null;m.u=0;if(onNode)onNode(m.at)}
 }
 return total
}
function nightReverse(m){if(m.to!==null){[m.at,m.to]=[m.to,m.at];m.u=1-m.u}}
function nightInput(){let x=0,y=0;for(const k of nightKeys){const v=nightKeyMap[k];if(v){x+=v[0];y+=v[1]}}if(typeof partyNightDirection!=='undefined')for(const k of partyNightDirection){const v=nightKeyMap['arrow'+k];if(v){x+=v[0];y+=v[1]}}const mag=Math.hypot(x,y);return mag?[x/mag,y/mag]:null}
function nightAlign(a,b,dir){let dx=b.x-a.x,dy=b.y-a.y,px=dx-dy,py=(dx+dy)*.51;return (px*dir[0]+py*dir[1])/Math.max(.001,Math.hypot(px,py))}
function nightDirectionNext(at,dir){const options=nightN(at).links.map(l=>({to:l.to,dot:nightAlign(nightN(at),nightN(l.to),dir)})).sort((a,b)=>b.dot-a.dot);return options[0]?.dot>.12?options[0].to:null}
function nightGoTo(n,target){
 const m=n.mover,dist=nightPaths(nightG,target).dist;
 if(m.to!==null){
  const len=nightDist(nightN(m.at),nightN(m.to));
  if(dist[m.at]+m.u*len<dist[m.to]+(1-m.u)*len)nightReverse(m);
 }
 n.route=nightRoute(nightG,m.to??m.at,target);n.target=target;
}
function nightCrowds(){
 const groups=[];
 for(let i=0;i<16;i++){
  let at=(19+i*29)%nightG.nodes.length;if(nightDist(nightN(at),nightN(nightG.start))<26)at=(at+42)%nightG.nodes.length;
  const m=nightMover(at);groups.push({m,count:5+(i%4),id:i,previous:-1,pause:i*.6,trail:[],offset:i*.73});
 }
 return groups
}
function nightBuildings(venues){
 const buildings=[];const nearRoad=(p,r)=>nightG.edges.some(e=>nightDist(p,nightSegment(p,nightN(e.a),nightN(e.b)))<r);
 let k=0;
 for(const e of nightG.edges){
  const a=nightN(e.a),b=nightN(e.b);if(e.d<8)continue;
  const vx=(b.x-a.x)/e.d,vy=(b.y-a.y)/e.d;
  for(const side of [-1,1]){
   k++;if(nightRnd(k+900)<.17)continue;
   const width=10+nightRnd(k+20)*9,depth=9+nightRnd(k+34)*8,off=7+depth/2+nightRnd(k+34)*2;
   const p={x:(a.x+b.x)/2-vy*off*side,y:(a.y+b.y)/2+vx*off*side};
   const radius=Math.min(width,depth)*.63;
   if(nearRoad(p,Math.max(width,depth)*.57+3.4)||buildings.some(b=>nightDist(b,p)<b.radius+radius)||venues.some(v=>nightDist(nightN(v.node),p)<11))continue;
   let bld={...p,width,depth,radius,angle:Math.atan2(vy,vx),height:6+nightRnd(k+53)*13,style:k%5,id:k};
   buildings.push(bld)
  }
 }
 for(const v of venues){
  if(v.kind!=='beer'&&v.kind!=='home')continue;
  const q=nightN(v.node),a=nightN(q.links[0].to),dx=a.x-q.x,dy=a.y-q.y,d=Math.hypot(dx,dy);
  let p1={x:q.x-dy/d*12,y:q.y+dx/d*12},p2={x:q.x+dy/d*12,y:q.y-dx/d*12};
  let p=nearRoad(p1,8)&&!nearRoad(p2,8)?p2:p1;
  const b={...p,width:v.kind==='home'?17:15,depth:12,radius:10,angle:Math.atan2(dy,dx),height:v.kind==='home'?9:7,style:5,id:1000+v.node,venue:v};
  buildings.push(b);v.facade=b;
 }
 // Beyond the mapped walkable streets, draw fictional residential blocks so
 // the ends of the route feel like part of a city, not islands in darkness.
 const extent=nightG.nodes.reduce((a,p)=>[Math.min(a[0],p.x),Math.max(a[1],p.x),Math.min(a[2],p.y),Math.max(a[3],p.y)],[Infinity,-Infinity,Infinity,-Infinity]);
 for(let x=Math.floor((extent[0]-115)/24)*24;x<extent[1]+115;x+=24)for(let y=Math.floor((extent[2]-115)/24)*24;y<extent[3]+115;y+=24){
  k++;const p={x:x+(nightRnd(k+900)-.5)*7,y:y+(nightRnd(k+910)-.5)*7},width=13+nightRnd(k+911)*6,depth=12+nightRnd(k+912)*6,radius=10;
  if(nearRoad(p,17)||buildings.some(b=>nightDist(p,b)<b.radius+radius+2)||nightDist(p,nightN(nightG.start))<26||nightRnd(k+913)<.13)continue;
  buildings.push({...p,width,depth,radius,angle:0,height:6+nightRnd(k+914)*19,style:k%5,id:k});
 }
 const q=nightN(nightG.start),a=nightN(q.links[0].to),dx=q.x-a.x,dy=q.y-a.y,len=Math.hypot(dx,dy),station={x:q.x+dx/len*17,y:q.y+dy/len*17,width:20,depth:16,radius:12,angle:Math.atan2(dy,dx),height:6,style:3,id:2000,station:true};
 buildings.push(station);
 return buildings
}
function nightPuddles(venues){
 const items=[];for(let i=0;i<nightG.edges.length;i++){
  const e=nightG.edges[i];if(e.d<7||nightRnd(i+496)<.68)continue;
  const p=nightMix(nightN(e.a),nightN(e.b),.45+nightRnd(i+731)*.18);
  if(nightDist(p,nightN(nightG.start))<14||venues.some(v=>nightDist(p,nightN(v.node))<5)||items.some(v=>nightDist(p,v)<10))continue;
  items.push({...p,id:i,radius:2.4+nightRnd(i+238)*1.6});
 }return items
}
function initialNight(){
 const venues=nightVenues(nightG),p=nightN(nightG.start);
 return {phase:'intro',mover:nightMover(nightG.start),camera:{...p},leader:0,route:[],target:null,trail:[{...p}],visited:new Set([nightG.start]),discovered:new Set(),venues,buildings:nightBuildings(venues),crowds:nightCrowds(),puddles:nightPuddles(venues),bikes:[],nextBike:7.5,bikeSerial:0,actionFx:[],gap:0,groupWarning:0,weather:'heavy-rain',...nightActionState(),morale:36,energy:43,stress:0,received:{beer:false,food:false,drink:false},walked:0,party:[0,1,2,3,4].map(()=>({...p,face:1,walk:0})),lastWarning:0,clock:0,hasMap:false,showMap:false,action:null,effect:null,hint:null,hintUntil:0,avoid:0,motion:0}
}
function beginIsoNight(){
 const j=S.journey;j.mode='night';j.level=2;j.controlKey='';j.night=initialNight();active=0;nightKeys.clear();update();journeyControls(true);
 canvas.setAttribute('aria-label','Isometrická noční procházka po ulicích Nishi-Sugamo');
 openModal('Nishi-Sugamo · 夜の東京','Konečně jsme vystoupili z metra. Lije jako z konve! Adresu ubytování sice máme, ale kde přesně je?',
 '<small>西巣鴨 1-36-10 · DESTINED BONDS HAVEN</small>Prozkoumej ulice. Šipky / WASD nebo klik na ulici. Shift = sprint, mezerník = úhyb před kolem či louží, E = rozhovor nebo nákup. Pozor na mokrou dlažbu a davy! Honza nebo Eva vedou, Ema a Tomáš musí stíhat. Najdi papírovou mapu čtvrti, pivo, jídlo a pití.',
 [{label:'Vyrazit do noci',primary:true,action:()=>{closeModal();j.night.phase='play';speak('Tomáš','„Čtyři sta metrů? Lije! Nejdřív najděte mapu. A pak izakaju!“',5700);journeyControls(true)}}],'',false)
}
function nightClosest(n){
 const p=nightPosition(n.mover);let nearest=null,dist=14;
 for(const v of n.venues){if(v.kind==='map'&&n.hasMap)continue;const d=nightDist(p,nightN(v.node));if(d<dist){dist=d;nearest=v}}
 return nearest
}
function nightHint(n,v,detail){
 const from=v.node,path=nightRoute(nightG,from,nightG.home);
 if(!path.length)return '„To je přímo tady! Číslo 1-36-10.“';
 const here=nightN(from),next=nightN(path[Math.min(path.length-1,2)]),toward=nightDirection(here,next);
 if(detail===1){const landmark=nightDist(here,nightN(nightG.home))<90?'Hledejte úzký vchod a číslo 1-36-10.':'Pak se zeptejte ještě jednou, v téhle čtvrti se uličky pletou.';return '„Aha, 西巣鴨! Jděte '+toward+'. '+landmark+'“'}
 return '„'+(v.used%2===0?'To není hotel, že?':'Aha! Byt? Domeček?')+' Myslím, že '+toward+'…“';
}
const nightConfusions=[
 '„Destined… Destiny? Karaoke? Ano, karaoke je úplně jinam!“',
 '„Hotel? Já tu bydlím třicet let a žádný hotel jsem neviděl!“',
 '„Haven? Heaven? Nebe je nahoru!“ (ukazuje na měsíc.)',
 '„Bonds? Banka? Tady bankomat nemáme!“',
 '„Vy hledáte šest lidí nebo šest pokojů?“ (počítá cestující.)',
 '„Google Maps? Moment… to je fotka mého oběda.“'
];
function nightMapHint(n,v){
 const map=n.venues.find(q=>q.kind==='map');if(!map)return '„Zkuste informační tabule u stanice.“';
 const route=nightRoute(nightG,v.node,map.node);
 const distance=nightPaths(nightG,v.node).dist[map.node];
 const toward=nightDirection(nightN(v.node),nightN(route[Math.min(route.length-1,2)]??map.node));
 return '„Mapa? '+(distance<20?'Je hned vedle!':'Hledejte tabuli 案内図, '+toward+' asi '+Math.round(distance/10)*10+' metrů.')+'“'
}
function nightTakeMap(n,v){
 if(n.hasMap||n.phase!=='play'||v?.kind!=='map'||nightDist(nightPosition(n.mover),nightN(v.node))>=14)return false;
 n.hasMap=true;n.showMap=true;v.used++;n.discovered.add(v);n.hint=null;
 n.effect={kind:'map',node:v.node,until:n.clock+3.8};
 return true
}
function nightToggleMap(n){
 if(!n.hasMap){toast('Nejdřív najdi papírovou mapu čtvrti.');return false}
 n.showMap=!n.showMap;journeyControls(true);return true
}
function nightAskLocal(n,v){
 n.route=[];n.target=null;nightKeys.clear();v.used++;
 const answer=(mode)=>{
  closeModal();let helpful=mode==='map'||mode==='address'||(mode==='name'&&v.used%3===0);
  let reply=mode==='map'?nightMapHint(n,v):helpful?nightHint(n,v,mode==='address'?1:0):nightConfusions[(v.node+v.used+(mode==='hotel'?2:0))%nightConfusions.length];
  n.hint=mode==='map'?reply:helpful?nightHint(n,v,1):null;n.hintUntil=n.clock+22;n.effect={kind:helpful?'hint':'confused',node:v.node,until:n.clock+3.8};
  speak(v.name,reply,helpful?8500:6500);play(helpful?660:280,.16,'sine');journeyControls(true);
 };
 openModal('すみません！ · '+v.name,'Místní má evidentně dobrou vůli. Ale co to ti cizinci hledají?',
 '<small>HONZA / EVA · CESTA DO UBYTOVÁNÍ</small>「どこですか？」',
 [{label:'„Hotel? Hotel?“',action:()=>answer('hotel')},{label:'„Destined Bonds Haven?“',action:()=>answer('name')},{label:'Ukázat adresu 西巣鴨 1-36-10',primary:true,action:()=>answer('address')},...(!n.hasMap?[{label:'Kde najdeme mapu? · 地図は？',action:()=>answer('map')}]:[])])
}
function nightInteract(){
 const n=S.journey?.night;if(!n||n.phase!=='play'||!$('#modal').classList.contains('hidden'))return;
 const v=nightClosest(n);if(!v){toast('Přijď blíž k mapě, automatu, izakaje, obyvateli nebo vchodu.');return}
 n.target=null;n.route=[];nightKeys.clear();
 if(v.kind==='map'){
  if(nightTakeMap(n,v)){speak('Honza','„Mapa čtvrti! A tady je naše adresa. Teď už víme, kudy dál.“',6000);jingle();journeyControls(true)}return
 }
 if(v.kind==='npc'){nightAskLocal(n,v);return}
 if(v.kind==='home'){
  if(!nightReady(n)){
   const missing=Object.entries(n.received).filter(x=>!x[1]).map(([k])=>({beer:'pivo pro Tomáše',food:'něco k jídlu',drink:'pití pro Emu'})[k]).join(', ');
   speak('Eva','„To je ono! Ale nejdřív potřebujeme '+missing+'. Hledáme ještě zásoby.“',6500);n.discovered.add(v);return;
  }
  n.phase='arrival';jingle();n.effect={kind:'home',node:v.node,until:n.clock+5};setTimeout(()=>{if(S.journey?.night===n&&S.stage===6){travel(7);speak('Eva','„Doma! Až ráno zase vyrazíme.“',6500)}},1800);return
 }
 const menus={
  beer:[['生ビール · Malé pivo pro Tomáše',true],['お湯 · Horká voda',false],['枝豆 · Sójové boby',false]],
  food:[['おにぎり · Rýžový trojúhelník',true],['カイロ · Ohřívač rukou',false],['電池 · Baterie',false]],
  drink:[['りんごジュース · Jablečný džus',true],['ブラックコーヒー · Černá káva',false],['おしるこ · Sladká fazolová polévka',false]]
 };
 const kinds={beer:'Tomáš si odpočine v izakaje a dostane malé pivo. Jeho nálada je hned lepší.',food:'Hugo našel automat s jídlem. Rozdělí se s ostatními – a Tomáš konečně přestane počítat kroky.',drink:'Ema si může vybrat něco dobrého k pití.'};
 openModal(v.name,kinds[v.kind],'<small>お金を入れてください · VYBERTE PRODUKT</small>¥ '+(v.kind==='beer'?'450':v.kind==='drink'?'150':'280'),menus[v.kind].map(([label,good],i)=>({label,primary:good,action:b=>{
  closeModal();v.used++;
  if(!good){n.effect={kind:'confused',node:v.node,until:n.clock+3};const joke={beer:i===1?'„Vypadá to jako pivo… a je to horká voda!“':'„Edamame! Dobré, ale zkus ještě najít pivo.“',food:i===1?'„Ohřívač rukou! Tomáš ho nemůže sníst!“':'„Výborně. Baterky do Tomáše. Bohužel se nedají jíst!“',drink:i===1?'„Černá káva? To je pro tátu, ne pro mě!“':'„Plechovka je horká! Já si myslela, že to bude limonáda!“'};speak(v.kind==='drink'?'Ema':'Hugo',joke[v.kind],6000);danger();return}
  n.received[v.kind]=true;n.effect={kind:v.kind,node:v.node,until:n.clock+3.7};
  if(v.kind==='beer'){n.morale=Math.min(100,n.morale+55);speak('Tomáš','„Konečně! Kanpai! A teď mě nechte chvilku sedět.“',6000)}
  if(v.kind==='food'){n.morale=Math.min(100,n.morale+25);n.energy=Math.min(100,n.energy+23);speak('Hugo','„Tohle je nejlepší trojúhelník, co jsem kdy snědl!“',5600)}
  if(v.kind==='drink'){n.energy=Math.min(100,n.energy+63);speak('Ema','„Jablečné pitíčko! Teď vás zase doženu.“',5500)}
  jingle();journeyControls(true);
 }})));
}
function nightFx(n,p,kind,text,seconds=1.3){n.actionFx.push({x:p.x,y:p.y,kind,text,at:n.clock,until:n.clock+seconds});if(n.actionFx.length>25)n.actionFx.shift()}
function nightDodgeAction(){
 const n=S.journey?.night;if(!n||n.phase!=='play'||!$('#modal').classList.contains('hidden')||($('#scenes').open||(typeof document!=='undefined'&&document.querySelector('#padGuide')?.open))||![0,1].includes(active))return false;
 if(!nightTryDodge(n))return false;
 nightFx(n,nightPosition(n.mover),'dodge','ÚHYB!',.8);return true
}
function nightWait(){
 const n=S.journey?.night;if(!n||n.phase!=='play'||n.wait>0)return;
 n.route=[];n.target=null;nightKeys.clear();n.wait=1.5;n.avoid=0;
 n.stress=Math.max(0,n.stress-10);speak('Eva','„Všichni za mnou! Sejdeme se pod deštníkem.“',3000);
 nightFx(n,nightPosition(n.mover),'wait','POČKÁME!',1.5)
}
// A bell rings in the rain ahead: select a reachable street 35–55 m away,
// then advance the bicycle along real connected street links. No teleportation
// on screen, and a single encounter cannot cause repeated penalties.
function nightSpawnBike(n,dir){
 const anchor=n.mover.to??n.mover.at,dist=nightPaths(nightG,anchor).dist,here=nightPosition(n.mover);
 const next=n.route[0]??n.mover.to,heading=dir||(next!==null&&next!==undefined?(()=>{const q=nightN(next),dx=q.x-here.x,dy=q.y-here.y,len=Math.hypot(dx-dy,(dx+dy)*.51);return len?[(dx-dy)/len,(dx+dy)*.51/len]:null})():null);
 const candidates=nightG.nodes.map((p,i)=>({i,score:Math.abs(dist[i]-47)+(heading?(1-nightAlign(here,p,heading))*17:0)+nightRnd(n.bikeSerial*29+i)*5})).filter(v=>dist[v.i]>=37&&dist[v.i]<60&&nightDist(nightN(v.i),here)>29);
 candidates.sort((a,b)=>a.score-b.score);
 if(!candidates.length)return false;
 const id=n.bikeSerial++,at=candidates[0].i,route=nightRoute(nightG,at,anchor);
 if(!route.length)return false;
 n.bikes.push({id,m:nightMover(at),route,speed:14.5+id%3*1.6,life:12,previous:-1,resolved:false,kind:id%3===2?'delivery':'bike'});
 return true
}
function nightBikeTick(n,dt,p0,p,dir,moved){
 if(moved>0&&n.clock>=n.nextBike&&n.bikes.length<2){
  if(nightSpawnBike(n,dir))n.nextBike=n.clock+8.5+nightRnd(n.bikeSerial+187)*3;else n.nextBike=n.clock+2;
 }
 n.bikeWarning=null;
 for(const b of n.bikes){
  b.life-=dt;const start=nightPosition(b.m);
  nightWalk(b.m,dt*b.speed,at=>{
   const prev=b.previous;b.previous=at;
   return b.route.shift()??nightN(at).links.filter(l=>l.to!==prev)[0]?.to??nightN(at).links[0]?.to;
  });
  const here=nightPosition(b.m),d=nightDist(here,p),prevDist=nightDist(start,p0);
  // Compare the player and bicycle's relative positions across the complete
  // simulation step, including when both travel towards one another.
  const rel0={x:start.x-p0.x,y:start.y-p0.y},rel1={x:here.x-p.x,y:here.y-p.y},zero={x:0,y:0};
  const closest=nightDist(zero,nightSegment(zero,rel0,rel1));
  if(!b.resolved&&d<27&&(!n.bikeWarning||d<n.bikeWarning.distance)){n.bikeWarning={bike:b,distance:d}}
  if(!b.resolved&&closest<4.4){
   b.resolved=true;const result=nightBikeContact(n);
   n.bikeWarning=null;
   if(result==='dodge'){nightFx(n,p,'dodge','TĚSNĚ!',1.35);speak('Hugo','„To bylo jako v akční hře!“',2500)}
   else {nightFx(n,p,'bump','ŠPLÓÓUCH!',1.5);speak(b.kind==='delivery'?'Tomáš':'Eva',b.kind==='delivery'?'„Ten rozvoz má zpoždění. A teď máme mokré i ponožky!“':'„Sumimasen! My tady nejsme závodní dráha!“',3500)}
  }else if(!b.resolved&&prevDist<9&&d>prevDist+1){b.resolved=true}
 }
 n.bikes=n.bikes.filter(b=>b.life>0&&(!b.resolved||nightDist(nightPosition(b.m),p)<80));
}
function isoNightKey(e){
 const k=e.key.toLowerCase(),n=S.journey.night;if(n.phase!=='play')return;
 if(k>='1'&&k<='5'){e.preventDefault();choose(+k-1);journeyControls(true);return}
 if(nightKeyMap[k]){e.preventDefault();nightKeys.add(k);n.route=[];n.target=null;return}
 if(k==='shift'){e.preventDefault();nightKeys.add('shift');return}
 if(k===' '){e.preventDefault();if(!e.repeat)nightDodgeAction();return}
 if(k==='e'||k==='enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)nightInteract()}
 if(k==='m'&&!e.repeat){e.preventDefault();nightToggleMap(n)}
}
function isoNightPointer(e){
 const n=S.journey?.night;if(!started||S.stage!==6||S.journey.mode!=='night'||n.phase!=='play'||!$('#modal').classList.contains('hidden'))return;
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
 if(n.hasMap&&n.showMap&&x>W-278&&y<286){const target=nightMapTarget(n,x,y);if(target!==null){nightKeys.clear();nightGoTo(n,target)}return}
 const near=nightClosest(n);
 if(near){const [sx,sy]=nightScreen(n,nightN(near.node));if(Math.hypot(x-sx,y-(sy-35*NightZoom))<47*NightZoom){nightInteract();return}}
 const p=nightWorld(n,x,y);let best=-1,d=Infinity;
 for(let i=0;i<nightG.nodes.length;i++){const q=nightN(i),len=nightDist(p,q);if(len<d){best=i;d=len}}
 if(d>15){toast('Klikni na ulici, ne na střechu.');return}
 nightKeys.clear();nightGoTo(n,best);
}
function setupIsoNight(){
 window.addEventListener('keyup',e=>nightKeys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>nightKeys.clear());
 canvas.addEventListener('pointerdown',isoNightPointer);
}
function buildIsoControls(left,right){
 left.innerHTML='<div class="journey-title">'+(typeof partyMode!=='undefined'&&partyMode?'POHYB · P1 WASD / P2 IJKL':'POHYB · WASD / ŠIPKY / KLIK NA ULICI')+'</div>';right.innerHTML='<div class="journey-title">PRŮZKUM ČTVRTI</div>';
 for(const [k,label] of [['arrowleft','←'],['arrowup','↑'],['arrowdown','↓'],['arrowright','→']]){
  const b=document.createElement('button');b.textContent=label;b.className='night-move';b.setAttribute('aria-label',{'arrowleft':'Jít vlevo','arrowup':'Jít nahoru','arrowdown':'Jít dolů','arrowright':'Jít vpravo'}[k]);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);nightKeys.add(k);const n=S.journey.night;n.route=[];n.target=null};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>nightKeys.delete(k);b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();nightKeys.add(k)}};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')nightKeys.delete(k)};left.append(b);
 }
 const run=document.createElement('button');run.id='night-sprint';run.textContent='Shift · Sprint';
 run.onpointerdown=e=>{e.preventDefault();run.setPointerCapture(e.pointerId);nightKeys.add('shift')};run.onpointerup=run.onpointercancel=run.onlostpointercapture=()=>nightKeys.delete('shift');
 run.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();nightKeys.add('shift')}};run.onkeyup=e=>{if(e.key===' '||e.key==='Enter')nightKeys.delete('shift')};left.append(run);
 const dodge=document.createElement('button');dodge.id='night-dodge';dodge.textContent='Mezerník · Úhyb';dodge.onclick=nightDodgeAction;left.append(dodge);
 for(const [id,label,fn] of [['night-action','E · Přijdi blíž',nightInteract],['night-map-toggle','M · Mapa',()=>nightToggleMap(S.journey.night)],['night-wait','Počkat na ostatní',nightWait]]){
  const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;right.append(b)
 }
}
function refreshIsoControls(n){
 const v=nightClosest(n),b=$('#night-action');if(!b)return;
 const party=typeof partyMode!=='undefined'&&partyMode,actKey=party?'V/N':'E',mapKey=party?'E/O':'M',dodgeKey=party?'Q/U':'Mezerník';b.disabled=!v||n.phase!=='play';b.textContent=v?actKey+' · '+({home:'Zkontrolovat adresu',npc:'Zeptat se na cestu',beer:'Vstoupit do izakaji',food:'Koupit jídlo',drink:'Koupit pití',map:'Vzít mapu'})[v.kind]:actKey+' · Přijdi blíž';const map=$('#night-map-toggle');map.disabled=!n.hasMap||n.phase!=='play';map.textContent=n.hasMap?mapKey+' · '+(n.showMap?'Skrýt mapu':'Ukázat mapu'):'Mapa nenalezena';
 const dodge=$('#night-dodge'),run=$('#night-sprint'),wait=$('#night-wait');
 if(dodge){dodge.disabled=n.phase!=='play'||n.dodgeCooldown>0||n.stamina<NIGHT_ACTION.dodgeCost||n.wait>0;dodge.classList.toggle('night-alert',!!n.bikeWarning&&!dodge.disabled);dodge.textContent=dodgeKey+(n.bikeWarning?' · UHNOUT!':' · Úhyb')}
 if(run){run.disabled=n.phase!=='play';run.classList.toggle('night-running',n.sprinting)}
 if(wait){wait.disabled=n.phase!=='play'||n.wait>0;wait.textContent=n.gap>23?'POČKAT · Výprava zaostává':'Počkat na ostatní'}
}
function tickIsoNight(n,dt){
 if(n.phase!=='play'||($('#scenes').open||(typeof document!=='undefined'&&document.querySelector('#padGuide')?.open))||!$('#modal').classList.contains('hidden')){nightKeys.clear();return}
 dt=Math.min(.09,dt);n.clock+=dt;n.actionFx=n.actionFx.filter(e=>e.until>n.clock);
 const p0=nightPosition(n.mover);
 for(const group of n.crowds){
  if(group.pause>0){group.pause-=dt;continue}
  const p=nightPosition(group.m);group.trail.unshift({...p});if(group.trail.length>170)group.trail.pop();
  nightWalk(group.m,dt*(5.2+group.id%3*.85),at=>{
   const choices=nightN(at).links.filter(l=>l.to!==group.previous);const pool=choices.length?choices:nightN(at).links;
   group.previous=at;return pool[Math.floor(nightRnd(group.id*189+Math.floor(n.clock*.6)+at)*pool.length)]?.to
  });
 }
 // Eva dislikes packed crowds, independent of who leads. Step back, wait or detour.
 const eva=n.party[1],crowd=n.crowds.find(z=>nightDist(nightPosition(z.m),eva)<10);
 n.stress=nightClamp(n.stress+dt*(crowd&&n.dodge<=0?29:-19),0,100);
 let dir=nightInput(),allowed=active===0||active===1;
 if(allowed&&n.leader!==active){n.leader=active;n.party[active]={...p0,face:n.mover.face,walk:n.mover.walk}}
 if(!allowed&&(dir||n.route.length||n.target!==null)&&n.clock-n.lastWarning>3){speak(people[active].name,'„A kam? Honza nebo Eva musí vést!“',3200);n.lastWarning=n.clock}
 n.gap=Math.max(...n.party.map(x=>nightDist(x,p0)));
 const hasMove=allowed&&(!!dir||n.target!==null),strain=n.gap>29;
 if(strain&&n.clock-n.groupWarning>4){n.groupWarning=n.clock;speak(nightDist(n.party[4],p0)>nightDist(n.party[2],p0)?'Ema':'Tomáš','„Počkejte! Neumíme se teleportovat!“',2900)}
 nightActionTick(n,dt,(nightKeys.has('shift')||typeof partyNightSprint==='function'&&partyNightSprint()),hasMove&&!strain);
 if(crowd&&n.stress>65&&n.avoid<=0&&allowed&&n.dodge<=0&&n.wait<=0){
  n.avoid=1.35;const cp=nightPosition(crowd.m);n.avoidFrom=cp;if(n.mover.to!==null&&nightDist(nightN(n.mover.to),cp)<nightDist(nightN(n.mover.at),cp))nightReverse(n.mover);n.route=[];n.target=null;
  speak('Eva','„Počkejte, tady je strašně plno! Uhneme jim.“',3800);
 }
 const pace=(n.energy<19||n.morale<15?5.0:Math.min(12.5,9.3+n.energy*.035))*Math.max(.46,1-n.stress*.004);
 const speed=(strain?Math.min(pace,5.5):pace)*(n.stumble>0?.30:n.dodge>0?1.58:n.sprinting?1.75:1);
 let moved=0,m=n.mover;
 if(n.wait>0||n.stumble>.75){n.avoid=Math.max(0,n.avoid-dt)}
 else if(n.avoid>0){
  n.avoid-=dt;moved=nightWalk(m,dt*4.8,at=>{const a=nightN(at);return a.links.slice().sort((x,y)=>nightDist(nightN(y.to),n.avoidFrom)-nightDist(nightN(x.to),n.avoidFrom)).find(l=>nightDist(nightN(l.to),n.avoidFrom)>nightDist(a,n.avoidFrom))?.to},i=>n.visited.add(i))
 }else if(allowed){
  if(dir){n.route=[];n.target=null;if(m.to!==null&&nightAlign(nightN(m.at),nightN(m.to),dir)<-.22)nightReverse(m);
   if(m.to===null||nightAlign(nightN(m.at),nightN(m.to),dir)>.12)moved=nightWalk(m,dt*speed,at=>nightDirectionNext(at,dir),i=>n.visited.add(i))
  }else if(n.target!==null){
   moved=nightWalk(m,dt*speed,()=>n.route.shift(),i=>{n.visited.add(i);if(i===n.target)n.target=null});
   if(m.to===null&&!n.route.length)n.target=null
  }
 }
 const p=nightPosition(m);n.motion=moved;
 nightBikeTick(n,dt,p0,p,dir,moved);
 const puddle=n.puddles.find(v=>nightDist(p,v)<=v.radius+1);
 if(moved>0||!puddle){
  const wet=nightPuddleContact(n,puddle);
  if(wet){nightFx(n,p,wet==='jump'?'dodge':'splash',wet==='slip'?'UJELY NOHY!':wet==='jump'?'PŘES LOUŽI!':'ŽBLUŇK!',.85);
   if(wet==='slip'&&n.clock-n.lastWarning>3){speak('Tomáš','„Brzdíme, to není hokej!“',3200);n.lastWarning=n.clock}
  }
 }
 if(moved>0&&Math.floor(n.clock*9)!==Math.floor((n.clock-dt)*9)&&n.actionFx.length<20)nightFx(n,p,'steps','',.35);
 if(moved>0){n.walked+=moved;n.morale=Math.max(0,n.morale-moved*.065);n.energy=Math.max(0,n.energy-moved*.073);
  const recent=n.trail.at(-1);if(nightDist(p,recent)>.55){n.trail.push({...p});if(n.trail.length>125)n.trail.shift()}
 }
 const order=[n.leader,...[0,1,3,4,2].filter(i=>i!==n.leader)];
 let lag=0;
 for(let j=0;j<order.length;j++){
  const i=order[j];let dest;
  if(j===0)dest=p;else{
   lag+=i===4?3.9:i===2?4:3;
   const extra=(i===4&&n.energy<30?3:0)+(i===2&&n.morale<20?3:0);
   let dist=lag+extra,at=n.trail.length-1;while(at>0&&dist>0){dist-=nightDist(n.trail[at],n.trail[at-1]);at--}dest=n.trail[at]||p;
   if(i===1&&crowd){const cp=nightPosition(crowd.m),dx=dest.x-cp.x,dy=dest.y-cp.y,len=Math.max(1,Math.hypot(dx,dy));dest={x:dest.x+dx/len*2.7,y:dest.y+dy/len*2.7}}
  }
  const who=n.party[i],len=nightDist(who,dest),step=Math.min(len,dt*(i===4?(n.energy<20?8.2:11.2):i===2?(n.morale<20?8.5:11.5):16.5)),u=len?step/len:0;
  if(j===0){who.x=p.x;who.y=p.y;who.face=m.face;who.walk=moved?m.walk:0}
  else {if(step>.05){if(Math.abs(dest.x-who.x-dest.y+who.y)>.15)who.face=(dest.x-who.x-dest.y+who.y)>0?1:-1;who.walk=(who.walk||0)+step*.8}else who.walk=0;who.x+=(dest.x-who.x)*u;who.y+=(dest.y-who.y)*u}
 }
 for(const v of n.venues)if(nightDist(p,nightN(v.node))<36)n.discovered.add(v);
 if(moved&&n.clock-n.lastWarning>19&&(n.morale<13||n.energy<12)){
  n.lastWarning=n.clock;speak(n.morale<13?'Tomáš':'Ema',n.morale<13?'„Nohy mi dosloužily. Sedneme si někde?“':'„Prosím, pitíčko! Ne tak rychle.“',4500);
 }
 n.camera.x+=(p.x-n.camera.x)*Math.min(1,dt*5.2);n.camera.y+=(p.y-n.camera.y)*Math.min(1,dt*5.2);
}
const nightPalette=[
 ['#304754','#203844','#657477','#a9a48a'],['#535158','#393c4b','#7e7375','#c1a28a'],
 ['#73554b','#473c3c','#71585b','#c9a780'],['#42545b','#293d49','#4c656b','#8f9b9b'],
 ['#695d52','#4b4849','#8d8272','#b6a48b'],['#775144','#4a3339','#4f505d','#e9bb78']
];
function nightRect(b){
 const vx=Math.cos(b.angle),vy=Math.sin(b.angle),dx=b.width/2,dy=b.depth/2;
 return [[-dx,-dy],[dx,-dy],[dx,dy],[-dx,dy]].map(([x,y])=>({x:b.x+x*vx-y*vy,y:b.y+x*vy+y*vx}))
}
function nightBuilding(n,b){
 const corners=nightRect(b),p=corners.map(v=>nightP(n,v)),z=b.height*4.4,roof=p.map(([x,y])=>[x,y-z]),[wx,wy]=nightP(n,b);
 if(wx<-210||wx>W+210||wy<-120||wy>H+170)return;
 const pal=nightPalette[b.style],player=nightPosition(n.mover);
 c.save();if(nightDist(b,player)<23&&nightDepth(b)>nightDepth(player))c.globalAlpha=.38;
 poly(c,p.map(([x,y])=>[x+20,y+11]),'#101b2c88',null);
 // Long wall faces are sorted by depth so they remain correct for actual curved streets.
 const walls=[0,1,2,3].map(i=>({i,depth:nightDepth(corners[i])+nightDepth(corners[(i+1)%4])})).sort((a,b)=>a.depth-b.depth);
 for(const {i} of walls){
  const j=(i+1)%4;poly(c,[p[i],p[j],roof[j],roof[i]],pal[i%2], '#202833',1.3);
  if(walls.slice(-2).some(v=>v.i===i)){
   const wide=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]),count=Math.max(2,Math.floor(wide/17)),floors=Math.max(1,Math.floor(b.height/4.5));
   for(let f=0;f<floors;f++)for(let q=0;q<count;q++){
    const u=(q+.5)/count,xx=p[i][0]+(p[j][0]-p[i][0])*u,yy=p[i][1]+(p[j][1]-p[i][1])*u-z*(f+.65)/floors;
    const glow=nightRnd(b.id*77+f*113+q*7+i)>.46,dx=(p[j][0]-p[i][0])/(count*3.1),dy=(p[j][1]-p[i][1])/(count*3.1);
    poly(c,[[xx-dx,yy-dy-5],[xx+dx,yy+dy-5],[xx+dx,yy+dy+5],[xx-dx,yy-dy+5]],glow?'#e7b66c':'#263c4b','#1f2c36',1);
    if(glow)line(c,[[xx,yy-5],[xx,yy+5]],'#9e744f',.8)
   }
  }
 }
 poly(c,roof,pal[2],'#202a37',1.5);
 if(b.height<12||b.style===5){
  const ridge=[[(roof[0][0]+roof[3][0])/2,(roof[0][1]+roof[3][1])/2-11],[(roof[1][0]+roof[2][0])/2,(roof[1][1]+roof[2][1])/2-11]];
  poly(c,[roof[0],roof[1],ridge[1],ridge[0]],'#758080','#29343c',1);poly(c,[roof[3],roof[2],ridge[1],ridge[0]],pal[2],'#283644',1.4);
  for(let i=1;i<9;i++){let u=i/9;line(c,[[roof[3][0]+(roof[2][0]-roof[3][0])*u,roof[3][1]+(roof[2][1]-roof[3][1])*u],[ridge[0][0]+(ridge[1][0]-ridge[0][0])*u,ridge[0][1]+(ridge[1][1]-ridge[0][1])*u]],'#253a4a88',1)}
 }else{
  const roofInset=roof.map(([x,y])=>[wx+(x-wx)*.82,wy-z+(y-wy+z)*.82]);poly(c,roofInset,'#48545c','#9e9c873d',1);
  if(b.id%3===0)round(c,wx-9,wy-z-8,20,13,2,'#777c78','#233d49',1)
 }
 if(b.station){
  const [sx,sy]=nightP(n,nightN(nightG.start));
  round(c,sx-48,sy-100,96,23,3,'#e3e1c7','#1b3544',1.8);
  round(c,sx-46,sy-98,24,19,3,'#456ecc',null);txt(c,'I-16',sx-34,sy-85,10,'#fff5d5',900,'center');txt(c,'西巣鴨駅',sx+13,sy-84,13,'#233a48',850,'center');
  line(c,[[sx-22,sy-3],[sx+17,sy-3]],'#ebd276',2);
 }
 if(b.venue){
  let q=nightP(n,nightN(b.venue.node)),x=wx+(q[0]-wx)*.73,y=wy+(q[1]-wy)*.73;
  let home=b.venue.kind==='home';
  round(c,x-26,y-28,52,22,2,home?'#423e3d':'#98493d','#d5a96f',1.4);
  txt(c,home?'1-36-10':'居酒屋',x,y-12,home?12:15,'#ffe2a6',850,'center');
  if(!home)for(let f of [-1,1]){ellipse(c,x+f*32,y-17,14,17,'#f8b65e28');ellipse(c,x+f*29,y-17,6,9,'#fe8e57','#9a5743',1);line(c,[[x+f*29-4,y-22],[x+f*29+4,y-22]],'#513b32',1)}
 }
 c.restore()
}
function nightStreet(n){
 c.fillStyle='#192e3c';c.fillRect(0,0,W,H);
 // Paving hatch is drawn in world-space so it moves with the isometric camera.
 const x=Math.floor(n.camera.x/25)*25,y=Math.floor(n.camera.y/25)*25;
 for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++){
  const p={x:x+a*25,y:y+b*25},xy=nightP(n,p);if(xy[0]<-70||xy[0]>W+70||xy[1]<-40||xy[1]>H+40)continue;
  const id=Math.abs(Math.round(p.x*3+p.y*7));
  poly(c,[nightP(n,p),nightP(n,{x:p.x+24.7,y:p.y}),nightP(n,{x:p.x+24.7,y:p.y+24.7}),nightP(n,{x:p.x,y:p.y+24.7})],nightRnd(id)>.5?'#213541':'#20343e','#283d47',.55);
 }
 function streets(color,width){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();
  for(const e of nightG.edges){const a=nightP(n,nightN(e.a)),b=nightP(n,nightN(e.b));c.moveTo(...a);c.lineTo(...b)}c.stroke()
 }
 streets('#112a3e',33);streets('#536c79',27);streets('#243b4c',21);streets('#354f62',15);
 // Long, intermittent glints make the wet asphalt visibly reflective.
 c.save();c.setLineDash([12,36]);streets('#83c2ce55',3.3);c.restore();
 c.save();c.setLineDash([6,14]);streets('#aab4ae45',1.3);c.restore();
 // Junction markings, small awnings and sidewalk lamps.
 nightG.nodes.forEach((v,i)=>{
  if(v.links.length>2){const [x,y]=nightP(n,v);if(x<-30||x>W+30||y<-30||y>H+30)return;
   for(let z=-2;z<=2;z++)line(c,[[x+z*4-7,y-z*2-3],[x+z*4+7,y-z*2+3]],'#ccc8ac82',2)
  }
 })
}
function nightLamp(n,p,id){
 const [x,y]=nightP(n,p);if(x<0||x>W||y<0||y>H+50)return;
 const grad=c.createRadialGradient(x,y-15,1,x,y-15,37);grad.addColorStop(0,'#ffdca55a');grad.addColorStop(1,'#ffdca500');c.fillStyle=grad;c.fillRect(x-37,y-52,74,74);
 line(c,[[x,y],[x,y-33],[x+6,y-38],[x+12,y-38]],'#152b3a',2.4);ellipse(c,x+11,y-35,5,3,'#ffdea2');
}
function nightLocal(n,p,id,walk=0,face=1,highlight=false){
 const [x,y]=nightP(n,p),a=Math.sin(walk)*3,costume=['#677c8e','#ac8476','#55766d','#aa9a71','#53648a','#8e677d','#a9a6a0'][id%7],skin=['#d9b59b','#e6c6a9','#c9a288'][id%3];
 c.save();c.translate(x,y);ellipse(c,0,1,8,3,'#14213199');c.scale(face,1);
 line(c,[[-3,-11],[-3+a,-1]],'#202b3d',5);line(c,[[3,-11],[3-a,-1]],'#2a3943',5);
 round(c,-7,-24,14,16,4,costume,'#26313e',1);line(c,[[-5,-21],[-8-a*.4,-13]],costume,4);line(c,[[5,-21],[8+a*.4,-13]],costume,4);
 ellipse(c,0,-29,6,7,skin,'#303342',1);poly(c,[[-6,-27],[-7,-33],[-3,-36],[4,-35],[7,-31],[3,-31],[0,-33],[-4,-30]],id%8===0?'#aaa49a':'#27313e',null);
 if(id%4===0)round(c,-10,-20,5,11,2,'#b09a73','#202c3b',1);
 // Japanese convenience-store umbrellas in a few warm colors; locals
 // carry them naturally in the downpour, except the signposted residents.
 if(!highlight){
  const hue=['#a6c2c7','#c38475','#b6cba3','#9baaac','#ceb789','#879baa'][id%6],sway=Math.sin(walk*.6)*1.5;
  line(c,[[2,-13],[3+sway,-42]],'#9baab0',1.2);
  c.beginPath();c.moveTo(-14+sway,-37);c.quadraticCurveTo(-12+sway,-51,2+sway,-54);c.quadraticCurveTo(16+sway,-51,17+sway,-37);c.quadraticCurveTo(11+sway,-40,7+sway,-37);c.quadraticCurveTo(2+sway,-40,-3+sway,-37);c.quadraticCurveTo(-8+sway,-40,-14+sway,-37);c.fillStyle=hue;c.fill();c.strokeStyle='#344656';c.lineWidth=1.2;c.stroke();line(c,[[2+sway,-53],[2+sway,-40]],'#e4e6d270',.8);
 }else{round(c,-10,-51,20,14,5,'#e5d6af','#233b4d',1);txt(c,'?',0,-40,13,'#273b45',850,'center')}
 c.restore()
}
function nightVending(n,v){
 const p=nightN(v.node),[x,y]=nightP(n,p);const kind=v.kind,blue=kind==='drink',color=blue?'#c3d6d3':'#d9b27b';
 if(x<-40||x>W+40||y<-20||y>H+60)return;
 c.save();ellipse(c,x+6,y,14,6,'#101d2d88');
 const glow=c.createRadialGradient(x,y-23,1,x,y-23,37);glow.addColorStop(0,blue?'#adf5ed65':'#ffdba96a');glow.addColorStop(1,'#ffffff00');c.fillStyle=glow;c.fillRect(x-37,y-60,74,74);
 poly(c,[[x-11,y-38],[x+11,y-38],[x+19,y-43],[x-3,y-43]],'#a1bbb8','#27434a',1);
 poly(c,[[x+11,y-38],[x+19,y-43],[x+19,y-4],[x+11,y]],'#52747b','#27434a',1);
 round(c,x-11,y-38,22,38,2,color,'#233c49',1);round(c,x-8,y-34,16,23,1,'#213d4a',null);
 for(let row=0;row<3;row++)for(let col=0;col<4;col++)round(c,x-7+col*4,y-32+row*7,3,5,1,['#cf7774','#7fc7c4','#e9cf78','#eceada'][(col+row)%4],null);
 round(c,x-5,y-7,10,3,1,'#203744',null);c.restore()
}
function nightMapBoard(n,v){
 const [x,y]=nightP(n,nightN(v.node));
 if(x<-45||x>W+45||y<-40||y>H+75)return;
 c.save();
 ellipse(c,x,y,18,6,'#122938aa');line(c,[[x-16,y],[x-16,y-46]],'#66818b',3);line(c,[[x+16,y],[x+16,y-46]],'#66818b',3);
 round(c,x-23,y-53,46,39,3,'#f3db9a','#2f4d57',2);
 round(c,x-19,y-49,38,10,1,'#345e60',null);txt(c,'案内図',x,y-41,9,'#fff0c1',850,'center');
 round(c,x-19,y-37,38,20,1,'#c4d2ac',null);
 for(const points of [[[x-17,y-25],[x-8,y-32],[x+2,y-22],[x+15,y-30]],[[x-12,y-36],[x-7,y-18]],[[x+8,y-36],[x+3,y-17]]])line(c,points,'#658987',1.8);
 ellipse(c,x+2,y-22,2.4,2.4,'#b95546');
 if(!n.hasMap){round(c,x+9,y-31,14,19,2,'#fff1c7','#537f82',1);line(c,[[x+11,y-26],[x+18,y-23],[x+11,y-18]],'#58978c',1);const pulse=.5+.5*Math.sin(n.clock*5);c.globalAlpha=.5+.5*pulse;txt(c,'✧',x+23,y-57,16,'#ffe8a0',850,'center')}
 c.restore()
}
function nightMarker(n,v){
 if(v.kind==='map'&&n.hasMap)return;
 const p=nightN(v.node),[x,y]=nightP(n,p);
 if(x<25||x>W-25||y<60||y>H-25)return;
 const nearby=nightDist(p,nightPosition(n.mover))<=14,icon={beer:'🍺',drink:'🧃',food:'🍙',npc:'?',home:'宿',map:'地図'}[v.kind];
 if(!n.discovered.has(v)&&!nearby)return;
 if(v.kind==='home'&&!nearby)return;
 const dy=v.kind==='npc'?-58:-64;
 c.save();if(!nearby)c.globalAlpha=.85;
 round(c,x-16,y+dy-13,32,28,8,nearby?'#ffdda0':'#1a394ced',nearby?'#fff2c4':'#9abebc',1.6);txt(c,icon,x,y+dy+8,19,nearby?'#233647':'#fff1c8',850,'center');
 if(nearby){const label={beer:'Izakaja',drink:'Automat na pití',food:'Automat na jídlo',home:'1-36-10',npc:'Zeptat se',map:'Vzít mapu'}[v.kind];let w=Math.max(94,label.length*8.6+20);round(c,x-w/2,y+dy-43,w,25,5,'#142b3bed','#e5c27b',1.3);txt(c,label+' · E',x,y+dy-25,13,'#ffedcb',800,'center')}
 c.restore()
}
function nightMapLayout(){
 const x=W-265,y=19,w=246,h=254,margin=14;
 const xs=nightG.nodes.map(p=>p.x),ys=nightG.nodes.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const scale=Math.min((w-2*margin)/(maxX-minX),(h-59)/(maxY-minY)),mx=x+w/2-(maxX+minX)*scale/2,my=y+39-minY*scale;
 const pos=p=>[mx+p.x*scale,my+p.y*scale];return {x,y,w,h,scale,pos,mx,my}
}
function nightMapTarget(n,sx,sy){
 if(!n.hasMap||!n.showMap)return null;
 const {x,y,w,h,scale,mx,my}=nightMapLayout();
 if(sx<x+6||sx>x+w-6||sy<y+35||sy>y+h-18)return null;
 const p={x:(sx-mx)/scale,y:(sy-my)/scale};let best=null,d=Infinity;
 for(let i=0;i<nightG.nodes.length;i++){const len=nightDist(p,nightN(i));if(len<d){best=i;d=len}}
 return d*scale<=13?best:null
}
function nightMiniMap(n){
 if(!n.hasMap||!n.showMap)return;
 const {x,y,w,h,pos}=nightMapLayout();
 round(c,x,y,w,h,11,'#102637ef','#a3ac9d',2);
 txt(c,'西巣鴨  ·  Nishi-Sugamo',x+13,y+23,15,'#efddb1',850);
 for(const e of nightG.edges){const seen=n.visited.has(e.a)&&n.visited.has(e.b);line(c,[pos(nightN(e.a)),pos(nightN(e.b))],seen?'#d9ba78':'#63838d',seen?2.8:1.55)}
 // The outlined diamond is the close-up camera footprint.
 const bounds=[[0,0],[W,0],[W,H],[0,H]].map(([u,v])=>pos(nightWorld(n,u,v)));
 c.save();c.beginPath();c.rect(x+6,y+35,w-12,h-53);c.clip();poly(c,bounds,'#b4d1e116','#8dd5e488',1);c.restore();
 if(n.route.length){c.save();c.setLineDash([3,5]);line(c,[pos(nightPosition(n.mover)),...n.route.map(i=>pos(nightN(i)))],'#f4cb84',1.6);c.restore()}
 for(const b of n.bikes)if(!b.resolved&&nightDist(nightPosition(b.m),nightPosition(n.mover))<65){const [x,y]=pos(nightPosition(b.m));ellipse(c,x,y,3,3,'#f28a71')}
 const [sx,sy]=pos(nightN(nightG.start));ellipse(c,sx,sy,4,4,'#84addb');txt(c,'I-16',sx-5,sy-7,10,'#b4d6ff',850,'right');
 for(const v of n.discovered){if(v.kind==='home'||v.kind==='map')continue;const [px,py]=pos(nightN(v.node)),clr={beer:'#f8ae69',food:'#e8c984',drink:'#84d9db',npc:'#c3b9df',home:'#93d1a6'}[v.kind];ellipse(c,px,py,3.8,3.8,clr,'#132f3f',1)}
 const [hx,hy]=pos(nightN(nightG.home));ellipse(c,hx,hy,5,5,'#98dfaf','#e3f5b2',1.5);txt(c,'1-36-10',hx+7,hy-8,10,'#b5efc2',850);
 const [px,py]=pos(nightPosition(n.mover));ellipse(c,px,py,6,6,'#ffdf84','#fff2c1',1.7);
 txt(c,'N ↑',x+w-12,y+46,12,'#b1cbc9',800,'right');txt(c,'Klikni na ulici',x+14,y+h-10,11,'#e9c67f',700);txt(c,'M · Skrýt',x+w-14,y+h-10,11,'#adbdc0',650,'right')
}
function nightHud(n){
 round(c,19,19,580,80,10,'#112838ed','#b0aa83',2);
 txt(c,'夜の東京  ·  Liják v Nishi-Sugamo',34,48,25,'#ffe4b2',900);
 txt(c,'西巣鴨 1-36-10  ·  Destined Bonds Haven',35,73,17,'#d7e6db',750);
 txt(c,'Ušli jste '+Math.round(n.walked)+' m · Úhyby '+n.nearMisses+' · Louže '+n.splashes,35,91,12,'#a9c5c6',650);
 const values=[['Tomáš · nálada',n.morale,'#d7a663'],['Ema · energie',n.energy,'#9cc78c'],['Eva · stres',n.stress,'#d58476'],['Sprint · síla',n.stamina,'#83cbdf']];
 let i=0;for(const [label,val,col] of values){const x=20+i*145;round(c,x,107,140,42,6,'#112839e8','#5f7c7d',1);txt(c,label,x+7,123,12,'#f4e3bf',750);txt(c,Math.round(val)+'%',x+133,123,12,'#f4e3bf',750,'right');round(c,x+8,132,124,8,4,'#314957',null);if(val>0)round(c,x+8,132,124*val/100,8,4,col,null);i++}
 const status=['beer','food','drink','map'].map((k,i)=>({text:['🍺 Pivo','🍙 Jídlo','🧃 Pití','Mapa'][i],done:k==='map'?n.hasMap:n.received[k]}));
 let x=20;for(const s of status){round(c,x,157,122,30,7,s.done?'#315f50ed':'#152b3de8',s.done?'#7ecd9f':'#708b8c',1.4);txt(c,(s.done?'✓ ':'')+s.text,x+61,178,14,s.done?'#c9efbc':'#f6dda4',800,'center');x+=128}
 const warn=n.bikeWarning,slip=n.stumble>0;
 if(warn||slip||n.gap>23||n.wait>0){
  const title=warn?'! POZOR · '+(warn.bike.kind==='delivery'?'ROZVOZ!':'KOLO!'):slip?'MOKRÁ DLAŽBA!':n.wait>0?'Výprava se schází':'Počkejte na ostatní!';
  const detail=warn?(typeof partyMode!=='undefined'&&partyMode?'Q/U · ÚHYB':'MEZERNÍK · ÚHYB'):slip?'Zpomalte, než se vzpamatují.':n.wait>0?'Síla se obnovuje.':'Zpomalte nebo použijte Počkat.';
  round(c,610,19,391,65,8,warn?'#7b3735ef':'#18394def',warn?'#ffd08a':'#93b7c8',2.2);
  txt(c,title,805,44,21,'#fff0c8',900,'center');txt(c,detail,805,66,14,'#f4e0bb',750,'center');
 }
 if(n.hint&&n.clock<n.hintUntil){round(c,20,197,545,47,7,'#102c3bee','#b6cba2',1.2);txt(c,'Místní: '+n.hint.replace(/^„|“$/g,'').slice(0,68),32,217,14,'#e6eac9',750);txt(c,n.hasMap?'Kompas na mapce ukazuje sever.':'Zkuste se zeptat na mapu čtvrti.',32,235,12,'#abc3c4',650)}
 if(n.hasMap&&n.showMap)nightMiniMap(n);
 // A world compass for isometric movement, distinct from the north-up map.
 round(c,W-106,H-111,86,86,43,'#102637bb','#8c9f9e',1.4);
 const cx=W-63,cy=H-68;
 line(c,[[cx-25,cy-13],[cx+25,cy+13]],'#88a8ac',1.6);line(c,[[cx-25,cy+13],[cx+25,cy-13]],'#88a8ac',1.6);
 txt(c,'S',cx+31,cy-13,13,'#ffe1a0',850,'center');txt(c,'J',cx-31,cy+19,13,'#b5c5c5',700,'center');txt(c,'V',cx+31,cy+21,13,'#b5c5c5',700,'center');txt(c,'Z',cx-31,cy-13,13,'#b5c5c5',700,'center');
}
function nightPuddle(n,p){
 const [x,y]=nightP(n,p),rx=p.radius*NightScale*1.6,ry=p.radius*NightScale*.68;
 if(x<-35||x>W+35||y<-25||y>H+25)return;
 ellipse(c,x,y,rx,ry,'#092c49b8','#6fb1cb99',1.25);
 ellipse(c,x-2,y-1,rx*.74,ry*.58,'#6d9fc327');
 line(c,[[x-rx*.6,y+ry*.16],[x+rx*.43,y+ry*.16]],'#a6e2eb7d',1.1);
 for(let i=0;i<2;i++){let u=(n.clock*.9+i*.5+nightRnd(p.id))%1;c.save();c.globalAlpha=(1-u)*.74;ellipse(c,x+rx*.22*(i?1:-1),y-ry*.12,Math.max(.5,rx*u*.65),Math.max(.5,ry*u*.7),null,'#b3ecf2',.85);c.restore()}
}
function nightBikeArt(n,b){
 const p=nightPosition(b.m),[x,y]=nightP(n,p),face=b.m.face,delivery=b.kind==='delivery';
 c.save();c.translate(x,y);c.scale(face,1);
 // Headlamp and wet spray.
 const beam=c.createLinearGradient(10,-10,58,-1);beam.addColorStop(0,'#ffecb274');beam.addColorStop(1,'#ffecb200');
 poly(c,[[13,-13],[72,-19],[72,10],[13,-7]],beam,null);
 ellipse(c,0,3,29,6,'#13283d88');
 for(const off of [-13,13]){ellipse(c,off,-7,8,8,'#172a36','#aec8c8',1.7);ellipse(c,off,-7,2,2,'#909e9f');for(let k=0;k<4;k++){const a=b.m.walk+k*Math.PI*.5;line(c,[[off,-7],[off+Math.cos(a)*7,-7+Math.sin(a)*7]],'#718991',.85)}}
 line(c,[[-13,-7],[-2,-21],[13,-7],[-13,-7],[0,-9],[-2,-21]],'#d09952',2.4);
 line(c,[[13,-7],[10,-24],[15,-24]],'#b6c7c7',2);
 line(c,[[-3,-21],[-9,-21]],'#192f3e',2.5);
 const coat=delivery?'#c2794b':'#8fc2ce',leg=Math.sin(b.m.walk*2);
 line(c,[[-3,-24],[3,-12+leg*4],[0,-8]],'#25384b',5);
 line(c,[[-3,-24],[-4,-13-leg*4],[0,-8]],'#44596b',5);
 line(c,[[-3,-24],[3,-35]],coat,11);line(c,[[2,-32],[8,-25],[12,-24]],coat,4);
 ellipse(c,4,-40,6.6,7.3,'#e3b699','#263141',1.2);
 ellipse(c,4,-44,8,4.7,delivery?'#ffe9b2':'#ba6961','#203543',1.4);line(c,[[1,-45],[8,-45]],'#e6dcb1',1.1);
 if(delivery){round(c,-24,-36,16,14,2,'#ab573e','#f2d594',1.2);txt(c,'配',-16,-26,9,'#feebbb',850,'center')}
 ellipse(c,17,-15,3.8,3.4,'#fff1c1');ellipse(c,-21,-14,2.4,2.4,'#e75c4d');
 for(let i=0;i<4;i++){const u=(n.clock*4+i*.25)%1;line(c,[[-22-u*24,-2+i*.9],[-24-u*35,-6+i*.8]],'#a3d8e869',1.5)}
 c.restore();
 if(!b.resolved&&nightDist(p,nightPosition(n.mover))<32){round(c,x-10,y-70,20,21,6,'#e8b465','#ffedb9',1.8);txt(c,'!',x,y-54,18,'#763e32',900,'center')}
}
function nightWaterFx(n,e){
 const [x,y]=nightP(n,e),a=nightClamp((n.clock-e.at)/(e.until-e.at),0,1);
 c.save();c.globalAlpha=1-a;
 if(e.kind==='splash'||e.kind==='steps'||e.kind==='bump'){
  const r=e.kind==='steps'?9:e.kind==='bump'?33:20;
  ellipse(c,x,y,Math.max(1,r*a),Math.max(.6,r*a*.36),null,'#b9ecf1',1.5);
  for(let i=0;i<9;i++){let angle=i*Math.PI*2/9+e.x*.04;const xx=x+Math.cos(angle)*r*a,yy=y+Math.sin(angle)*r*a*.4-17*Math.sin(a*Math.PI);line(c,[[xx,yy],[xx+Math.cos(angle)*3,yy-5]],'#b6e4ee',1.4)}
 }
 if(e.kind==='dodge'){ellipse(c,x,y,10+20*a,4+7*a,null,'#ffdda0',1.8);for(let i=0;i<3;i++)line(c,[[x-18-a*13,y-12-i*5],[x-8-a*12,y-12-i*5]],'#fbe5c0',1.6)}
 if(e.text){c.globalAlpha=Math.min(1,(1-a)*2);const word=e.text;round(c,x-word.length*3.8-7,y-59-a*16,word.length*7.6+14,21,4,e.kind==='bump'||e.kind==='splash'?'#365d78e8':'#224759e8','#a5d7d4',1.1);txt(c,word,x,y-44-a*16,12,'#ffedc5',900,'center')}
 c.restore()
}
function nightRain(n){
 // Real-time screen-space rain, independent of the camera zoom. Streaks
 // have two depths, diagonal wind, and a subtle blue storm veil.
 c.save();c.fillStyle='#26537116';c.fillRect(0,0,W,H);
 const clock=n.clock,wind=14+Math.sin(clock*.49)*4;
 for(let layer=0;layer<2;layer++){
  c.beginPath();const count=layer?165:420,speed=layer?980:690,alpha=layer?'#bddef090':'#91b9d459';
  for(let i=0;i<count;i++){
   const k=i+layer*523,phase=nightRnd(k+373),length=(layer?28:13)+nightRnd(k+2057)*(layer?26:16);
   const py=(nightRnd(k+137)*H+clock*speed*(.7+phase*.6))%(H+80)-40;
   const px=((nightRnd(k+201)*W+clock*(-130-wind*3)*(1+phase*.3))%(W+80)+W+80)%(W+80)-40;
   c.moveTo(px,py);c.lineTo(px-length*.43,py+length);
  }
  c.strokeStyle=alpha;c.lineWidth=layer?1.4:.75;c.stroke()
 }
 c.restore()
}
function drawIsoNight(n){
 if(n.phase==='intro'){if(art.night?.naturalWidth)c.drawImage(art.night,0,0,W,H);else printScene('tokyo');nightRain({clock:t});return}
 if(n.phase==='arrival'){if(art.haven?.naturalWidth)c.drawImage(art.haven,0,0,W,H);else printScene('tokyo');nightRain({clock:t});round(c,350,34,580,70,12,'#142d40eb','#edca80',3);txt(c,'ついに到着！ · Našli jsme domov!',640,78,32,'#ffe8b4',850,'center');return}
 // Zoom the complete world, not just street coordinates: roofs, people,
 // shadows and puddles are all enlarged equally. HUD and minimap stay crisp.
 c.save();c.translate(W*.5,H*.53);c.scale(NightZoom,NightZoom);c.translate(-W*.5,-H*.53);
 nightStreet(n);
 for(const p of n.puddles)nightPuddle(n,p);
 const objects=[];
 for(const b of n.buildings){const [x,y]=nightP(n,b);if(x>-170&&x<W+170&&y>-100&&y<H+175)objects.push({depth:nightDepth(b)+b.depth*.45,fn:()=>nightBuilding(n,b)})}
 for(const v of n.venues){
  const p=nightN(v.node);
  if(v.kind==='map')objects.push({depth:nightDepth(p),fn:()=>nightMapBoard(n,v)});
  if(v.kind==='npc')objects.push({depth:nightDepth(p),fn:()=>nightLocal(n,p,v.node,0,1,true)});
  if(v.kind==='drink'||v.kind==='food')objects.push({depth:nightDepth(p),fn:()=>nightVending(n,v)});
 }
 for(let k=0;k<nightG.nodes.length;k+=5){
  const q=nightN(k),a=nightN(q.links[0].to),dx=a.x-q.x,dy=a.y-q.y,d=Math.hypot(dx,dy),p={x:q.x+dy/d*6,y:q.y-dx/d*6};
  objects.push({depth:nightDepth(p),fn:()=>nightLamp(n,p,k)})
 }
 for(const b of n.bikes)objects.push({depth:nightDepth(nightPosition(b.m)),fn:()=>nightBikeArt(n,b)});
 for(const z of n.crowds){
  for(let i=0;i<z.count;i++){
   const p=z.trail[Math.min(z.trail.length-1,Math.floor(i/2)*15)]||nightPosition(z.m),off=(i%2===0?-1:1)*1.6,person={x:p.x+off,y:p.y-off};
   objects.push({depth:nightDepth(person),fn:()=>nightLocal(n,person,z.id*11+i,z.m.walk+i*1.1,z.m.face)})
  }
 }
 const lead=n.party[n.leader],order=[n.leader,...[0,1,3,4,2].filter(i=>i!==n.leader)];
 for(let j=0;j<order.length;j++){
  const i=order[j],p=n.party[i],q={x:p.x,y:p.y}; // small lateral stagger when the party bunches up
  if(j){const blend=nightClamp(1-nightDist(q,lead)/10,0,1),side=j%2?-1:1,off=side*(1.15+blend*(j<=2?4.7:8.7));q.x+=off+blend*(j>2?1.8:0);q.y-=off-blend*(j>2?1.8:0)}
  objects.push({depth:nightDepth(q)+.3,fn:()=>{const [x,y]=nightP(n,q);people[i].flip=p.face;
  const evade=n.dodge>0?Math.sin((1-n.dodge/NIGHT_ACTION.dodgeTime)*Math.PI):0;
  const wobble=n.stumble>0?Math.sin(n.clock*27+i)*Math.min(.18,n.stumble*.18):0;
  c.save();c.translate(x+evade*(j%2?-8:9),y-evade*(i===n.leader?13:7));c.rotate(wobble);
  drawPerson(c,people[i],0,0,people[i].scale*.34,p.walk,i===n.leader);c.restore();if(i===n.leader){round(c,x-32,y+7,64,17,5,'#ffe2a7','#263d49',1);txt(c,people[i].name,x,y+19,12,'#263b46',850,'center')}else if(nightDist(q,lead)>9)txt(c,people[i].name,x,y+14,11,'#ffe2b1',800,'center')}})
 }
 objects.sort((a,b)=>a.depth-b.depth);for(const o of objects)o.fn();
 if(n.target!==null){const [x,y]=nightP(n,nightN(n.target));ellipse(c,x,y,12+Math.sin(t*5)*2,6,'#ffcb7433','#ffd38b',1.8);line(c,[[x,y-6],[x,y-20]],'#ffda89',2);poly(c,[[x,y-20],[x+11,y-17],[x,y-13]],'#ffdd94',null)}
 for(const v of n.venues)nightMarker(n,v);
 if(n.effect&&n.clock<n.effect.until){const p=nightN(n.effect.node),[x,y]=nightP(n,p),s=(n.effect.until-n.clock),z=Math.min(1,s/3.5),icon={beer:'🍺',food:'🍙',drink:'🧃',map:'🗺',hint:'💡',confused:'?!'}[n.effect.kind]||'★';c.save();c.globalAlpha=Math.min(1,s);txt(c,icon,x,y-85-(1-z)*25,34,'#f9d99a',900,'center');for(let i=0;i<6;i++)txt(c,'✧',x+Math.cos(i*Math.PI/3+t*2)*36,y-77+Math.sin(i*Math.PI/3+t*2)*20,16,'#ffe1a4',850,'center');c.restore()}
 for(const e of n.actionFx)nightWaterFx(n,e);
 c.restore();
 nightRain(n);
 // Subtle night vignette: warm light pools stand out against ink-blue paper.
 const grad=c.createRadialGradient(W/2,H*.49,200,W/2,H*.49,W*.65);grad.addColorStop(0,'#07152200');grad.addColorStop(1,'#071522a0');c.fillStyle=grad;c.fillRect(0,0,W,H);
 nightHud(n);
}
