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
// Additional real Tokyo corridors, with intermediate stations omitted. Transfer
// complexes share schematic nodes. Cross-line switches are invented for play.
const EXTRA_NODES={
 kitasenju:['Kita-senju','北千住',795,123,0,-13],machiya:['Machiya','町屋',760,189,12,-13],
 oshiage:['Oshiage','押上',1125,345,0,-14],asakusa:['Asakusa','浅草',1007,354,0,-15],
 inari:['Inarichō','稲荷町',909,351,0,-13],asakusabashi:['Asakusabashi','浅草橋',920,451,0,-16],
 nihon:['Nihombashi','日本橋',912,514,0,-15],kayaba:['Kayabachō','茅場町',997,540,0,-13],
 ginza:['Ginza','銀座',678,537,-6,25],hibiya:['Hibiya','日比谷',627,574,0,24],
 kasumi:['Kasumigaseki','霞ケ関',577,512,0,-13],akasaka:['Akasaka-mitsuke','赤坂見附',477,490,-10,24],
 omote:['Omotesandō','表参道',358,467,0,-15],roppongi:['Roppongi','六本木',430,548,0,-13],
 otemachi:['Ōtemachi','大手町',731,442,0,-17],nezu:['Nezu','根津',708,323,0,-13],
 honkom:['Hon-komagome','本駒込',592,310,0,-13],korakuen:['Kōrakuen / Kasuga','後楽園・春日',620,448,-32,7],
 iidabashi:['Iidabashi','飯田橋',492,395,-12,-15],yotsuya:['Yotsuya','四ツ谷',395,424,0,-15],
 ochano:['Ochanomizu','御茶ノ水',700,387,0,-13],kudanshita:['Kudanshita','九段下',565,431,-5,-13],
 waseda:['Waseda','早稲田',397,340,0,-14],myoga:['Myōgadani','茗荷谷',478,285,0,-13],
 nakano:['Nakano','中野',120,337,0,-15],toshima:['Toshimaen','豊島園',158,173,0,-16],
 nerima:['Nerima','練馬',239,199,0,-16],higashinakano:['Higashi-nakano','東中野',192,369,0,22],
 higashishin:['Higashi-shinjuku','東新宿',351,365,0,-15],nagata:['Nagatachō','永田町',512,464,0,-13],
 ryogoku:['Ryōgoku','両国',1035,441,0,-15],kinshi:['Kinshichō','錦糸町',1140,465,0,-15],
 toyosu:['Toyosu','豊洲',1005,590,0,24],monzen:['Monzen-nakachō','門前仲町',1080,554,0,-13],
 shirokane:['Shirokane-takanawa','白金高輪',417,571,-20,-12],mita:['Mita','三田',609,608,0,24],
 akabane:['Akabane-iwabuchi','赤羽岩淵',595,96,0,-13],sumiyoshi:['Sumiyoshi','住吉',1140,535,0,25]
};
Object.assign(TOKYO_NODES,EXTRA_NODES);
Object.assign(TOKYO_NODES.kueno,{4:15,5:-13});
Object.assign(TOKYO_NODES.aki,{4:0,5:-21});
Object.assign(TOKYO_NODES.shibuya,{4:32,5:4});
Object.assign(TOKYO_NODES.shinagawa,{4:0,5:-16});
Object.assign(TOKYO_NODES.toyosu,{4:0,5:-13});
// A shared symbol for connected transfer complexes (not a physical junction).
TOKYO_LINES[0].routes.push(['taka','aoto','oshiage']);
TOKYO_LINES[2].routes.push(['kasuga','otemachi','hibiya','mita','shirokane','meguro']);
TOKYO_LINES[3].routes.push(['tabata','nnip','nip','ueno','aki','kanda','tokyo','yurakucho','shimbashi','hamamatsu','tamachi','shinagawa']);
TOKYO_LINES.push(
 {name:'Ginza',code:'G',color:'#f8a423',routes:[['asakusa','inari','ueno','kanda','nihon','ginza','shimbashi','akasaka','omote','shibuya']]},
 {name:'Marunouchi',code:'M',color:'#f45369',routes:[['ike','myoga','korakuen','ochano','otemachi','tokyo','ginza','kasumi','akasaka','yotsuya','shinjuku']]},
 {name:'Hibiya',code:'H',color:'#b6c1ca',routes:[['kitasenju','ueno','aki','kayaba','ginza','hibiya','kasumi','roppongi','ebisu']]},
 {name:'Chiyoda',code:'C',color:'#2ec5a0',routes:[['kitasenju','machiya','nnip','nezu','ochano','otemachi','hibiya','kasumi','omote','harajuku']]},
 {name:'Namboku',code:'N',color:'#38bfb8',routes:[['akabane','oji','koma','honkom','korakuen','iidabashi','yotsuya','nagata','shirokane','meguro']]},
 {name:'Tōzai',code:'T',color:'#42c9fc',routes:[['nakano','taka2','waseda','iidabashi','kudanshita','otemachi','nihon','kayaba','monzen']]},
 {name:'JR Chūō-Sōbu',code:'JB',color:'#efd24d',routes:[['nakano','higashinakano','shinjuku','yoyogi','yotsuya','iidabashi','ochano','aki','asakusabashi','ryogoku','kinshi']]},
 {name:'Toei Ōedo',code:'E',color:'#cc73b8',routes:[['toshima','nerima','higashinakano','shinjuku','yoyogi','roppongi','hamamatsu','monzen','ryogoku','asakusabashi','kasuga','iidabashi','higashishin','shinjuku']]},
 {name:'Toei Asakusa',code:'A',color:'#f47c6d',routes:[['oshiage','asakusa','asakusabashi','nihon','shimbashi','hamamatsu','mita']]},
 {name:'Hanzōmon',code:'Z',color:'#a58cf5',routes:[['shibuya','omote','nagata','kudanshita','otemachi','sumiyoshi','kinshi','oshiage']]},
 {name:'Yūrakuchō',code:'Y',color:'#cbab77',routes:[['ike','iidabashi','nagata','yurakucho','toyosu']]}
);
TOKYO_LINES.slice(0,4).forEach((l,i)=>l.code=['KS','JY','I','JK'][i]);
// These shared city switches are automatic until a player manually overrides them.
const CITY_SWITCHES={ueno:['AUTO','kanda','aki'],otemachi:['AUTO','tokyo','hibiya'],iidabashi:['AUTO','kudanshita','ochano'],aki:['AUTO','kayaba','asakusabashi']};
const traffic=(name,route,delay,speed,color)=>({name,route,delay,speed,color});
const CITY_TRAFFIC=[
 traffic('Ginza 01',['asakusa','inari','ueno','kanda','nihon','ginza','shimbashi','akasaka','omote','shibuya'],.3,1.8,'#f8a423'),
 traffic('Marunouchi 14',['ike','myoga','korakuen','ochano','otemachi','tokyo','ginza','kasumi','akasaka','yotsuya','shinjuku'],1.6,1.9,'#f45369'),
 traffic('Tōzai 12',['nakano','taka2','waseda','iidabashi','kudanshita','otemachi','nihon','kayaba','monzen'],0,1.7,'#42c9fc'),
 traffic('Chūō-Sōbu 07',['shinjuku','yoyogi','yotsuya','iidabashi','ochano','aki','asakusabashi','ryogoku','kinshi'],5.0,2.1,'#efd24d'),
 traffic('Hibiya 03',['kitasenju','ueno','aki','kayaba','ginza','hibiya','kasumi','roppongi','ebisu'],7.0,1.75,'#b6c1ca'),
 traffic('Chiyoda 22',['kitasenju','machiya','nnip','nezu','ochano','otemachi','hibiya','kasumi','omote','harajuku'],8.5,2.2,'#2ec5a0'),
 traffic('Namboku 05',['akabane','oji','koma','honkom','korakuen','iidabashi','yotsuya','nagata','shirokane','meguro'],2.4,1.95,'#38bfb8'),
 traffic('Asakusa 09',['oshiage','asakusa','asakusabashi','nihon','shimbashi','hamamatsu','mita'],3.2,1.8,'#f47c6d'),
 traffic('Yūrakuchō 18',['toyosu','yurakucho','nagata','iidabashi','ike'],1.0,2.0,'#cbab77'),
 traffic('Ōedo 11',['toshima','nerima','higashinakano','shinjuku','yoyogi','roppongi','hamamatsu','monzen','ryogoku','asakusabashi','kasuga','iidabashi'],4.8,1.8,'#cc73b8')
];
const RAIL_LEVELS=[
 {title:'Keisei Skyliner',color:'#5aaade',route:['nrt1','nrt2','yukawa','chiba','shin','taka','aoto','nip'],switches:{nrt2:['knarita','yukawa'],taka:['aoto','shiba'],aoto:['oshiage','nip'],nip:['kueno','STOP']},traffic:[{name:'Access Express',route:['taka','shin','chiba','yukawa','nrt2','nrt1'],delay:1.6,speed:2.55},{name:'Keisei local',route:['chiba','shin','taka','aoto','nip','kueno'],delay:0,speed:2.9},{name:'Access 03',route:['nip','aoto','taka','shin','chiba','yukawa','nrt2','nrt1'],delay:18,speed:2.6},traffic('Keisei Oshiage',['shin','taka','aoto','oshiage'],28,2.4,'#227cb3')],budget:76,passengers:2},
 {title:'JR Yamanote · JY',color:'#8dc44b',route:['nip','nnip','tabata','koma','sugamo'],switches:{nip:['ugui','nnip'],tabata:['oji','koma'],sugamo:['otsuka','STOP']},traffic:[{name:'Yamanote 02',route:['tabata','nnip','nip','ugui'],delay:.8,speed:2.5},{name:'Yamanote 05',route:['sugamo','koma','tabata','nnip','nip'],delay:2.5,speed:2.35},{name:'JR local',route:['nnip','tabata','koma','sugamo','otsuka','ike'],delay:0,speed:2.8},{name:'Yamanote 08',route:['otsuka','sugamo','koma','tabata','nnip','nip'],delay:12.5,speed:2.4},traffic('Keihin-Tōhoku 04',['nnip','tabata','oji'],16,2.2,'#60b6ce')],budget:48,passengers:1},
 {title:'Toei Mita · I',color:'#5d9ef2',route:['sugamo','nishi'],switches:{sugamo:['sengoku','nishi'],nishi:['itabashi','STOP']},traffic:[{name:'Mita 02',route:['nishi','sugamo','sengoku','hakusan'],delay:0,speed:3.3},{name:'Mita 04',route:['itabashi','nishi','sugamo','sengoku'],delay:3.1,speed:3.1},{name:'Mita 06',route:['itabashi','nishi','sugamo','sengoku'],delay:10.0,speed:2.9},traffic('Mita 17',['sengoku','sugamo','nishi','itabashi'],6.0,2.1,'#5d9ef2')],budget:32,passengers:1}
];
RAIL_LEVELS.forEach((cfg,i)=>{
 cfg.switches={...cfg.switches,...CITY_SWITCHES};
 cfg.traffic=[...cfg.traffic,...CITY_TRAFFIC,...CITY_TRAFFIC.slice(0,5).map((v,k)=>({...v,name:v.name.split(' ')[0]+' '+(31+k),delay:v.delay+25+i*2}))];
});
const RAIL_JOKES={
 delay:['Vlak má zpoždění 2 sekundy. Omluva trvá 8 minut.','Cestující dostávají potvrzení o zpoždění delší než jejich jízdenka.','Přednosta stanice se omlouvá i hodinkám.','Hugo: „Takhle by se u nás omlouvali za celý rok!“','Tři zaměstnanci se uklánějí. Čtvrtý se omlouvá za jejich zpoždění.'],
 diversion:['Cestující chtěli do práce. Dostali neplánovaný výlet za ramenem.','Strojvedoucí se omlouvá mapě. Mapa se neomlouvá.','Přednosta přebíhá na jiné nástupiště. S cedulí „Přesně podle plánu“!','Eva: „Výlet je zdarma? Aha, to není výlet.“','Rozhlas: Děkujeme za použití překvapivé trasy.'],
 route:['Honza: „Tohle opravdu není ta stanice. Ani přibližně.“','Tomáš: „Můžeme se odtud vrátit na pivo?“'],
 crash:['Zaměstnanci se omlouvají oběma vlakům, cestujícím i oběma jízdním řádům.','Dva vláčky si daly pusu. Přednosta právě trhá diplom za přesnost.'],
 timeout:['Přednosta se omlouvá za čekání. Pak se omlouvá, že omluva trvala dlouho.']
};
function newRail(level){
 const cfg=RAIL_LEVELS[level],trains=[];
 for(let i=0;i<cfg.passengers;i++)trains.push({id:'P'+i, name:level===0?(i===0?'Eva, Ema, Hugo':'Honza, Tomáš'):'Celá výprava',player:true,at:cfg.route[0],next:null,progress:0,dwell:i?5.0:1.4,hold:true,done:false,index:0,speed:2.05,blocked:0});
 cfg.traffic.forEach((v,i)=>trains.push({id:'A'+i,name:v.name,player:false,path:v.route,at:v.route[0],next:null,progress:0,dwell:v.delay,hold:false,done:false,index:0,speed:v.speed,color:v.color||cfg.color,blocked:0}));
 return {level,trains,switches:Object.fromEntries(Object.keys(cfg.switches).map(k=>[k,k==='aoto'||k==='tabata'?1:0])),time:0,run:false,fault:null,complete:false,reliability:100,delays:0,diversions:0,crashes:0,events:[],history:[],lastSwitch:null};
}
function railCorrect(rail,tr){
 return (tr.player?RAIL_LEVELS[rail.level].route[tr.index+1]:tr.path[tr.index+1])||'STOP';
}
function railNext(rail,tr){
 const cfg=RAIL_LEVELS[rail.level],choices=cfg.switches[tr.at],expected=railCorrect(rail,tr);
 // Other trains use the same points only when their scheduled direction leads
 // through those points. Trains travelling another direction do not turn back.
 if(choices&&(tr.player||expected!=='STOP'&&choices.includes(expected))){const selected=choices[rail.switches[tr.at]];return selected==='AUTO'?expected:selected;}
 return expected;
}
function railOccupied(rail,a,b,skip){
 return rail.trains.find(tr=>tr!==skip&&!tr.done&&tr.next&&((tr.at===a&&tr.next===b)||(tr.at===b&&tr.next===a)));
}
function railSignal(rail,tr){
 if(tr.done)return 'arrived';
 if(tr.next)return tr.hold?'holding':'moving';
 const next=railNext(rail,tr);
 return next!=='STOP'&&railOccupied(rail,tr.at,next,tr)?'red':tr.hold||next==='STOP'&&!tr.player&&railCorrect(rail,tr)!=='STOP'?'holding':'green'
}
function railIncident(r,kind,tr,at,other=null){
 const penalty={delay:3,diversion:12,route:16,crash:35,timeout:15}[kind];
 if(kind==='delay')r.delays++;
 if(kind==='diversion'||kind==='route')r.diversions++;
 if(kind==='crash')r.crashes++;
 r.reliability=Math.max(0,r.reliability-penalty);
 const texts=RAIL_JOKES[kind],event={kind,train:tr?.name||'Výprava',at,other:other?.name,number:r.history.length+1,time:r.time,joke:texts[r.history.length%texts.length]};
 r.history.push(event);r.events.push(event);
 return event
}
function railFail(r,kind,tr,at,other=null){
 if(r.fault)return;
 const e=railIncident(r,kind,tr,at,other);
 r.fault={kind,train:e.train,at,other:e.other};
}
function railBlocked(r,tr,dt){
 tr.blocked+=dt;
 if(tr.blocked>=(tr.player?3.8:2.25)&&!tr.delayReported){tr.delayReported=true;railIncident(r,'delay',tr,tr.at)}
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
     if(RAIL_LEVELS[rail.level].route[tr.index]!==tr.at){railFail(rail,'route',tr,tr.at);return}
     tr.dwell=1.75;
    }else if(tr.diverted){
     // Wrong-platform train stops and is taken out of service for recovery.
     // Keep its marker visible briefly so the mistaken branch is apparent.
     tr.done=true;tr.retiredAt=rail.time;
    }else tr.dwell=.36;
   }
   continue
  }
  tr.dwell=Math.max(0,tr.dwell-dt);
  if(tr.dwell>0)continue;
  if(tr.hold){railBlocked(rail,tr,dt);continue}
  const next=railNext(rail,tr),expected=railCorrect(rail,tr),wrong=next!==expected;
  if(next==='STOP'){
   if(wrong){railBlocked(rail,tr,dt);continue}
   tr.done=true;continue
  }
  const conflict=railOccupied(rail,tr.at,next,tr);
  if(conflict){
   // Correctly routed automatic trains brake; a misrouted train or a player
   // overriding a signal can cause a comic emergency collision.
   if(tr.player||wrong){railFail(rail,'crash',tr,tr.at,conflict);return}
   railBlocked(rail,tr,dt);continue
  }
  tr.blocked=0;tr.delayReported=false;
  if(!tr.player&&wrong){tr.diverted=true;railIncident(rail,'diversion',tr,next)}
  tr.next=next;tr.progress=0;
 }
 rail.complete=rail.trains.filter(x=>x.player).every(x=>x.done);
 if(!rail.complete&&rail.time>RAIL_LEVELS[rail.level].budget)railFail(rail,'timeout',null,RAIL_LEVELS[rail.level].route[0]);
}
if(typeof module!=='undefined')module.exports={TOKYO_NODES,TOKYO_LINES,RAIL_LEVELS,newRail,railNext,railCorrect,railOccupied,railSignal,railTick,railFail};
