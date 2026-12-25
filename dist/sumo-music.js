'use strict';
// Independently composed instrumental scene tracks. A failed or blocked playback
// leaves the existing music engine audible instead of silencing the game.
const sumoMusic=(()=>{
 let track=null,name='',ready=false,failed=false,retry=0;
 function sync(){
  if(typeof Audio==='undefined')return false;
  const target=S.stage===9||S.stage===10?'restaurant':S.stage===11?'sumo':'';
  if(target!==name){if(track){track.pause();track.src=''}name=target;track=null;ready=false;failed=false;retry=0;
   if(name){track=new Audio('music/'+name+'.mp3');track.loop=true;track.preload='auto';track.volume=.41;const a=track;
    a.addEventListener('playing',()=>{if(track===a)ready=true});
    a.addEventListener('error',()=>{if(track===a){failed=true;ready=false}});
   }
  }
  if(!track||failed)return false;
  if(!sound||S.rhythmQuiet||S.atmFightMusic){track.pause();return false}
  if(track.paused&&performance.now()>=retry){const a=track;retry=performance.now()+1200;a.play().catch(()=>{if(a===track)ready=false})}
  return ready&&!track.paused
 }
 return {sync}
})();
