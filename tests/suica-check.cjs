const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('dist/suica-check.js','utf8');
const x=vm.runInNewContext(src+`
(()=>{
 const n=newSuicaInterrogation();
 if(n.approved||n.phase!=='question')throw Error('Incorrect starting state');
 if(suicaCheckStamp(n,.34)||suicaCheckContinue(n))throw Error('Can skip interrogation');
 for(let i=0;i<3;i++){
  const q=SUICA_CHECK_QUESTIONS[i],right=q.options.findIndex(a=>a.good),wrong=q.options.findIndex(a=>!a.good);
  // Failure must not skip the question or falsely approve; multiple mistakes never soft-lock.
  for(let j=0;j<4;j++){
   if(!suicaCheckAnswer(n,wrong)||n.phase!=='feedback'||n.correct||n.approved)throw Error('Wrong choice approved');
   if(suicaCheckAnswer(n,right))throw Error('Repeated click accepted during feedback');
   if(!suicaCheckContinue(n)||n.question!==i||n.phase!=='question')throw Error('Cannot retry question');
  }
  if(!suicaCheckAnswer(n,right)||!suicaCheckContinue(n))throw Error('Correct answer not accepted');
 }
 if(n.phase!=='stamp'||n.approved||n.stamp!==0)throw Error('Questions alone unlocked card');
 for(let j=0;j<2;j++){
  const before=suicaStampWindow(n),miss=0;
  for(let k=0;k<6;k++){
   if(!suicaCheckStamp(n,miss)||n.correct||n.stamp!==j||n.approved)throw Error('Mistimed stamp');
   if(!suicaCheckContinue(n)||n.phase!=='stamp')throw Error('Stamp retry failed');
  }
  const after=suicaStampWindow(n);
  if(after.high-after.low<=before.high-before.low||after.period<=before.period)throw Error('Retry not easier');
  const pos=(after.low+after.high)/2,ms=pos*after.period/2;
  if(Math.abs(suicaStampPosition(n,ms)-pos)>.0001)throw Error('Timing calculation');
  if(!suicaCheckStamp(n,pos)||!n.correct||n.stamp!==j+1||!suicaCheckContinue(n))throw Error('Well-timed stamp failed');
 }
 if(n.phase!=='win'||!n.approved||n.suspicion!==0)throw Error('No final victory');
 if(suicaCheckAnswer(n,0)||suicaCheckStamp(n,.5)||suicaCheckContinue(n))throw Error('Won state can mutate');
 return {questions:3,stamps:n.stamp,recoverableMistakes:n.errors,approved:n.approved};
})()
`);
console.log('Suspicious Suica minigame:',x);
