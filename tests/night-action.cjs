const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=['night-map.js','night-model.js','night.js'].map(x=>fs.readFileSync('dist/'+x,'utf8')).join('\n');
const result=vm.runInNewContext(src+`
(()=>{
 const g=nightG,n=initialNight();n.phase='play';const p=nightN(g.start);
 // Zoom is exact in both directions, including at the edges of the camera.
 if(NightZoom!==1.8)throw Error('Zoom');
 for(const q of g.nodes){const [x,y]=nightScreen(n,q),r=nightWorld(n,x,y);if(nightDist(q,r)>.00001)throw Error('Zoom pointer mismatch')}
 if(n.puddles.length<20||n.crowds.length<14)throw Error('Too few obstacles');
 // Actual action model: boost then recharge, dodge immunity, a single splash
 // per puddle, then ordinary walking can resume.
 for(let i=0;i<80;i++)nightActionTick(n,.05,true,true);
 if(n.stamina>=20||!n.sprinting)throw Error('Sprint drain missing');
 for(let i=0;i<100;i++)nightActionTick(n,.05,false,false);
 if(n.stamina<60)throw Error('Sprint recharge missing');
 n.stamina=100;let stress=n.stress;if(!nightTryDodge(n)||n.dodge<=0||n.stamina>=100||nightTryDodge(n))throw Error('Dodge timing');
 if(nightBikeContact(n)!=='dodge'||n.bumps!==0||n.nearMisses!==1)throw Error('Dodge contact');
 for(let i=0;i<30;i++)nightActionTick(n,.05,false,false);
 if(nightBikeContact(n)!=='bump'||n.bumps!==1||n.stumble<=0||n.stress<=stress)throw Error('Bike collision');
 for(let i=0;i<40;i++)nightActionTick(n,.05,false,false);
 n.sprinting=true;let puddle={id:1};
 if(nightPuddleContact(n,puddle)!=='slip'||nightPuddleContact(n,puddle)!==null)throw Error('Repeated puddle hit');
 nightPuddleContact(n,null);n.sprinting=false;
 if(nightPuddleContact(n,puddle)!=='splash')throw Error('Ordinary walking splash');
 // Actual bike update must spawn on a reachable node, follow the graph,
 // resolve both successful dodges and missed ones exactly once.
 for(const evade of [false,true]){
  const m=initialNight();m.phase='play';const from=g.nodes[g.start].links[0].to;
  const bike={id:1,m:nightMover(from),route:[g.start],speed:18,life:8,previous:-1,resolved:false,kind:'bike'};
  m.bikes=[bike];
  for(let i=0;i<120&&!bike.resolved;i++){m.clock+=1/60;if(evade&&nightDist(nightPosition(bike.m),p)<11&&m.dodge<=0)nightTryDodge(m);nightActionTick(m,1/60,false,false);nightBikeTick(m,1/60,p,p,null,0)}
  if(!bike.resolved||(evade?m.nearMisses!==1:m.bumps!==1))throw Error('Bike path collision '+evade);
 }
 const w=initialNight();w.phase='play';const objectives=['drink','beer','food'].map(k=>w.venues.find(v=>v.kind===k)).concat(w.venues.find(v=>v.kind==='home'));
 let ticks=0;
 for(const v of objectives){
  // A cautious player can reach all supply stops and home even with weather,
  // crowds, and repeated cyclists; reselect destinations after interruptions.
  for(let i=0;i<6500&&nightDist(nightPosition(w.mover),nightN(v.node))>1;i++){
   if(w.bikeWarning?.distance<11&&w.dodge<=0)nightTryDodge(w);
   if(w.target===null&&w.avoid<=0)nightGoTo(w,v.node);
   if(w.gap>29)nightKeys.delete('shift');else if(w.stamina>70&&i%160<70)nightKeys.add('shift');else nightKeys.delete('shift');
   tickIsoNight(w,1/30);ticks++;
   if(!Number.isFinite(w.stamina)||w.stamina<0||w.stamina>100||w.stress<0||w.stress>100)throw Error('Invalid meter');
  }
  if(nightDist(nightPosition(w.mover),nightN(v.node))>1)throw Error('Cannot reach '+v.kind);
  if(v.kind!=='home'){w.received[v.kind]=true;if(v.kind==='beer')w.morale=90;else if(v.kind==='drink')w.energy=95;else{w.morale=100;w.energy=100}}
 }
 nightKeys.clear();
 if(!nightReady(w)||w.bikeSerial<3||w.walked<400)throw Error('Missing objectives or encounters');
 return {puddles:n.puddles.length,crowds:n.crowds.length,bikes:w.bikeSerial,nearMisses:w.nearMisses,bumps:w.bumps,splashes:w.splashes,seconds:Math.round(ticks/30)}
})()
`,{W:1280,H:720,active:0,people:[{name:'Honza'}],$:()=>({open:false,classList:{contains:()=>true}}),speak(){},toast(){}});
console.log('Rain, zoom, dodge, stamina, collisions, and full walk route:',result);
