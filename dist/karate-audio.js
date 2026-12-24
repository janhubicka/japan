'use strict';
// Generated original recordings. Game logic emits cues, not synthesized audio.
const karateAudio=(()=>{
 const cues=['punch','kick','block','whoosh','charge','coins','receipt','special','rage','surrender'];
 const pools=new Map();
 let track=null,duel=null,enabled=false,playing=false,attempt=0;
 function make(name,volume){
  const a=new Audio('karate/'+name+'.mp3');
  a.preload='auto';a.volume=volume;
  return a
 }
 function prepare(){
  if(track)return;
  track=make('battle',.43);track.loop=true;track.id='karate-track';track.hidden=true;
  document.body.append(track);
  for(const name of cues)pools.set(name,[make(name,.66),make(name,.66)])
 }
 function rewind(a){a.pause();try{a.currentTime=0}catch(_){}}
 function clearEffects(){for(const pool of pools.values())for(const a of pool)rewind(a)}
 function pauseTrack(reset=false){
  if(!track)return;
  if(playing||!track.paused){++attempt;track.pause()}
  playing=false;if(reset)rewind(track)
 }
 function exit(){
  pauseTrack(true);clearEffects();duel=null;enabled=false
 }
 function allowed(q){return !!(q&&sound&&!q.paused&&!document.hidden&&!$('#scenes').open)}
 function sync(retry=false){
  const q=atmBoss;if(!q){if(duel)exit();return}
  if(duel!==q.duel){exit();duel=q.duel}
  const on=allowed(q);
  if(!on){if(enabled){pauseTrack();clearEffects()}enabled=false;duel.audioEvents.length=0;return}
  prepare();enabled=true;
  if(duel.phase!=='intro'&&duel.phase!=='fight'){pauseTrack(true);return}
  if(!playing&&(retry||track.paused)){
   playing=true;const id=++attempt;
   // If autoplay is refused, don't retry every animation frame. A user
   // gesture (start, rematch or sound toggle) can explicitly retry.
   const promise=track.play();
   if(promise?.catch)promise.catch(()=>{if(id===attempt)playing=true})
  }else if(retry&&track.paused){playing=false;sync(false)}
 }
 function play(cue){
  const pool=pools.get(cue);if(!pool)return;
  const a=pool.find(x=>x.paused||x.ended)||pool.reduce((a,b)=>a.currentTime>b.currentTime?a:b);
  rewind(a);a.play()?.catch(()=>{})
 }
 function frame(){
  sync();const q=atmBoss;if(!q)return;
  const events=q.duel.audioEvents.splice(0);
  if(enabled)for(const cue of events)play(cue)
 }
 return {sync,frame,exit};
})();
