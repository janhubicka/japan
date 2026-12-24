const fs=require('node:fs'),vm=require('node:vm');
const src=['night-map.js','night-model.js','night.js'].map(x=>fs.readFileSync('dist/'+x,'utf8')).join('\n');
const result=vm.runInNewContext(src+`
(()=>{
 const n=initialNight();n.phase='play';const g=nightG;
 const map=n.venues.find(v=>v.kind==='map'),distance=nightPaths(g,g.start).dist[map?.node];
 if(!map||distance<45||distance>180)throw Error('Missing reachable map board');
 const [hx,hy]=nightMapLayout().pos(nightN(g.home));
 if(n.hasMap||n.showMap||nightToggleMap(n)||nightMapTarget(n,hx,hy)!==null)throw Error('Map leaked at start');
 if(nightTakeMap(n,map)||n.hasMap)throw Error('Remote pickup allowed');
 const npc=n.venues.find(v=>v.kind==='npc');
 if(!nightMapHint(n,npc).includes('Mapa?'))throw Error('Map hint missing');
 // E can only collect after physically walking to the board.
 nightGoTo(n,map.node);
 for(let i=0;i<500&&n.mover.at!==map.node;i++)nightWalk(n.mover,2,()=>n.route.shift());
 if(n.mover.at!==map.node||nightClosest(n)!==map||!nightTakeMap(n,map))throw Error('Cannot collect map');
 if(!n.hasMap||!n.showMap||map.used!==1||nightTakeMap(n,map)||nightClosest(n)===map)throw Error('Map ownership broken');
 if(nightMapTarget(n,hx,hy)!==g.home)throw Error('Map cannot select lodging');
 nightGoTo(n,nightMapTarget(n,hx,hy));
 if(n.target!==g.home||n.route.at(-1)!==g.home)throw Error('Map route failed');
 if(!nightToggleMap(n)||n.showMap||nightMapTarget(n,hx,hy)!==null)throw Error('Hidden acquired map allowed click');
 if(!nightToggleMap(n)||!n.showMap)throw Error('Acquired map cannot reopen');
 const fresh=initialNight();
 if(fresh.hasMap||fresh.showMap)throw Error('Reset preserved collectible');
 return {distance:Math.round(distance),mapNode:map.node,homeRoute:n.route.length}
})()
`,{W:1280,H:720,toast(){},journeyControls(){}});
console.log('Map pickup, locked controls, hints and map navigation:',result);
