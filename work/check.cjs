let fs=require('fs'),assert=require('assert'),script=fs.readFileSync('outputs/HitoGuitar.html','utf8').split('<script>').at(-1).split('</script>')[0]
let noop=()=>{},el={},paint=new Proxy({createLinearGradient(){return {addColorStop:noop}}},{get:(o,k)=>o[k]||noop})
function elem(){let s=new Set;return {classList:{contains:k=>s.has(k),remove:k=>s.delete(k),toggle(k,v=!s.has(k)){if(v)s.add(k);else s.delete(k)},add:k=>s.add(k)},setAttribute:noop,showModal:noop,append:noop,replaceChildren:noop,clientWidth:750,clientHeight:185,getContext:()=>paint,selectedIndex:0}}
let document={documentElement:elem(),querySelectorAll:()=>[],getElementById:k=>el[k]??=elem(),createElement:elem,querySelector:()=>null,addEventListener:noop},window={scrollTo:noop,addEventListener:noop},devicePixelRatio=1,localStorage={},requestAnimationFrame=noop,cancelAnimationFrame=noop
let samples=[]
function node(){return {start:noop,stop:noop,connect:n=>n,disconnect:noop,gain:{setValueAtTime:noop,exponentialRampToValueAtTime:noop},frequency:{},delayTime:{},threshold:{},ratio:{}}}
class AudioContext{
 constructor(){this.currentTime=0;this.sampleRate=48000}
 createBuffer(ch,len){let data=Array.from({length:ch},()=>new Float32Array(len));if(ch===1)samples.push(data[0]);return {getChannelData:i=>data[i]}}
}
for(let method of ['Gain','Delay','BiquadFilter','Convolver','DynamicsCompressor','Oscillator','BufferSource','WaveShaper'])AudioContext.prototype['create'+method]=node
eval(fs.readFileSync('outputs/HitoGuitar.html','utf8').split('<script>')[1].split('</script>')[0]);
eval(script+`
assert.equal($('themeLabel').textContent,'Dark');$('theme').onclick();assert.equal(localStorage.takeOneTheme,'light');$('theme').onclick();assert.equal(localStorage.takeOneTheme,'dark');console.log('theme switching passed');
setup();$('guide').classList.add('on');$('loop').classList.add('on');
const testChord=frets=>scoreFingers([{bar:1,notes:frets.map((fret,i)=>({string:i+1,fret,tech:''}))}])[0];
const split=testChord([3,0,3]),barre=testChord([3,5,3]);
assert.notEqual(split[0].digit,split[2].digit);
assert.equal(barre[0].digit,barre[2].digit);
libNotes=[testChord([12]),testChord([0]),testChord([11])];
assert.equal(nearbyPosition(1)[0].f,12);
libNotes=[];
console.log('Barre, open-string separation and 3D camera anchor passed');
for(let i=0;i<lessons.length;i++){loadLesson(i);assert.equal(steps.length,16);for(let j=0;j<16;j++){mark(j);for(let n of steps[j]){assert(n.s>=0&&n.s<=5&&n.f>=0&&n.f<=12);assert(finger(n,j))}sound(j,.01)}
 for(let k=0;k<3;k++)$('rep').onclick();assert.equal(save[i].reps,3)
}
console.log('Lessons',lessons.length,'done',$('count').textContent,'plucks',samples.length);assert(samples.every(a=>a.every(Number.isFinite)&&a.some(v=>Math.abs(v)>.01)));
for(let m of strings){let f=hz(m);let res=detect(Float32Array.from({length:4096},(_,i)=>Math.sin(2*Math.PI*i*f/48000)),48000);console.log(nameOf(m),res);assert(Math.abs(f-res)<.2)}
for(let m=40;m<=74;m++){pluck(m,0,.8);let val=detect(samples.at(-1).slice(2400,6496),48000);if(Math.abs(val-hz(m))>1)console.log('outlier',m,val,hz(m))}
loadLesson(0);$('bars').selectedIndex=2;$('lead').click=()=> $('lead').onclick();$('lead').click();start();for(let i=0;i<1000;i++){ctx.currentTime+=.01;schedule()}assert.equal(pos,11);stop();console.log('count-in and second bar loop OK');$('ear').onclick();$('another').onclick();console.log('ear OK')
for(let i=0;i<lessons.length;i++){
 loadLesson(i);for(let b=0;b<3;b++){
 $('bars').selectedIndex=b;
 beginDrill('quiz');
 assert(drill);let list=drill.list;checkFret(9-5,12);assert.equal(drill.at,0);
 for(let n of list)checkFret(n.s,n.f);
 assert(!drill);assert.equal($('matched').value,list.length)
 drill={mode:'follow',list:targets('follow'),at:0,frames:0,miss:0,wait:false,errors:new Set()};
 promptNote();
 for(let n of drill.list){
  let before=drill.at;
  if(drill.wait){for(let j=0;j<4;j++)assess(hz(n.pitch));assert.equal(drill.at,before);assess(0)}
  for(let j=0;j<5;j++)assess(hz(n.pitch-1));
  assert.equal(drill.at,before);for(let j=0;j<3;j++)assess(hz(n.pitch))
 }
 assert.equal(drill,null)
 }}
 console.log('All',lessons.length*3,'ranges passed in both practice modes')
 toggle('band',true);
 for(const song of songs){
  loadLesson(song.first+2);$('tempo').value=130;let sections=new Set();start(true);
  for(let k=0;k<3500&&run;k++){ctx.currentTime+=.012;schedule();sections.add(id)}
  assert(!run);assert.equal(sections.size,6);assert.equal(id,song.first+5);
  assert.equal(exportTab().split(String.fromCharCode(10)).filter(x=>x.startsWith('e|')).length,6);
  console.log(song.name,'played in full and exported');
 }
 const score=alignBeats([0,.5,1,1.5,2],[.04,.54,1.08,1.09,2.04],.25);
 assert.equal(score.matched,4);assert.equal(score.extra,1);assert.equal(score.missed,1);
 assert(Math.abs(score.center-.04)<1e-6);assert(score.jitter<.0001);
 const state={floor:.002,prev:0,previousOnset:-10};
 assert(onset(state,.1,0));assert(!onset(state,.13,.07));onset(state,.001,.16);assert(onset(state,.13,.2));
 console.log('Timing matches, extras, misses, offset and attack detection passed')
 for(let pickup=0;pickup<3;pickup++){
  $('pickup').selectedIndex=pickup;let worst=0,peak=0
  for(let m=40;m<=74;m++){
   pluck(m,0,.75,.66,'',false,{f:m%11});
   let pcm=samples.at(-1);
   const found=detect(pcm.slice(2600,6696),48000);
   worst=Math.max(worst,Math.abs(1200*Math.log2(found/hz(m))));
   peak=Math.max(peak,...pcm.slice(0,2000).map(Math.abs))
  }
  console.log('Pickup',pickup,'worst pitch error',worst,'cents, peak',peak)
  assert(peak<1&&worst<7)
 }
 historyLog=[];loadLesson(0);beginDrill('quiz');let seq=drill.list;
 for(const n of seq){if(n.i===10)checkFret(n.s,n.f+1);checkFret(n.s,n.f)}
 assert.equal(review.bar,2);assert.equal(historyLog.at(-1).needs.length,1);assert.equal(historyLog.at(-1).needs[0].pitch,62);
 $('reviewBar').onclick();assert.equal(drill.list.length,4);assert.equal(drill.list[0].i,8);
 stop();console.log('Quiz error prompted targeted bar 2 review')
 ;(async()=>{
 const clip=new Float32Array(48000*4)
 ;[60,62,64,65,67,65,64,62].forEach((m,i)=>{
  let a=clip.subarray(24000*i,24000*i+19000);
  for(let j=0;j<a.length;j++)a[j]=.44*Math.sin(2*Math.PI*j*hz(m)/48000)*Math.exp(-j/13000)
 });
 const raw=await transcribe({sampleRate:48000,getChannelData:()=>clip},60);
 assert.deepEqual(raw.filter(n=>n!=='-').map(parse).map(n=>strings[n.s]+n.f),[60,62,64,65,67,65,64,62]);
 assert(validRaw(raw.join(' ')));installRiff(raw.join(' '),60);
 loadLesson(riffId);assert.equal(riffPlan.length,16);assert.equal(steps[0].length,1);
 historyLog=[];save={};restore({format:'HitoGuitar-1',history:[],last:2,save:{2:{reps:2,best:61}}});
 assert.equal(save[2].reps,2);assert.equal(id,2);
 assert.throws(()=>restore({format:'unknown'}));
 console.log('Audio → editable tab, custom lesson and progress merge passed');
 let stopped=0,track={stop(){stopped++}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
 let pending;
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>new Promise(ok=>pending=ok)}}});
 ctx.createMediaStreamSource=node;
 ctx.createAnalyser=()=>({getFloatTimeDomainData:noop});
 loadLesson(0);
 const startRequest=beginDrill('follow');stop();pending(stream);await startRequest;
 assert.equal(drill,null);assert.equal(stopped,1);assert(!mic);
 navigator.mediaDevices.getUserMedia=async()=>stream;
 await beginDrill('follow');assert(drill);assert(mic);
 loadLesson(2);assert.equal(drill,null);assert.equal(stopped,2);assert(!mic);
 await beginDrill('follow');track.onended();assert(!drill);assert(!mic);
 navigator.mediaDevices.getUserMedia=async()=>{throw Error('denied')};
 await beginDrill('follow');assert(!mic);assert(!drill);assert($('feedback').textContent.includes('unavailable'));
 clearTimeout(timer);console.log('Mic prompt cancellation, lesson switch, device disconnect and denied access passed')
 })().catch(e=>{console.error(e);process.exitCode=1})
`)
