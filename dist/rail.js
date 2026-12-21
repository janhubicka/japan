'use strict';
// Diagrammatic (not to scale) representation of real station topology.
// A single shared block per edge is a fictional dispatcher game mechanic,
// NOT a representation of Japanese railway signalling or operation.
const TOKYO_NODES={
 nrt1:['Narita T1','成田空港',1190,135,0,-18],nrt2:['Narita T2·3','空港第2ビル',1100,135,0,29],
 yukawa:['Narita Yukawa','成田湯川',1010,95,0,-18],chiba:['Chiba New Town','千葉NT中央',920,95,0,-18],
 shin:['Shin-Kamagaya','新鎌ヶ谷',880,157,0,28],taka:['Keisei-Takasago','京成高砂',975,238,0,-18],
 aoto:['Aoto','青砥',905,290,25,30],knarita:['Keisei-Narita','京成成田',1135,223,12,24],
 shiba:['Shibamata','柴又',1140,300,0,-18],nip:['Nippori','日暮里',795,330,37,29],kueno:['Keisei-Ueno','京成上野',941,414,10,26],
 nnip:['Nishi-Nippori','西日暮里',728,264,31,-17],tabata:['Tabata','田端',654,220,4,-21],
 koma:['Komagome','駒込',567,203,0,-22],sugamo:['Sugamo','巣鴨',474,224,-5,-25],otsuka:['Ōtsuka','大塚',383,266,-6,-20],
 ike:['Ikebukuro','池袋',288,323,-7,-22],mejiro:['Mejiro','目白',261,385,-28,6],
 taka2:['Takadanobaba','高田馬場',261,438,-44,7],shinoku:['Shin-Ōkubo','新大久保',290,490,-67,7],
 shinjuku:['Shinjuku','新宿',337,542,-53,7],yoyogi:['Yoyogi','代々木',395,579,-36,23],
 harajuku:['Harajuku','原宿',455,602,-8,26],shibuya:['Shibuya','渋谷',524,617,0,28],
 ebisu:['Ebisu','恵比寿',590,617,0,28],meguro:['Meguro','目黒',653,602,0,26],
 gotanda:['Gotanda','五反田',710,577,0,26],osaki:['Ōsaki','大崎',765,543,13,28],
 shinagawa:['Shinagawa','品川',817,495,55,7],takanawa:['Takanawa Gateway','高輪ゲートウェイ',840,468,68,4],
 tamachi:['Tamachi','田町',852,431,48,-1],hamamatsu:['Hamamatsuchō','浜松町',857,396,80,5],
 shimbashi:['Shimbashi','新橋',835,371,47,1],yurakucho:['Yūrakuchō','有楽町',809,342,59,3],
 tokyo:['Tokyo','東京',771,371,-42,6],kanda:['Kanda','神田',733,388,-36,8],
 aki:['Akihabara','秋葉原',700,364,-47,-3],okachi:['Okachimachi','御徒町',711,334,-59,-6],
 ueno:['Ueno','上野',748,315,-61,7],ugui:['Uguisudani','鶯谷',762,294,-19,-15],
 oji:['Ōji','王子',690,118,0,-18],nishi:['Nishi-Sugamo','西巣鴨',397,136,8,-20],
 itabashi:['Shin-Itabashi','新板橋',311,82,-23,-18],itabashik:['Itabashi-kuyakushomae','板橋区役所前',202,82,-13,28],
 sengoku:['Sengoku','千石',492,329,-40,6],hakusan:['Hakusan','白山',545,392,-43,6],kasuga:['Kasuga','春日',620,448,-32,7]
};
const TOKYO_LINES=[
 {name:'Skyliner / Narita Sky Access',color:'#227cb3',routes:[['nrt1','nrt2','yukawa','chiba','shin','taka','aoto','nip','kueno'],['nrt2','knarita'],['taka','shiba']]},
 {name:'JR Yamanote',color:'#80b642',routes:[['nip','nnip','tabata','koma','sugamo','otsuka','ike','mejiro','taka2','shinoku','shinjuku','yoyogi','harajuku','shibuya','ebisu','meguro','gotanda','osaki','shinagawa','takanawa','tamachi','hamamatsu','shimbashi','yurakucho','tokyo','kanda','aki','okachi','ueno','ugui','nip']]},
 {name:'Toei Mita',color:'#3767bc',routes:[['itabashik','itabashi','nishi','sugamo','sengoku','hakusan','kasuga']]},
 {name:'JR Keihin-Tōhoku',color:'#60b6ce',routes:[['tabata','oji']]}
];
// Distribute the complete Yamanote loop in railway-diagram order. This avoids
// confusing geographic overlap at Tokyo/Ueno while retaining the actual links.
const loop=TOKYO_LINES[1].routes[0].slice(0,-1);
loop.forEach((id,i)=>{
 const angle=(-43-360*i/loop.length)*Math.PI/180;
 const n=TOKYO_NODES[id],x=545+285*Math.cos(angle),y=418+195*Math.sin(angle);
 n[2]=Math.round(x);n[3]=Math.round(y);
 n[4]=Math.round(Math.cos(angle)*42);n[5]=Math.round(Math.sin(angle)*24+6);
});
// Space the stations crucial to the interchange puzzles.
Object.assign(TOKYO_NODES.nip,{4:57,5:-20});
Object.assign(TOKYO_NODES.nnip,{4:3,5:46});
Object.assign(TOKYO_NODES.tabata,{4:0,5:-48});
Object.assign(TOKYO_NODES.koma,{4:0,5:43});
Object.assign(TOKYO_NODES.sugamo,{4:-5,5:-48});
Object.assign(TOKYO_NODES.yukawa,{4:0,5:28});
Object.assign(TOKYO_NODES.itabashi,{4:-23,5:27});
const RAIL_LEVELS=[
 {title:'Keisei Skyliner',color:'#5aaade',route:['nrt1','nrt2','yukawa','chiba','shin','taka','aoto','nip'],switches:{nrt2:['knarita','yukawa'],taka:['aoto','shiba'],nip:['kueno','STOP']},traffic:[{name:'Access Express',route:['taka','shin','chiba','yukawa','nrt2','nrt1'],delay:1.6,speed:2.55},{name:'Keisei local',route:['chiba','shin','taka','aoto','nip','kueno'],delay:0,speed:2.9},{name:'Access 03',route:['nip','aoto','taka','shin','chiba','yukawa','nrt2','nrt1'],delay:18,speed:2.6}],budget:60,passengers:2},
 {title:'JR Yamanote · JY',color:'#8dc44b',route:['nip','nnip','tabata','koma','sugamo'],switches:{nip:['ugui','nnip'],tabata:['oji','koma'],sugamo:['otsuka','STOP']},traffic:[{name:'Yamanote 02',route:['tabata','nnip','nip','ugui'],delay:.8,speed:2.5},{name:'Yamanote 05',route:['sugamo','koma','tabata','nnip','nip'],delay:2.5,speed:2.35},{name:'JR local',route:['nnip','tabata','koma','sugamo','otsuka','ike'],delay:0,speed:2.8},{name:'Yamanote 08',route:['otsuka','sugamo','koma','tabata','nnip','nip'],delay:12.5,speed:2.4}],budget:38,passengers:1},
 {title:'Toei Mita · I',color:'#5d9ef2',route:['sugamo','nishi'],switches:{sugamo:['sengoku','nishi'],nishi:['itabashi','STOP']},traffic:[{name:'Mita 02',route:['nishi','sugamo','sengoku','hakusan'],delay:0,speed:3.3},{name:'Mita 04',route:['itabashi','nishi','sugamo','sengoku'],delay:3.1,speed:3.1},{name:'Mita 06',route:['itabashi','nishi','sugamo','sengoku'],delay:10.0,speed:2.9}],budget:23,passengers:1}
];
function newRail(level){
 const cfg=RAIL_LEVELS[level],trains=[];
 for(let i=0;i<cfg.passengers;i++)trains.push({id:'P'+i, name:level===0?(i===0?'Eva, Ema, Hugo':'Honza, Tomáš'):'Celá výprava',player:true,at:cfg.route[0],next:null,progress:0,dwell:i?5.0:1.4,hold:true,done:false,index:0,speed:2.05});
 cfg.traffic.forEach((v,i)=>trains.push({id:'A'+i,name:v.name,player:false,path:v.route,at:v.route[0],next:null,progress:0,dwell:v.delay,hold:false,done:false,index:0,speed:v.speed}));
 return {level,trains,switches:Object.fromEntries(Object.keys(cfg.switches).map(k=>[k,0])),time:0,run:false,fault:null,complete:false};
}
function railNext(rail,tr){
 if(!tr.player)return tr.path[tr.index+1]||'STOP';
 const cfg=RAIL_LEVELS[rail.level],choices=cfg.switches[tr.at];
 if(choices)return choices[rail.switches[tr.at]];
 return cfg.route[cfg.route.indexOf(tr.at)+1]||'STOP'
}
function railCorrect(rail,tr){
 const route=RAIL_LEVELS[rail.level].route,idx=route.indexOf(tr.at);
 return route[idx+1]||'STOP'
}
function railOccupied(rail,a,b,skip){
 return rail.trains.find(tr=>tr!==skip&&!tr.done&&tr.next&&((tr.at===a&&tr.next===b)||(tr.at===b&&tr.next===a)));
}
function railSignal(rail,tr){
 if(tr.done)return 'arrived';
 if(tr.next)return tr.hold?'holding':'moving';
 const next=railNext(rail,tr);
 return next!=='STOP'&&railOccupied(rail,tr.at,next,tr)?'red':tr.hold?'holding':'green'
}
function railTick(rail,dt){
 if(!rail.run||rail.fault||rail.complete)return;
 rail.time+=dt;
 for(const tr of rail.trains){
  if(tr.done)continue;
  if(tr.next){
   tr.progress+=dt/tr.speed;
   if(tr.progress>=1){
    const from=tr.at;tr.at=tr.next;tr.next=null;tr.progress=0;tr.index++;
    if(tr.player){
     if(!RAIL_LEVELS[rail.level].route.includes(tr.at)){rail.fault={kind:'route',train:tr.name,at:tr.at};return}
     tr.dwell=2.15;
    }else tr.dwell=.42;
   }
   continue
  }
  tr.dwell=Math.max(0,tr.dwell-dt);
  if(tr.dwell>0||tr.hold)continue;
  const next=railNext(rail,tr);
  if(next==='STOP'){tr.done=true;continue}
  const conflict=railOccupied(rail,tr.at,next,tr);
  if(conflict){
   if(tr.player){rail.fault={kind:'signal',train:tr.name,other:conflict.name,at:tr.at};return}
   // Background trains respect the simulator's occupancy signals.
   continue
  }
  tr.next=next;tr.progress=0;
 }
 rail.complete=rail.trains.filter(x=>x.player).every(x=>x.done);
}
if(typeof module!=='undefined')module.exports={TOKYO_NODES,TOKYO_LINES,RAIL_LEVELS,newRail,railNext,railCorrect,railOccupied,railSignal,railTick};
