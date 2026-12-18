// Export in score time. Audio renders use the selected practice speed.
function exportEvents(s,string){
 const bpm=Math.max(30,Math.min(300,+s.bpm||90)),ticks=t=>Math.round(t*bpm*8),events=[],ends=Array(7).fill(Infinity);
 for(let i=s.events.length-1;i>=0;i--){
  const e=s.events[i];
  for(const n of e.notes){
   if(string&&string!==n.string)continue;
   const key=rootPitch(s.tuning[n.string-1],n.string-1)+s.capo+n.fret;
   if(key<0||key>127)throw Error('Pitch outside the MIDI range.');
   const start=ticks(e.time),end=Math.max(start+1,Math.min(ends[n.string],ticks(e.time+e.duration)));
   events.push({start,end,key,n});ends[n.string]=start
  }
 }
 if(!events.length)throw Error('No notes on that string.');
 return {bpm,events:events.reverse()}
}
function midiFile(s,string){
 const {bpm,events}=exportEvents(s,string),tempo=Math.round(60000000/bpm);
 const msgs=[[0,255,81,3,tempo>>16,tempo>>8&255,tempo&255]];
 for(let ch=0;ch<6;ch++){
  msgs.push([0,192+ch,27]);for(const [k,v] of [[101,0],[100,0],[6,12],[38,0],[101,127],[100,127]])msgs.push([0,176+ch,k,v])
 }
 for(const {start,end,key,n} of events){
  const ch=n.string-1;
  const curve=validCurve(n.curve)?n.curve:n.tech==='b'?[[0,0],[.5,2],[1,2]]:null;
  if(curve)for(let j=0;j<Math.min(96,end-start);j++){
   const u=j/Math.max(1,Math.min(96,end-start)-1),bend=Math.min(16383,Math.max(0,Math.round(8192+curvePitch(curve,u)*8192/12)));
   msgs.push([start+Math.round((end-start-1)*u),224+ch,bend&127,bend>>7])
  }
  msgs.push([start,144+ch,key,95],[end,128+ch,key,0],[end,224+ch,0,64])
 }
 let last=0;const bytes=[];
 for(const [t,...data] of msgs.sort((a,b)=>a[0]-b[0])){
  let dt=t-last;last=t;const encoded=[dt&127];while(dt>>=7)encoded.unshift(128|dt&127);bytes.push(...encoded,...data)
 }
 bytes.push(0,255,47,0);const l=bytes.length;
 return new Blob([new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,l>>>24,l>>>16&255,l>>>8&255,l&255]),new Uint8Array(bytes)],{type:'audio/midi'})
}
function xmlTab(s,string){
 const {events,bpm}=exportEvents(s,string);
 const pitch=k=>{const i=k%12;return '<step>'+'CCDDEFFGGAAB'[i]+'</step>'+([1,3,6,8,10].includes(i)?'<alter>1</alter>':'')+'<octave>'+(Math.floor(k/12)-1)+'</octave>'};
 let xml='<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Guitar</part-name></score-part></part-list><part id="P1">';
 const bars=Array.from({length:Math.max(1,Math.ceil(events.reduce((v,e)=>Math.max(v,e.end),0)/1920))},()=>[]);
 for(const e of events)for(let i=Math.floor(e.start/1920);i*1920<e.end;i++)bars[i].push(e);
 bars.forEach((bar,i)=>{
  xml+='<measure number="'+(i+1)+'">';
  if(!i)xml+='<attributes><divisions>480</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>TAB</sign><line>5</line></clef><staff-details><staff-lines>6</staff-lines>'+s.tuning.map((v,j)=>'<staff-tuning line="'+(6-j)+'">'+pitch(rootPitch(v,j)).replaceAll('step','tuning-step').replaceAll('alter','tuning-alter').replaceAll('octave','tuning-octave')+'</staff-tuning>').reverse().join('')+'<capo>'+s.capo+'</capo></staff-details></attributes><sound tempo="'+bpm+'"/>';
  let cursor=0;
  for(const {n,start,end,key} of bar){
   const x=Math.max(0,start-i*1920),y=Math.min(1920,end-i*1920),tag=x<cursor?'backup':'forward';
   if(x!==cursor)xml+='<'+tag+'><duration>'+Math.abs(x-cursor)+'</duration></'+tag+'>';
   const ties=(start<i*1920?'<tie type="stop"/>':'')+(end>(i+1)*1920?'<tie type="start"/>':'');
   xml+='<note><pitch>'+pitch(key)+'</pitch><duration>'+(y-x)+'</duration>'+ties+'<voice>'+n.string+'</voice><notations>'+ties.replaceAll('<tie ','<tied ')+'<technical><string>'+n.string+'</string><fret>'+n.fret+'</fret></technical></notations></note>';cursor=y
  }
  if(cursor<1920)xml+='<note><rest/><duration>'+(1920-cursor)+'</duration></note>';
  xml+='</measure>'
 });
 return new Blob([xml+'</part></score-partwise>'],{type:'application/vnd.recordare.musicxml+xml'})
}
function pcmWave(buffer,bits=16){
 const channels=buffer.numberOfChannels,b=bits/8,size=buffer.length*b*channels;
 const v=new DataView(new ArrayBuffer(size+44));
 const tag=(i,t)=>[...t].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 tag(0,'RIFF');v.setUint32(4,size+36,true);tag(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);
 v.setUint32(24,buffer.sampleRate,true);v.setUint32(28,buffer.sampleRate*b*channels,true);v.setUint16(32,b*channels,true);v.setUint16(34,bits,true);
 tag(36,'data');v.setUint32(40,size,true);
 for(let c=0;c<channels;c++){
  const d=buffer.getChannelData(c);
  for(let j=0;j<d.length;j++){
   const p=44+(j*channels+c)*b,num=Math.round(Math.min(1,Math.max(-1,d[j]))*(2**(bits-1)-1));
   v.setInt16(p,num,true);if(b===3)v.setInt8(p+2,num>>16)
  }
 }
 return new Blob([v.buffer],{type:'audio/wav'})
}
async function renderStem(kind,string,di){
 const sr=44100,ir=kind==='cabinet',dry=kind==='dry',rate=+$('rate').value||1;
 const length=ir?8192:Math.ceil(sr*((di?.duration||piece.score.duration/rate)+(dry?0:5)));
 if(length>sr*300)throw Error('Choose a shorter performance. Maximum rendered length is five minutes.');
 const audio=new OfflineAudioContext(dry||ir?1:2,length,sr);
 const gain=audio.createGain();gain.gain.value=.48;
 const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=5;
 gain.connect(limiter).connect(audio.destination);
 if(ir){
  const src=audio.createBufferSource();src.buffer=audio.createBuffer(1,1,sr);src.buffer.getChannelData(0)[0]=1;
  const cab=cabinet(audio,src);cab.set(extraFx,(p,v)=>p.value=v);cab.out.connect(audio.destination);src.start()
 }else{
  const target=dry||kind==='mix'&&!rack.enabled?gain:makeRig(audio,gain).send;
  if(di){const src=audio.createBufferSource();src.buffer=di;src.connect(target);src.start()}
  else{
   exportEvents(piece.score,string);
   for(const [i,e] of piece.score.events.entries())studioSound(i,e.time/rate,{audio,target,string})
  }
 }
 return pcmWave(await audio.startRendering(),ir?24:16)
}
function openExports(){
 learnerPopup('Export performance','<div class="aiForm"><label>Part<select id="partPick"><option value="0">All guitar strings</option>'+piece.score.tuning.map((_,i)=>'<option value="'+(i+1)+'">String '+(i+1)+'</option>').join('')+'</select></label><label>Format<select id="formatPick"><option value="mix">Guitar mix · stereo WAV</option><option value="wet">Processed stem · stereo WAV</option><option value="dry">Dry DI · mono WAV</option><option value="mid">MIDI · pitch bends</option><option value="musicxml">MusicXML · 4/4 tab</option><option value="cabinet">Cabinet impulse · 24-bit WAV</option><option value="di">Reamp mono WAV</option><option value="glesson">Editable lesson · all strings</option></select></label><input type="file" id="diInput" accept=".wav" hidden><p>Audio uses the current speed and excludes attached recordings. MIDI and tab use score time.</p><button id="renderGo">Save file</button><div id="renderMsg" role="status"></div></div>');
 const fmt=$('formatPick'),button=$('renderGo'),msg=$('renderMsg'),file=$('diInput');
 fmt.onchange=()=>{file.hidden=fmt.value!=='di';$('partPick').disabled=['di','cabinet','glesson'].includes(fmt.value)};
 button.onclick=async()=>{
  const kind=fmt.value,string=+$('partPick').value;
  button.disabled=true;msg.textContent='Preparing locally…';
  try{
   let di;
   if(kind==='di'){
    const f=file.files[0];if(!f||f.size>60000000)throw Error('Select a mono WAV under 60 MB.');
    di=await new OfflineAudioContext(1,1,44100).decodeAudioData(await f.arrayBuffer());
    if(di.numberOfChannels!==1)throw Error('Choose a mono DI recording.')
   }
   if(!$('modal').open||button!==$('renderGo'))return;
   const blob=kind==='mid'?midiFile(piece.score,string):kind==='musicxml'?xmlTab(piece.score,string):kind==='glesson'?new Blob([JSON.stringify(piece)]):await renderStem(kind,string,di);
   if(!$('modal').open||button!==$('renderGo'))return;
   downloadFile(blob,'HitoGuitar-'+kind+'.'+(['mid','musicxml','glesson'].includes(kind)?kind:'wav'));msg.textContent='File prepared.'
  }catch(e){msg.textContent=e.message}finally{button.disabled=false}
 }
}
