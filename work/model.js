import * as T from './tri/package/build/three.module.js';
// Original double-cut electric. Model coordinates are millimetres, nut at x=0.
window.buildHitoGuitar = function(canvas) {
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,1,5500);
 const rig=new T.Group(),model=new T.Group();scene.add(rig);rig.add(model);
 const light=new T.HemisphereLight(0xf2ecff,0x9785c2,1.8);scene.add(light);
 function sun(color,strength,x,y,z){let l=new T.DirectionalLight(color,strength);l.position.set(x,y,z);scene.add(l)}
 sun(0xfff3df,1.76,-2,4,5);sun(0xb4d7ff,1.22,2,-2,2);sun(0xffc99f,2.6,1,2,-4);
 const paint=(color,shine=20,spec=0x222233)=>new T.MeshPhongMaterial({color,shininess:shine,specular:spec});
 const metal=paint(0xbfc6d8,55,0xffffff),silver=paint(0x696584,65,0xeeeeff),gold=paint(0xdda961,56,0xffdab1);
 const black=paint(0x151324,38),ebony=paint(0x211a21,8),cream=paint(0xf1e5c9,23),maple=paint(0xad6b35,25);
 const rim=paint(0x372565,70,0x786cb3),midnight=paint(0x20153e,90),pearl=paint(0xbda7ec,65);
 const basic=color=>new T.MeshBasicMaterial({color});
 const cache=new Map();
 function geom(k,fn){if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
 function mesh(geo,m,x=0,y=0,z=0,group=model){let o=new T.Mesh(geo,m);o.position.set(x,y,z);group.add(o);return o}
 function box(x,y,z,a,b,c,m){let o=mesh(geom('box',()=>new T.BoxGeometry()),m,x,y,z);o.scale.set(a,b,c);return o}
 function cyl(x,y,z,r,height,m,bottom=r,sides=24){
  let o=mesh(geom('c'+[r,bottom,height,sides],()=>new T.CylinderGeometry(r,bottom,height,sides)),m,x,y,z);o.rotation.x=Math.PI/2;return o
 }
 function ball(x,y,z,rx,ry,rz,m){let o=mesh(geom('ball',()=>new T.SphereGeometry(1,18,12)),m,x,y,z);o.scale.set(rx,ry,rz);return o}
 function rod(p,q,r,m){
  let a=new T.Vector3(...p),b=new T.Vector3(...q),v=b.clone().sub(a);
  let o=mesh(geom('unitrod',()=>new T.CylinderGeometry(1,1,1,10)),m);o.scale.set(r,v.length(),r);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());o.position.copy(a.addScaledVector(v,.5));return o
 }
 function extrude(shape,z,h,bevel,mat){
  let geo=new T.ExtrudeGeometry(shape,{depth:h,curveSegments:22,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5});
  return mesh(geo,mat,0,0,z)
 }
 function outline(shape,z,r,m){
  const pts=shape.getPoints(16).map(v=>new T.Vector3(v.x,v.y,z));
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),340,r,7,true),m)
 }
 // Carved, bound body, satin flamed top and bevel.
 let body=new T.Shape();
 body.moveTo(465,31);body.bezierCurveTo(501,35,494,73,435,90);
 body.bezierCurveTo(403,99,418,130,458,122);body.bezierCurveTo(507,119,534,86,584,98);
 body.bezierCurveTo(654,113,674,164,743,152);body.bezierCurveTo(825,138,837,56,835,-12);
 body.bezierCurveTo(831,-100,790,-159,721,-147);body.bezierCurveTo(654,-140,639,-101,577,-94);
 body.bezierCurveTo(513,-87,465,-155,385,-142);body.bezierCurveTo(348,-136,354,-112,389,-104);
 body.bezierCurveTo(456,-88,473,-49,435,-30);body.lineTo(465,31);
 extrude(body,-52,34,6,rim);
 const tex=document.createElement('canvas');tex.width=1024;tex.height=768;
 const c=tex.getContext('2d');
 let burst=c.createRadialGradient(578,380,25,560,380,590);
 for(let [n,col] of [[0,'#ad9df4'],[.38,'#897adc'],[.7,'#6357b7'],[1,'#271c52']])burst.addColorStop(n,col);
 c.fillStyle=burst;c.fillRect(0,0,1024,768);
 for(let i=0;i<680;i++){
  c.strokeStyle='rgba(29,14,74,'+(.026+.024*Math.sin(i*.48))+')';c.lineWidth=1+4*(1+Math.sin(i*.4));
  c.beginPath();
  for(let y=0;y<=780;y+=8)c.lineTo(i*1.56+Math.sin(i*.11+y*.009)*5+Math.sin(y*.023+i*.014)*7,y);
  c.stroke()
 }
 const wood=new T.CanvasTexture(tex);wood.colorSpace=T.SRGBColorSpace;
 const woodMat=paint(0xffffff,90,0x51466e);woodMat.map=wood;
 let top=new T.ShapeGeometry(body,30),atts=top.attributes.position;
 for(let i=0;i<atts.count;i++)top.attributes.uv.setXY(i,(atts.getX(i)-343)/505,(atts.getY(i)+167)/336);
 mesh(top,woodMat,0,0,-11.8);outline(body,-11.8,1.85,cream);
 // Rear contours, cover, neck plate and strap buttons.
 box(638,0,-58,103,79,2,black);box(490,0,-58,63,48,2,metal);
 for(let x of [465,515,594,683])for(let y of [-18,18])cyl(x,y,-60,3,2,silver);
 for(let y=-20;y<=20;y+=8)box(655,y,-59.5,41,3,1,silver);
 rod([839,0,-36],[850,0,-36],4,metal);rod([848,0,-36],[852,0,-36],7,metal);
 rod([356,-123,-34],[366,-123,-34],4,metal);
 const fret=n=>648*(1-2**(-n/12)),sy=(i,x)=>(2.5-i)*(8.6+1.81*x/648);
 const width=x=>24.7+x*.012;
 const taper=new T.Shape();taper.moveTo(-1,25);taper.lineTo(491,31);taper.lineTo(491,-31);taper.lineTo(-1,-25);taper.closePath();
 extrude(taper,-22,13,3,maple);extrude(taper,-7,5,1.1,ebony);
 for(let sign of [-1,1])rod([0,25*sign,-2],[490,31*sign,-2],1.1,cream);
 for(let k=0;k<54;k++){
  const n=(k-26.5)/27;
  rod([0,24.5*n,-.78],[490,30.5*n,-.78],.19,k%4?paint(0x392526,2):paint(0x50302a,2))
 }
 box(0,0,.6,4.9,51,4,cream);
 for(let n=1;n<=24;n++){
  let X=fret(n);rod([X,-width(X),.4],[X,width(X),.4],.95,metal);
  if([3,5,7,9,12,15,17,19,21,24].includes(n)){
   let xx=(X+fret(n-1))/2;
   for(let yy of n%12===0?[-10,10]:[0])cyl(xx,yy,-.5,3.25,.5,cream)
  }
 }
 const head=new T.Shape();head.moveTo(2,-24);head.bezierCurveTo(-38,-25,-101,-45,-150,-49);
 head.bezierCurveTo(-195,-48,-197,3,-162,6);head.bezierCurveTo(-112,6,-61,7,-34,26);head.bezierCurveTo(-20,35,-9,25,2,24);head.closePath();
 extrude(head,-24,15,2.2,maple);mesh(new T.ShapeGeometry(head,22),midnight,0,0,-6.6);outline(head,-6.45,.95,pearl);
 function decal(text,x,y,z,w,h,col,rot=0){
  let canvas=document.createElement('canvas');canvas.width=512;canvas.height=108;
  let c=canvas.getContext('2d');c.fillStyle=col;c.font='italic 800 80px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,50,495);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.rotation.z=rot
 }
 decal('Hito',-83,-9,-6.1,99,29,'#f9e8c9',.19);
 for(let i=0;i<6;i++){
  const x=-154+i*25.5,y=-36+i*3.7;
  cyl(x,y,-5,7,3,metal);cyl(x,y,-1,4,7,gold);cyl(x,y,3,4.7,2,silver);
  box(x,y,-30,15,20,9,metal);rod([x,y,-30],[x,y-22,-30],2.2,silver);
  ball(x,y-26,-30,9,5,5,metal);rod([x,y,1],[0,sy(i,0),3],.35+i*.08,metal)
 }
 // Pickups, individual pole pieces, adjustable saddles, selector and knurled knobs.
 for(let [X,w] of [[514,35],[568,17],[612,35]]){
  box(X,0,-7,w+9,83,8,black);box(X,0,-2.4,w+2,71,4,silver);
  for(let x of w>20?[X-8,X+8]:[X]){
   box(x,0,.1,15,67,4,x===514-8||x===620?cream:black);
   for(let i=0;i<6;i++){
    let y=sy(i,x);cyl(x,y,2.35,2.05,.56,metal);box(x,y,2.69,2,.44,.13,silver)
   }
  }
  for(let y of [-38,38])cyl(X,y,-2,1.95,2,gold)
 }
 box(662,0,-5,44,74,11,metal);box(679,0,.1,4,73,8,silver);
 for(let i=0;i<6;i++){
  let yy=sy(i,648);box(653,yy,2.1,22,9.3,5,metal);box(652,yy,4.5,12,3,1.2,black);
  cyl(648,yy,4.3,2,1,gold);rod([665,yy,2],[678,yy,2],1.4,black)
 }
 for(const [x,y] of [[655,74],[715,101]]){
  cyl(x,y,-6,14,11,black,16);cyl(x,y,.5,11,3,gold);
  for(let i=0;i<12;i++)cyl(x+12*Math.cos(i*.524),y+12*Math.sin(i*.524),1,1,1.6,cream);
  box(x,y+6,2.3,1.6,7,.5,black)
 }
 rod([573,64,-9],[616,81,-9],2.3,black);rod([589,70,-10],[592,77,7],1.8,metal);ball(593,78,8,4,7,4,cream);
 const cords=[],badges=[],labels=new Map(),markColor=basic(0xffad69);
 for(let i=0;i<6;i++){
  const geom=new T.BufferGeometry(),points=new Float32Array(96*3);
  geom.setAttribute('position',new T.BufferAttribute(points,3));
  const cord=mesh(geom,new T.LineBasicMaterial({color:0xebe2df}));cord.frustumCulled=false;
  model.remove(cord);const line=new T.Line(geom,cord.material);line.frustumCulled=false;model.add(line);
  let rail=rod([0,sy(i,0),3.1],[648,sy(i,648),5.2],.36+i*.077,i>=3?gold:metal);
  let pulse=ball(551,0,7,4,4,2,markColor);
  cords.push({points,line,rail,pulse})
 }
 function badge(label,kind){
  const k=kind+'-'+label;if(labels.has(k))return labels.get(k);
  const t=document.createElement('canvas');t.width=t.height=128;const u=t.getContext('2d');
  u.beginPath();u.arc(64,64,55,0,Math.PI*2);u.fillStyle=kind===1?'#211c35ba':kind===2?'#958ace':'#cec5ff';u.fill();u.strokeStyle=kind===1?'#ffb377':'#201a37';u.lineWidth=kind===1?10:6;u.stroke();
  u.fillStyle='#19152c';u.font='800 72px Segoe UI, sans-serif';u.textAlign='center';u.textBaseline='middle';if(kind!==1)u.fillText(label,64,64,101);
  const map=new T.CanvasTexture(t);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false});labels.set(k,material);return material
 }
 for(let i=0;i<18;i++){let o=new T.Sprite(badge('',1));o.renderOrder=40+i;model.add(o);badges.push(o)}
 const pickShape=new T.Shape();pickShape.moveTo(0,-13);pickShape.bezierCurveTo(-18,2,-15,14,0,14);pickShape.bezierCurveTo(15,14,18,2,0,-13);
 const pick=extrude(pickShape,0,1.2,1.1,paint(0xff994d,28));pick.rotation.z=-.28;
 let yaw=.08,pitch=-.32,roll=.055,zoom=1,center=330,following=false,drag=null;
 let prevW=0,prevH=0,frame=null;
 function refresh(){
  if(!frame||!canvas.clientWidth)return;
  const {notes,next,hold,t,frets,capo=0,up}=frame;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w!==prevW||h!==prevH){renderer.setSize(w,h,false);prevW=w;prevH=h;camera.aspect=w/h;camera.updateProjectionMatrix()}
  const fretted=notes.find(n=>n.f>0);
  if(following&&fretted)center=Math.min(520,Math.max(52,fret(fretted.f+capo)-10));
  camera.position.z=Math.max(830,2140*h/w)/zoom;
  model.position.x=-center;rig.rotation.set(pitch,yaw,roll,'YXZ');
  let m=0;
  for(const [arr,kind] of [[next,1],[hold.filter(n=>!notes.some(v=>v.s===n.s)),2],[notes,0]]){
   for(const n of arr){
    const f=Math.min(n.f+capo,24),x=f?(fret(f-1)+fret(f))/2:0;
    if(m>=badges.length)break;let o=badges[m++];o.visible=true;
    o.material=badge(frets?n.f:n.digit,kind);
    o.position.set(x,sy(n.s,x),9);
    const size=(kind===1?14:kind===2?12:16)/Math.pow(zoom,.43);
    o.scale.setScalar(size);
   }
  }
  for(;m<badges.length;m++)badges[m].visible=false;
  for(let i=0;i<6;i++){
   const n=notes.find(n=>n.s===i),q=cords[i],x0=n?fret(n.f+capo):0;
   q.line.visible=!!n;q.pulse.visible=!!n;q.rail.visible=!n;
   if(!n)continue;
   q.pulse.position.y=sy(i,551);
   q.line.material.color.setHex(0xffbb77);
   for(let k=0;k<96;k++){
    const x=648*k/95,a=x<=x0?0:2.8*Math.sin(Math.PI*(x-x0)/(648-x0))*Math.exp(-t*6)*Math.sin(t*110);
    const bend=n.type==='u'?5*Math.min(1,t*2.5):n.type==='v'?Math.sin(t*32):0;
    q.points[k*3]=x;q.points[k*3+1]=sy(i,x)+a+bend*(1-Math.abs(x-x0)/648);q.points[k*3+2]=3.2+x*.0034
   }
   q.line.geometry.attributes.position.needsUpdate=true
  }
  pick.visible=!!notes.length;
  if(notes.length){
    const ys=notes.map(n=>sy(n.s,548)),from=Math.min(...ys)-7,to=Math.max(...ys)+7;
    let phase=Math.min(1,t/.105);if(up)phase=1-phase;
    pick.position.set(544,(1-phase)*from+phase*to+11,18+10*Math.min(1,t*4));pick.rotation.x=.65*Math.cos(Math.PI*phase)
  }
  renderer.render(scene,camera)
 }
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,pitch,yaw,center,pan:e.shiftKey||e.button===2};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.pan){center=drag.center-dx*1000/canvas.clientWidth/zoom;following=false}
  else{pitch=drag.pitch+dy*.012;yaw=drag.yaw+dx*.009}
  refresh()
 });
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();const old=zoom;zoom=Math.max(.6,Math.min(4,zoom*Math.exp(-e.deltaY*.001)));
  if(!following)center+=(e.offsetX/canvas.clientWidth-.5)*1100*(1/old-1/zoom);
  refresh()
 },{passive:false});
 function view(v){
  following=v==='follow';zoom=following?2.25:1;center=following?135:330;pitch=v==='front'?0:-.32;roll=v==='front'?0:.055;yaw=v==='front'?0:.08;refresh()
 }
 canvas.ondblclick=()=>view('reset');
 return {update(f){frame=f;refresh()},view}
}
