// One signal path for live playback, stem renders and reamping.
const rigDefaults={speed:30,chorus:0,tremolo:0,cut:65,decay:32,pick:50,damping:25,pickup:14,body:50,edge:50,preamp:18,gate:0,eqFreq:48,eqGain:50,eqWidth:30,spring:0,plate:0,shimmer:0};
let barOn=true;
function rigSnapshot(){return {values:[...rack.values],extras:{...extraFx},bypass:[...bypassFx]}}
function installRig(p){
 if(!Array.isArray(p?.values)||p.values.length!==8||!p.values.every(v=>Number.isFinite(v)&&v>=0&&v<=100))throw Error('Invalid tone settings');
 const next={...rigDefaults};
 for(const k in next)if(Number.isFinite(p.extras?.[k]))next[k]=Math.max(0,Math.min(100,p.extras[k]));
 Object.assign(extraFx,next);bypassFx.clear();
 if(Array.isArray(p.bypass))for(const k of p.bypass)if(Number.isInteger(k)&&k>=0&&k<8||Object.hasOwn(next,k))bypassFx.add(k);
 rack.values=p.values.slice();rack.name='Custom';rack.enabled=true;updateRig();renderRack()
}
function cabinet(c,input){
 const filters=['lowshelf','peaking','lowpass'].map(type=>{const n=c.createBiquadFilter();n.type=type;return n});
 filters[0].frequency.value=170;filters[1].frequency.value=2600;
 input.connect(filters[0]).connect(filters[1]).connect(filters[2]);
 return {out:filters[2],set:(x,set)=>{set(filters[0].gain,(x.body-50)*.22);set(filters[1].gain,(x.edge-50)*.2);set(filters[2].frequency,1800+72*x.cut)}}
}
function makeRig(c,destination){
 const gain=(v=1)=>{const g=c.createGain();g.gain.value=v;return g};
 const send=gain(),out=gain(.7),oscs=[],compressor=c.createDynamicsCompressor(),pre=gain(),drive=c.createWaveShaper(),post=gain();
 const inputMeter=c.createAnalyser(),outputMeter=c.createAnalyser();
 inputMeter.fftSize=outputMeter.fftSize=256;
 drive.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh(i/1024-1));drive.oversample='2x';
 const gate=c.createWaveShaper();
 send.connect(inputMeter).connect(gate).connect(compressor).connect(pre).connect(drive).connect(post);
 let prev=post;
 const eq=['lowshelf','peaking','highshelf','peaking'].map((type,i)=>{
  const f=c.createBiquadFilter();f.type=type;f.frequency.value=[190,850,3200,1000][i];prev.connect(f);prev=f;return f
 });
 const cab=cabinet(c,prev);prev=cab.out;
 const mod=(hz,depth)=>{const o=c.createOscillator(),d=gain(depth);o.frequency.value=hz;o.connect(d);o.start();oscs.push(o);return {o,d}};
 const ph=mod(.6,540),wet=gain(),blend=gain();prev.connect(blend);
 for(let i=0;i<4;i++){const a=c.createBiquadFilter();a.type='allpass';a.frequency.value=740+i*150;ph.d.connect(a.frequency);prev.connect(a);prev=a}
 prev.connect(wet).connect(blend);blend.connect(out);
 const chorus=c.createDelay(),ch=gain(),trem=mod(3,0);
 chorus.delayTime.value=.018;mod(.73,.0027).d.connect(chorus.delayTime);blend.connect(chorus).connect(ch).connect(out);trem.d.connect(out.gain);
 const echo=c.createDelay(4),feedback=gain(),mix=gain();
 blend.connect(echo).connect(feedback).connect(echo);echo.connect(mix).connect(out);
 // Diffuse stereo tails. The bright octave path uses full-wave rectification and high pass filtering.
 const octave=c.createWaveShaper(),hi=c.createBiquadFilter(),shine=gain(0);
 octave.curve=Float32Array.from({length:1025},(_,i)=>Math.abs(i/512-1));hi.type='highpass';hi.frequency.value=550;
 blend.connect(octave).connect(hi).connect(shine);
 const tails=['room','spring','plate'].map((name,i)=>{
  const w=gain(0),r=c.createConvolver();blend.connect(r).connect(w).connect(out);if(i===2)shine.connect(r);
  return {name,w,r}
 });
 let oldGate=-1,decay=-1,initialized=false;
 function set(p,v){if(!initialized)p.value=v;else p.setTargetAtTime(v,c.currentTime,.022)}
 function update(){
  const [comp,g,phase,bass,mid,air,delay,room]=rack.values.map((v,i)=>bypassFx.has(i)?(i>=3&&i<=5?.5:0):v/100);
  const x={...extraFx};for(const k of bypassFx)if(typeof k==='string')x[k]=k==='cut'?100:['body','edge','eqGain'].includes(k)?50:0;
  if(oldGate!==x.gate){
   oldGate=x.gate;const threshold=.0001*10**(x.gate*.028);
   gate.curve=x.gate?Float32Array.from({length:8193},(_,i)=>{const v=i/4096-1;return v*Math.min(1,(v/threshold)**2)}):null
  }
  set(compressor.threshold,-4-34*comp);set(compressor.ratio,1+comp*9);
  set(pre.gain,1+g*12+x.preamp*.04);set(post.gain,1/(1+g*2+x.preamp*.014));
  [bass,mid,air].forEach((v,i)=>set(eq[i].gain,(v-.5)*20));
  set(eq[3].frequency,60*2**(x.eqFreq*.08));set(eq[3].Q,.25+x.eqWidth*.065);set(eq[3].gain,(x.eqGain-50)*.3);
  cab.set(x,set);set(ph.o.frequency,.08+.017*x.speed);set(wet.gain,phase*.85);set(ch.gain,x.chorus*.006);
  set(trem.o.frequency,study.bpm/30);set(trem.d.gain,x.tremolo*.003);set(out.gain,.76-x.tremolo*.003);
  set(echo.delayTime,Math.min(3.8,45/study.bpm/(+$('rate').value||1)));set(feedback.gain,.6*delay);set(mix.gain,.78*delay);
  set(shine.gain,x.shimmer*.016);
  for(const [i,t] of tails.entries()){
   const v=i?x[t.name]/100+(i===2?x.shimmer*.004:0):room;
   if(v&&(!t.r.buffer||!i&&x.decay!==decay)){
    const duration=[.18+x.decay*.035,1.42,2.2][i],ir=c.createBuffer(2,Math.floor(c.sampleRate*duration),c.sampleRate);
    let seed=818+i;
    for(let j=0;j<2;j++){
     const a=ir.getChannelData(j);
     for(let n=0;n<a.length;n++){seed=seed*16807%2147483647;const noise=seed/1073741824-1;
      a[n]=noise*(1-n/a.length)**(i===2?2:3)*(i===1?.25+.75*Math.cos(280*n/c.sampleRate)**8:1)}
    }
    t.r.buffer=ir;if(!i)decay=x.decay
   }
   set(t.w.gain,v*.75)
  }
  initialized=true
 }
 out.connect(outputMeter).connect(destination);update();
 return {send,out,feedback,oscs,inputMeter,outputMeter,update}
}
function updateRig(){pedalGraph?.update()}
function pedalInput(){pedalGraph??=makeRig(ctx,bus);return pedalGraph.send}
function clearPedals(){
 if(!pedalGraph)return;
 for(const osc of pedalGraph.oscs)osc.stop();
 pedalGraph.send.disconnect();pedalGraph.feedback.disconnect();pedalGraph.out.disconnect();pedalGraph.outputMeter.disconnect();pedalGraph=null
}
function rigMeters(){
 const readings=new Uint8Array(256);
 for(const id of ['inputMeter','outputMeter']){
  const el=$(id);if(!el)continue;
  const meter=pedalGraph?.[id];if(!meter){el.value=0;continue}
  meter.getByteTimeDomainData(readings);let peak=0;for(const v of readings)peak=Math.max(peak,Math.abs(v-128));el.value=Math.min(1,peak/128)
 }
}
