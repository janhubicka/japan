'use strict';
// Metric street graph; split real route centre-lines at shared junctions and
// into short, walkable links. Shops, residents and façades are fictional.
const nightDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const nightClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function nightSegment(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;
 const u=l?nightClamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1):0;
 return {x:a.x+dx*u,y:a.y+dy*u,u};
}
function makeNightGraph(routes=NIGHT_ROUTES){
 const nodes=[],raw=[],edges=[],seen=new Set();
 const convert=([lon,lat])=>({x:(lon-139.726)*90200,y:(35.741-lat)*111000});
 function node(p,tolerance=1.6){const i=nodes.findIndex(q=>nightDist(p,q)<tolerance);if(i>=0)return i;nodes.push({...p,links:[]});return nodes.length-1}
 const ids=routes.map(path=>path.map(p=>node(convert(p))));
 for(const path of ids)for(let i=1;i<path.length;i++)if(path[i-1]!==path[i])raw.push([path[i-1],path[i]]);
 // Insert genuine shared endpoints on overlapping route segments.
 const original=nodes.length;
 for(const [i,j] of raw){
  const a=nodes[i],b=nodes[j];const cuts=[{i,u:0},{i:j,u:1}];
  for(let k=0;k<original;k++)if(k!==i&&k!==j){const q=nightSegment(nodes[k],a,b);if(q.u>.015&&q.u<.985&&nightDist(q,nodes[k])<1.6)cuts.push({i:k,u:q.u})}
  cuts.sort((p,q)=>p.u-q.u);
  for(let k=1;k<cuts.length;k++){
   let x=cuts[k-1].i,y=cuts[k].i,len=nightDist(nodes[x],nodes[y]);const parts=Math.ceil(len/13);
   const p=nodes[x],q=nodes[y];let last=x;
   for(let z=1;z<=parts;z++){
    const next=z===parts?y:node({x:p.x+(q.x-p.x)*z/parts,y:p.y+(q.y-p.y)*z/parts},1.6);
    if(next===last)continue;const key=[Math.min(last,next),Math.max(last,next)].join(':');
    if(!seen.has(key)){seen.add(key);let d=nightDist(nodes[last],nodes[next]);edges.push({a:last,b:next,d});nodes[last].links.push({to:next,d});nodes[next].links.push({to:last,d})}
    last=next
   }
  }
 }
 return {nodes,edges,start:ids[0][0],home:ids[0].at(-1)};
}
function nightPaths(g,from,to=-1){
 const n=g.nodes.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),used=new Set();dist[from]=0;
 for(let i=0;i<n;i++){let at=-1;for(let j=0;j<n;j++)if(!used.has(j)&&(at<0||dist[j]<dist[at]))at=j;if(at<0||!isFinite(dist[at])||at===to)break;used.add(at);
 for(const l of g.nodes[at].links)if(dist[at]+l.d<dist[l.to]){dist[l.to]=dist[at]+l.d;prev[l.to]=at}}
 return {dist,prev};
}
function nightRoute(g,a,b){const {prev,dist}=nightPaths(g,a,b);if(!isFinite(dist[b]))return [];let p=[];for(let at=b;at!==a&&at>=0;at=prev[at])p.unshift(at);return p}
function nightVenues(g){
 const d=nightPaths(g,g.start).dist,home=nightPaths(g,g.home).dist,items=[];
 // Deliberately distribute resources on different streets, including detours.
 function pick(kind,name,target,score){
  let candidates=g.nodes.map((p,i)=>({i,s:Math.abs(d[i]-target)+(score?score(i):0)})).filter(({i})=>i!==g.start&&i!==g.home&&Number.isFinite(d[i])&&items.every(v=>nightDist(g.nodes[v.node],g.nodes[i])>34));
  candidates.sort((a,b)=>a.s-b.s);
  const v={kind,name,node:candidates[0].i,used:0};items.push(v);return v;
 }
 pick('drink','自動販売機 · Nápoje',65);
 pick('beer','居酒屋 · Izakaja',155,i=>Math.max(0,200-home[i])*.4);
 pick('food','自販機 · Teplé jídlo',225,i=>Math.max(0,90-g.nodes[i].y)*.45);
 pick('drink','自動販売機 · Nápoje',285,i=>Math.max(0,g.nodes[i].y+10)*.3);
 pick('beer','焼き鳥 · Izakaja',365,i=>Math.max(0,home[i]-160)*.4);
 pick('food','おにぎり · Automat',370,i=>Math.max(0,100-home[i])*.5);
 pick('npc','Pán s nákupem',110);
 pick('npc','Paní se psem',210);
 pick('npc','Student s telefonem',320);
 pick('npc','Cyklista',405);
 // The printed neighborhood map is a collectible on an early side street,
 // not automatic equipment. Keep it away from other interaction points.
 const main=new Set(nightRoute(g,g.start,g.home));
 const maps=g.nodes.map((p,i)=>({i,score:Math.abs(d[i]-92)+(main.has(i)?24:0)}))
  .filter(({i})=>d[i]>45&&d[i]<180&&i!==g.home&&items.every(v=>nightDist(g.nodes[v.node],g.nodes[i])>19));
 maps.sort((a,b)=>a.score-b.score);
 if(maps.length)items.push({kind:'map',name:'案内図 · Mapa čtvrti',node:maps[0].i,used:0});
 items.push({kind:'home',name:'西巣鴨 1-36-10',node:g.home,used:0});
 return items
}
function nightDirection(a,b){const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>Math.abs(dy)*1.5)return dx>0?'na východ':'na západ';if(Math.abs(dy)>Math.abs(dx)*1.5)return dy>0?'na jih':'na sever';return (dy>0?'na jiho':'na severo')+(dx>0?'východ':'západ')}
// Small, deterministic action state. All setbacks are temporary, so the
// family can always reach the accommodation even when tired or soaked.
const NIGHT_ACTION={dodgeCost:24,dodgeTime:.72,dodgeCooldown:.84,sprintDrain:22,recharge:15};
function nightActionState(){return {stamina:100,winded:false,dodge:0,dodgeCooldown:0,stumble:0,wait:0,sprinting:false,dodges:0,nearMisses:0,bumps:0,splashes:0,puddleId:null}}
function nightTryDodge(n){
 if(n.dodgeCooldown>0||n.stamina<NIGHT_ACTION.dodgeCost||n.wait>0)return false;
 n.stamina-=NIGHT_ACTION.dodgeCost;n.dodge=NIGHT_ACTION.dodgeTime;n.dodgeCooldown=NIGHT_ACTION.dodgeCooldown;n.stumble=0;n.avoid=0;
 n.stress=nightClamp(n.stress-12,0,100);n.dodges++;return true
}
function nightActionTick(n,dt,sprint,canMove){
 for(const k of ['dodge','dodgeCooldown','stumble','wait'])n[k]=Math.max(0,n[k]-dt);
 if(n.stamina<=2)n.winded=true;else if(n.stamina>=18)n.winded=false;
 n.sprinting=!!(sprint&&canMove&&!n.winded&&n.stamina>2&&n.wait<=0&&n.stumble<=0&&n.dodge<=0);
 const change=n.sprinting?-NIGHT_ACTION.sprintDrain:n.dodge>0?0:NIGHT_ACTION.recharge*(n.wait>0?1.8:1);
 n.stamina=nightClamp(n.stamina+dt*change,0,100);
 return n.sprinting
}
function nightBikeContact(n){
 if(n.dodge>0){n.nearMisses++;n.stress=nightClamp(n.stress-9,0,100);return 'dodge'}
 n.bumps++;n.stumble=Math.max(n.stumble,1.05);n.stress=nightClamp(n.stress+22,0,100);n.morale=nightClamp(n.morale-6,0,100);n.energy=nightClamp(n.energy-5,0,100);return 'bump'
}
function nightPuddleContact(n,puddle){
 if(!puddle){n.puddleId=null;return null}
 if(n.puddleId===puddle.id)return null;
 n.puddleId=puddle.id;
 if(n.dodge>0)return 'jump';
 n.splashes++;
 if(n.sprinting){n.stumble=Math.max(n.stumble,.7);n.stamina=nightClamp(n.stamina-12,0,100);n.stress=nightClamp(n.stress+7,0,100);return 'slip'}
 return 'splash'
}
function nightReady(n){return n.received.beer&&n.received.food&&n.received.drink}
if(typeof module!=='undefined')module.exports={makeNightGraph,nightPaths,nightRoute,nightVenues,nightDirection,nightDist,nightSegment,nightActionState,nightTryDodge,nightActionTick,nightBikeContact,nightPuddleContact,nightReady};
