const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=['night-map.js','night-model.js','night.js'].map(x=>fs.readFileSync('dist/'+x,'utf8')).join('\n');
const result=vm.runInNewContext(src+`
(()=>{
 const g=nightG,n=initialNight(),d=nightPaths(g,g.start).dist;
 if(d.some(v=>!Number.isFinite(v)))throw Error('Disconnected streets');
 if(d[g.home]<420||d[g.home]>450)throw Error('Real route length changed');
 if(g.edges.length-g.nodes.length+1<3)throw Error('No alternative routes');
 if(n.buildings.length<100)throw Error('Missing city scenery');
 for(const v of n.venues){
  if(!Number.isFinite(d[v.node]))throw Error('Unreachable venue');
  nightGoTo(n,v.node);
  let move=0;
  for(let i=0;i<2000&&nightDist(nightPosition(n.mover),nightN(v.node))>.001;i++){
   move+=nightWalk(n.mover,2,()=>n.route.shift(),i=>n.visited.add(i));
  }
  if(nightDist(nightPosition(n.mover),nightN(v.node))>.01)throw Error('Click navigation failed '+v.name);
  if(['beer','food','drink'].includes(v.kind))n.received[v.kind]=true;
 }
 if(!nightReady(n))throw Error('Collection goals failed');
 n.received.food=false;if(nightReady(n))throw Error('Missing food should prevent finish');
 const m=nightMover(g.start),next=g.nodes[g.start].links[0].to;
 nightWalk(m,1,()=>next);const before=nightPosition(m);nightReverse(m);if(nightDist(before,nightPosition(m))>.00001)throw Error('Reverse jumped');
 return {nodes:g.nodes.length,edges:g.edges.length,meters:d[g.home],venues:n.venues.length,buildings:n.buildings.length}
})()
`);
console.log('Night graph and navigation:',result);
