import * as T from './tri/package/build/three.module.js';
// Original double-cut electric. Model coordinates are millimetres, nut at x=0.
window.buildHitoGuitar = function(canvas) {
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,1,5500);
 const rig=new T.Group(),model=new T.Group();scene.add(rig);rig.add(model);

 model.scale.y=-1; // bass strings face the player, treble strings below
 scene.add(new T.HemisphereLight(0xfff6ee,0xc1c7df,1.14));
 function sun(color,strength,x,y,z){let l=new T.DirectionalLight(color,strength);l.position.set(x,y,z);scene.add(l)}
 sun(0xffeddc,1.55,-2,4,5);sun(0xc8dfff,.88,2,-2,2);sun(0xffca96,2.1,1,2,-4);
 const paint=(color,shine=20,spec=0x171313)=>new T.MeshPhongMaterial({color,shininess:shine,specular:spec});
 function texture(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  draw(el.getContext('2d'));const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map
 }
 // Studio bands reflected on curved hardware.
 const reflection=texture(256,256,c=>{
  let g=c.createLinearGradient(0,0,64,240);
  for(let [n,col] of [[0,'#20212d'],[.18,'#fff'],[.28,'#cad3ec'],[.5,'#f9ffff'],[.52,'#353440'],[.68,'#a4a0a0'],[.83,'#fff'],[1,'#4a4650']])g.addColorStop(n,col);
  c.fillStyle=g;c.fillRect(0,0,256,256)
 });
 const metal=new T.MeshMatcapMaterial({matcap:reflection}),silver=metal.clone();silver.color.setHex(0x807e84);
 const gold=paint(0xb79662,56,0xffdab1),black=paint(0x151317,38),cream=paint(0xf5e5be,35),maple=paint(0xdb9b50,25);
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

 // The finish follows the waist and horns, including the rear of the body.
 const body=new T.Shape();
 body.moveTo(455,30);body.bezierCurveTo(492,44,486,91,430,103);
 body.bezierCurveTo(406,107,418,133,471,124);body.bezierCurveTo(512,119,540,91,583,98);
 body.bezierCurveTo(646,109,693,165,758,149);body.bezierCurveTo(817,134,837,64,835,0);
 body.bezierCurveTo(833,-99,798,-164,723,-152);body.bezierCurveTo(655,-141,632,-102,569,-100);
 body.bezierCurveTo(503,-99,452,-155,384,-140);body.bezierCurveTo(352,-132,350,-109,386,-106);
 body.bezierCurveTo(454,-101,468,-54,437,-30);body.closePath();
 extrude(body,-51,32,7,paint(0x170e0e,85,0x494344));
 function grain(c,w,h){
  for(let i=0;i<h*1.4;i++){
   c.strokeStyle=i%5?'rgba(71,30,9,.085)':'rgba(255,213,130,.15)';c.lineWidth=.5+(i%9)*.27;
   c.beginPath();
   for(let x=0;x<=w;x+=8)c.lineTo(x,i*.72+Math.sin(i*.072+x*.011)*2+Math.sin(i*.022+x*.004)*6+2*Math.sin(i*53));
   c.stroke()
  }
 }
 const finish=texture(1536,1024,c=>{
  const burst=c.createRadialGradient(930,530,55,930,530,680);
  burst.addColorStop(0,'#e7a049');burst.addColorStop(.55,'#b96422');burst.addColorStop(1,'#42180e');
  c.fillStyle=burst;c.fillRect(0,0,1536,1024);grain(c,1536,1024);
  c.setTransform(3,0,0,-3,-1020,512);c.beginPath();for(let p of body.getPoints(48))c.lineTo(p.x,p.y);c.closePath();c.lineJoin='round';
  for(let r=78;r>0;r--){
   c.lineWidth=r*2;c.strokeStyle=r>55?'rgba(152,56,12,.025)':r>32?'rgba(100,20,4,.06)':'rgba(13,7,9,.14)';c.stroke()
  }
 });
 function veneer(shape,z,x0,y0,w,h,map,reverse=false){
  let geo=new T.ShapeGeometry(shape,30),a=geo.attributes.position;
  for(let i=0;i<a.count;i++)geo.attributes.uv.setXY(i,(a.getX(i)-x0)/w,(a.getY(i)-y0)/h);
  const mat=paint(0xffffff,95,0x383332);mat.map=map;if(reverse)mat.side=T.BackSide;
  mesh(geo,mat,0,0,z)
 }
 veneer(body,-11.95,340,-512/3,512,1024/3,finish);veneer(body,-58.05,340,-512/3,512,1024/3,finish,true);
 // Rear contours, cover, neck plate and strap buttons.
 box(638,0,-58,103,79,2,black);box(490,0,-58,63,48,2,metal);
 for(let x of [465,515,594,683])for(let y of [-18,18])cyl(x,y,-60,3,2,silver);
 for(let y=-20;y<=20;y+=8)box(655,y,-59.5,41,3,1,silver);
 rod([839,0,-36],[850,0,-36],4,metal);rod([848,0,-36],[852,0,-36],7,metal);
 rod([356,-123,-34],[366,-123,-34],4,metal);
 const fret=n=>648*(1-2**(-n/12)),sy=(i,x)=>(2.5-i)*(8.6+1.81*x/648);
 const width=x=>24.7+x*.012;
 const taper=new T.Shape();taper.moveTo(-1,25);taper.lineTo(491,31);taper.lineTo(491,-31);taper.lineTo(-1,-25);taper.closePath();

 const board=texture(2048,320,c=>{c.fillStyle='#ecb769';c.fillRect(0,0,2048,320);grain(c,2048,320)});
 extrude(taper,-22,19,2,maple);veneer(taper,-.95,-2,-40,500,80,board);
 box(0,0,.6,4.9,51,4,cream);
 for(let n=1;n<=24;n++){
  let X=fret(n);rod([X,-width(X),.4],[X,width(X),.4],.95,metal);
  if([3,5,7,9,12,15,17,19,21,24].includes(n)){
   let xx=(X+fret(n-1))/2;
   for(let yy of n%12===0?[-10,10]:[0])cyl(xx,yy,-.5,3.25,.5,black)
  }
 }
 const head=new T.Shape();head.moveTo(2,-24);head.bezierCurveTo(-38,-25,-101,-45,-150,-49);
 head.bezierCurveTo(-195,-48,-197,3,-162,6);head.bezierCurveTo(-112,6,-61,7,-34,26);head.bezierCurveTo(-20,35,-9,25,2,24);head.closePath();

 extrude(head,-24,15,2.2,maple);veneer(head,-6.7,-198,-54,210,92,board);
 function decal(text,x,y,z,w,h,col,rot=0){
  let canvas=document.createElement('canvas');canvas.width=512;canvas.height=108;
  let c=canvas.getContext('2d');c.fillStyle=col;c.font='italic 800 80px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,50,495);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.scale.y=-1;o.rotation.z=rot
 }
 decal('Hito',-83,-9,-6.1,76,22,'#522e13',.19);
 for(let i=0;i<6;i++){
  const x=-27-(5-i)*25.5,y=-15-(5-i)*4.1;
  cyl(x,y,-5,7,3,metal);cyl(x,y,-1,4,7,gold);cyl(x,y,3,4.7,2,silver);
  box(x,y,-30,15,20,9,metal);rod([x,y,-30],[x,y-22,-30],2.2,silver);
  ball(x,y-26,-30,9,5,5,metal);rod([x,y,1],[0,sy(i,0),3],.35+i*.08,metal)
 }

 const guard=new T.Shape();
 guard.moveTo(464,-34);guard.bezierCurveTo(518,-52,556,-74,642,-58);
 guard.lineTo(648,-40);guard.lineTo(638,-39);guard.lineTo(638,39);guard.lineTo(681,39);
 guard.bezierCurveTo(684,74,776,104,735,126);guard.bezierCurveTo(710,141,618,81,571,89);
 guard.bezierCurveTo(524,88,479,119,452,112);guard.bezierCurveTo(436,104,509,99,493,31);
 guard.lineTo(464,29);guard.closePath();
 extrude(guard,-11.2,.9,.76,black);extrude(guard,-10,1.1,.55,paint(0xeee4cd,45));
 function screw(x,y,z){cyl(x,y,z,2.5,1.1,metal);for(let a of [.6,2.17])box(x,y,z+.59,3.3,.52,.16,black).rotation.z=a}
 for(let [x,y] of [[500,-38],[584,-56],[636,-53],[675,46],[731,118],[688,106],[592,82],[514,91],[460,107],[500,31]])screw(x,y,-8);
 for(let X of [513,561,611]){
  const slant=X===611?.245:0;
  const cover=new T.Shape();cover.moveTo(-8,-27);cover.bezierCurveTo(-8,-38,8,-38,8,-27);cover.lineTo(8,27);cover.bezierCurveTo(8,38,-8,38,-8,27);cover.closePath();
  for(let [z,h,m] of [[-8.4,.2,silver],[-8,7.4,cream]]){
   let o=extrude(cover,z,h,.6,m);o.position.x=X;o.rotation.z=-slant
  }
  for(let i=0;i<6;i++){let y=sy(i,X);cyl(X+y*Math.tan(slant),y,.2,2.35,1.3,silver)}
  for(let y of [-39,39])screw(X+y*Math.tan(slant),y,-8)
 }
 box(660,0,-6,43,74,11,metal);box(679,0,.1,4,73,8,silver);
 for(let i=0;i<6;i++){
  let yy=sy(i,648);box(653,yy,2.1,22,9.3,5,metal);box(652,yy,4.5,12,3,1.2,black);
  for(let sign of [-1,1])cyl(648,yy+sign*3,4.5,1.1,1,silver);
  rod([665,yy,2],[678,yy,2],1.4,black);screw(641,yy,.2)
 }
 for(const [i,[x,y]] of [[630,55],[668,77],[704,100]].entries()){
  cyl(x,y,-7,13,3,cream,14);cyl(x,y,.1,8,12,cream,10);
  for(let j=0;j<10;j++)cyl(x+11*Math.cos(j*.628),y+11*Math.sin(j*.628),-5.4,.74,.4,gold);
  decal(i?'TONE':'VOLUME',x,y,6.3,14,4,'#804622')
 }
 rod([586,57,-8],[620,78,-8],1.6,black);rod([601,66,-9],[606,70,7],1.8,metal);ball(607,71,8,4,7,4,cream);
 function jack(x,y,z,a,b,d,m){ball(x,y,z,a,b,d,m).rotation.z=.49}
 jack(758,62,-12,39,16,5,metal);jack(757,62,-9,29,11,4,silver);jack(769,68,-6,9,8,3,black);
 screw(729,47,-9);screw(787,77,-9);
 // Bent tremolo bar with a cream grip.
 const arm=new T.Group();arm.position.set(669,30,15);model.add(arm);
 const armStart=model.children.length;
 cyl(669,30,9,3.6,12,silver);rod([669,30,15],[657,44,22],2.1,metal);
 rod([657,44,22],[565,66,24],2.1,metal);
 rod([566,66,24],[541,72,24],4.1,cream);ball(541,72,24,4,4,4,cream);
 for(const item of model.children.slice(armStart)){item.position.sub(arm.position);arm.add(item)}
 const cords=[],badges=[],labels=new Map(),markColor=basic(0xffad69);
 for(let i=0;i<6;i++){
  const geom=new T.BufferGeometry(),points=new Float32Array(96*3);
  geom.setAttribute('position',new T.BufferAttribute(points,3));
  const line=new T.Line(geom,new T.LineBasicMaterial({color:0xffbb77}));line.frustumCulled=false;model.add(line);
  let rail=rod([0,sy(i,0),3.1],[648,sy(i,648),5.2],.36+i*.077,i>=3?gold:metal);
  let pulse=ball(551,0,7,4,4,2,markColor);
  cords.push({points,line,rail,pulse})
 }
 function badge(label,kind,frets){
  const k=kind+'-'+label+'-'+frets;if(labels.has(k))return labels.get(k);
  const t=document.createElement('canvas');t.width=t.height=128;const u=t.getContext('2d');
  u.beginPath();u.arc(64,64,55,0,Math.PI*2);u.fillStyle=kind===1?'#211c35ba':frets?kind===2?'#ffdaaf':'#ffa265':kind===2?'#c0b3fb':'#e4dcff';u.fill();u.strokeStyle=kind===1?'#ffb377':'#201a37';u.lineWidth=kind===1?10:6;u.stroke();
  u.fillStyle='#19152c';u.font='800 72px Segoe UI, sans-serif';u.textAlign='center';u.textBaseline='middle';if(kind!==1)u.fillText(label,64,64,101);
  const map=new T.CanvasTexture(t);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false});labels.set(k,material);return material
 }
 for(let i=0;i<18;i++){let o=new T.Sprite(badge('',1));o.renderOrder=40+i;model.add(o);badges.push(o)}
 const pickShape=new T.Shape();pickShape.moveTo(0,-13);pickShape.bezierCurveTo(-18,2,-15,14,0,14);pickShape.bezierCurveTo(15,14,18,2,0,-13);
 const pick=extrude(pickShape,0,1.2,1.1,paint(0xff994d,28));pick.rotation.z=-.28;
 // Swept, articulated meshes. Transport the cross-section along each digit so
 // a fingertip can turn back toward the board without twisting at the knuckle.
 const hands=new T.Group();model.add(hands);
 const skin=paint(0xd9997a,21,0x231917),nail=paint(0xf1b9a5,32),cloth=paint(0x292c40,6),rib=paint(0x44465d,4);
 skin.vertexColors=true;
 function sweep(mat,steps=25){
  const g=new T.BufferGeometry(),sides=16,verts=new T.BufferAttribute(new Float32Array(steps*sides*3),3),idx=[];
  g.setAttribute('position',verts);
  if(mat===skin){
   const colors=new T.BufferAttribute(new Float32Array(steps*sides*3),3);
   for(let i=0;i<steps;i++){
    const t=i/(steps-1),warm=Math.pow(t,3),joint=steps===41?.12*(Math.exp(-((t-.4)**2)/.0007)+Math.exp(-((t-.6)**2)/.0006)):0;
    for(let j=0;j<sides;j++)colors.setXYZ(i*sides+j,1-joint*.45,1-warm*.23-joint,1-warm*.14-joint)
   }
   g.setAttribute('color',colors)
  }
  for(let i=1;i<steps;i++)for(let j=0;j<sides;j++){
   let a=(i-1)*sides+j,b=(i-1)*sides+(j+1)%sides;
   idx.push(a,b,a+sides,b,b+sides,a+sides)
  }
  g.setIndex(idx);const o=mesh(g,mat,0,0,0,hands);o.frustumCulled=false;
  return rows=>{
   const curve=new T.CatmullRomCurve3(rows.map(p=>new T.Vector3(...p)) ,false,'catmullrom',.46);
   const pts=curve.getPoints(steps-1),u=new T.Vector3(1,0,0),v=new T.Vector3(),d=new T.Vector3(),p=new T.Vector3();
   pts.forEach((pt,i)=>{
    d.subVectors(pts[Math.min(i+1,steps-1)],pts[Math.max(0,i-1)]).normalize();
    if(!i&&Math.abs(d.x)>.94)u.set(0,1,0);
    v.crossVectors(d,u).normalize();u.crossVectors(v,d).normalize();
    const k=i*(rows.length-1)/(steps-1),a=rows[Math.floor(k)],b=rows[Math.ceil(k)],t=k%1;
    const ru=a[3]*(1-t)+b[3]*t,rv=(a[4]??a[3])*(1-t)+(b[4]??b[3])*t;
    for(let j=0;j<sides;j++){
     let angle=j*2*Math.PI/sides;
     p.copy(pt).addScaledVector(u,ru*Math.cos(angle)).addScaledVector(v,rv*Math.sin(angle));
     verts.setXYZ(i*sides+j,p.x,p.y,p.z)
    }
   });
   verts.needsUpdate=true;g.computeVertexNormals()
  }
 }
 function hand(){
  let palm=sweep(skin),thumb=sweep(skin),sleeve=sweep(cloth),cuff=sweep(rib,12);
  const digits=Array.from({length:4},()=>sweep(skin,41));
  const nails=digits.map(()=>{const o=ball(0,0,0,5,1.3,5.5,nail);hands.add(o);return o});
  return {palm,thumb,sleeve,cuff,digits,nails}
 }
 const left=hand(),rightRig=new T.Group(),rightStart=hands.children.length,right=hand();
 for(const obj of hands.children.slice(rightStart))rightRig.add(obj);
 hands.add(rightRig);
 // Separate the four middle knuckles in crowded chord changes while keeping
 // the contact points and the shared barre fixed.
 function knuckleOffsets(rows){
  const bounds=[16.2,15.5,14.4];
  for(let pass=0;pass<4;pass++)for(let j=0;j<3;j++){
   const p=rows[j],q=rows[j+1],dy=p.ky-q.ky,dz=p.h-q.h;
   const minX=Math.sqrt(Math.max(0,bounds[j]**2-dy*dy-dz*dz));
   const overlap=Math.max(0,p.kx+minX-q.kx);
   p.kx-=overlap*.5;q.kx+=overlap*.5
  }
 }
 const shade=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#28130888');g.addColorStop(1,'#28130800');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 function shadow(w,h,z){
  const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,0,z,hands);
  return o
 }
 const pads=left.digits.map(()=>shadow(24,26,1.5)),palmShade=shadow(157,136,1.6);
 const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
 const pressX=f=>fret(f)-Math.min(8,(fret(f)-fret(f-1))*.42);
 function pose(grip,capo,clock,anchor){
  const targets=Array(5).fill(null);
  for(const n of grip){
   if(n.tap||!n.f||!n.digit||n.f+capo>24)continue;
   const j=n.digit-1,x=pressX(n.f+capo),y=sy(n.s,x)+deflection(n,clock);
   if(!targets[j])targets[j]={x,y,end:y};
   else if(targets[j].x===x){
    targets[j].y=Math.min(y,targets[j].y);targets[j].end=Math.max(y,targets[j].end)
   }
  }
  const anchors=targets.slice(0,4).flatMap((n,i)=>n?[n.x-(i-1.5)*23]:[]);
  let base=anchors.length?anchors.reduce((a,b)=>a+b)/anchors.length:anchor?.length?pose(anchor,capo,0).base:fret(Math.min(capo,21))+66;
  // Stagger adjacent digits within the fret space, as in Am and E.
  for(let i=0;i<4;i++){
   let t=targets[i];if(!t)continue;
   const count=targets.slice(i+1,4).filter(q=>q&&q.x===t.x).length;
   if(count){const f=grip.find(n=>n.digit===i+1).f+capo;t.x-=Math.min(11*count,(fret(f)-fret(f-1))*.44)}
  }
  return {base,targets}
 }
 function deflection(n,t){
  if(n.whammy||frame?.bendsOn===false)return 0;
  if(n.curve?.length){
   const u=Math.min(1,t/Math.max(.01,n.duration||.1));
   let j=1;while(j<n.curve.length-1&&n.curve[j][0]<u)j++;
   const [a,y]=n.curve[j-1],[b,z]=n.curve[j];
   return (n.s<3?-1:1)*Math.max(-6,Math.min(7,2.6*mix(y,z,Math.max(0,Math.min(1,(u-a)/Math.max(.0001,b-a))))))
  }
  return n.type==='u'?(n.s<3?-1:1)*5*smooth(t*2.5):n.type==='v'?Math.sin(t*32):0
 }
 function fretHand(a,b,k){
  let x=mix(a.base,b.base,k),reach=4*k*(1-k);
  left.palm([[x,121,-54,22,15],[x,93,-43,28,18],[x,61,-32,36,20],[x,47,-22,39,18],[x,43,-13,37,14],[x,42,-6,31,11],[x,41,-1,22,7],[x,41,2,0]]);
  left.sleeve([[x,102,-46,31,23],[x,164,-67,41,34],[x+24,345,-125,58,50],[x+24,350,-125,0]]);
  left.cuff([[x,95,-44,28,21],[x,98,-45,32,24],[x,119,-52,34,26],[x,123,-53,30,22]]);
  const thumb=mix(a.targets[4]?.x??a.base-19,b.targets[4]?.x??b.base-19,k);
  const wrap=mix(+!!a.targets[4],+!!b.targets[4],k);
  left.thumb([[x-13,67,-36,15],[x-26,42,-39,17],[thumb,3,-39,12],[thumb,-23,-32,10],[thumb,-30,-23+wrap*27,9],[thumb,-28,-16+wrap*20,0]]);
  const rows=left.digits.map((draw,i)=>{
   const p=a.targets[i],q=b.targets[i],root=x+(i-1.5)*18,r=[7.8,7.8,7.3,6.4][i];
   const X=mix(p?.x??a.base+(i-1.5)*21,q?.x??b.base+(i-1.5)*21,k);
   const Y=mix(p?.y??(i*4+1),q?.y??(i*4+1),k);
   const end=mix(p?.end??(i*4+1),q?.end??(i*4+1),k);
   const bar=smooth((end-Y)/21);
   const lift=mix(p?0:14,q?0:14,k)+(p?.slide||p&&q&&Math.hypot(p.x-q.x,p.y-q.y)<2?0:reach*8);
   const z=3+lift;
   const extension=Math.hypot(X-root,end-40);
   const h=Math.max(z+11,36+lift*.63+[0,4,2,-5][i]-bar*19-Math.max(0,extension-32)*.26);
   const edge=Math.max(38,end+13);
   return {draw,root,r,X,Y,end,bar,lift,z,h,edge,kx:mix(root,X,.54),ky:mix(edge,end,.39)}
  });
  knuckleOffsets(rows);
  rows.forEach(({draw,root,r,X,Y,end,bar,lift,z,h,edge,kx,ky},i)=>{
   const knuckle=mix(root,kx,.64);
   draw([[root,46,-23,r*1.39],[root,44,-4,r*1.22],[knuckle,edge+2,h*.54,r*.98],
     [mix(knuckle,kx,.72),ky+6,h*.91,r*1.02],[kx,ky,h,r*1.08],
     [mix(kx,X,.77),end+7,h*.87,r*.83],[X,end+2,Math.max(z+11,h*.68),r*.93],
     [X,Y,z+9,r*.8],[X,Y,z+6,r*.82],[X,Y,z+2,r*.58],[X,Y,z,.1]]);
   const tip=left.nails[i];tip.position.set(X,Y-r*.79,z+8);tip.scale.set(r*.58,1.1,r*.68);tip.rotation.x=.04;tip.visible=bar<.5
   pads[i].position.set(X+1,Y,1.5);pads[i].material.opacity=1-lift/25
  })
 }
 function pickingHand(notes,pluck,phase,up,k){
  const tap=notes.find(n=>n.tap),nextTap=frame.next.find(n=>n.tap);
  const tapShift=n=>n?[pressX(Math.min(24,n.f+(frame.capo||0)))-538,sy(n.s,pressX(n.f))+11,0]:[0,0,0];
  const from=tapShift(tap),to=tapShift(nextTap);
  const lift=tap||nextTap?Math.sin(Math.PI*k)*15:0;
  rightRig.position.set(mix(from[0],to[0],k),mix(from[1],to[1],k),lift);
  // Return above the string plane before the next stroke. Draw the same
  // pose for a seek as for the first frame of an attack.
  const strokeAt=(ns,reverse,t)=>{
   let ys=ns.map(n=>sy(n.s,554));
   return mix(Math.min(...ys)-4,Math.max(...ys)+4,reverse?1-t:t)
  };
  const prepare=frame.next.length&&frame.nextPluck===pluck?k:0;
  const stroke=mix(strokeAt(notes,up,phase),prepare?strokeAt(frame.next,frame.nextUp,0):0,prepare);
  const tapAmount=mix(tap?1:0,nextTap?1:0,k);
  const y=mix(pluck?-11:stroke-11,-11,tapAmount),z=pluck?0:8*Math.sin(prepare*Math.PI)*(1-tapAmount);
  const rows=points=>points.map(([a,b,c,...r])=>[a,b+y,c+z,...r]);
  palmShade.position.set(592,y,1.6);
  right.palm(rows([[688,-88,73,23,16],[636,-57,61,30,19],[593,-36,47,39,20],[578,-14,39,37,16],[574,-7,37,27,11],[573,-4,36,0]]));
  right.sleeve(rows([[656,-73,67,33,23],[715,-107,78,42,34],[934,-266,115,65,46],[940,-270,115,0]]));
  right.cuff(rows([[652,-68,66,29,22],[654,-70,66,35,25],[673,-82,71,36,26],[677,-85,72,31,21]]));
  const plucked=(ns,letter)=>ns.find(n=>(n.pick||['a','m','i','p','p','p'][n.s])===letter);
  const bass=plucked(notes,'p'),nextBass=plucked(frame.next,'p');
  const ty=pluck?mix(bass?sy(bass.s,532)-y:-12,nextBass?sy(nextBass.s,532)-y:-12,prepare):-2;
  const tz=pluck?mix(bass?6+phase*9:15,nextBass?6:15,prepare):20;
  right.thumb(rows([[609,-51,52,17],[578,-38,48,16],[549,-24,41,12],[536,ty-5,tz+11,10],[531,ty,tz+7,8],[528,ty+1,tz+4,6],[525,ty+1,tz+2,.1]]));
  right.digits.forEach((draw,i)=>{
   const target=plucked(notes,'imax'[i]),next=plucked(frame.next,'imax'[i]);
   const root=548+i*16,X=pluck?546+i*16:538+i*16;
   const rest=Math.max(0,2-i);
   const Y=pluck?mix(sy(target?.s??rest,X)-phase*(target?6:0),sy(next?.s??rest,X),prepare)-y:i*3;
   const H=i===0&&tapAmount?mix(14,4,tapAmount):pluck?mix(target?5+phase*10:13+i,next?5:13+i,prepare):i?16:14;
   const r=[7.8,8,7.4,6.2][i],curl=[0,3,1,-3][i];
   draw(rows([[root+26,-33,43,r*1.35],[root+17,-20,42,r*1.21],[root+8,-9,41,r*1.1],
    [X+6,Y*.45,39+curl,r],[X+3,Y+6,36+curl,r*1.06],[X+1,Y+9,30+curl,r*.91],
    [X,Y+8,H+10,r*.96],[X,Y+4,H+7,r*.85],[X,Y+1,H+5,r*.83],[X,Y,H+2,r*.57],[X,Y,H,.1]]));
   const tip=right.nails[i];tip.visible=true;tip.scale.set(r*.58,1.1,r*.7);
   tip.position.set(X,Y+8+y,H+3+z);tip.rotation.x=-.73
  });
  pick.visible=!pluck&&tapAmount<.1;
  pick.position.set(536,stroke-11,14+z);pick.rotation.z=Math.PI-.19;pick.rotation.x=.64
 }
 let yaw=.08,pitch=-.32,roll=.055,zoom=1,center=330,following=false,drag=null;
 let prevW=0,prevH=0,frame=null,director=false;
 const guide=ball(0,0,0,4,4,4,new T.MeshBasicMaterial({color:0xffb070,depthTest:false,transparent:true}));
 guide.renderOrder=99;
 function refresh(){
  if(!frame||!canvas.clientWidth)return;
  const {notes,next,hold,t,frets,capo=0,up}=frame;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w!==prevW||h!==prevH){renderer.setSize(w,h,false);prevW=w;prevH=h;camera.aspect=w/h;camera.updateProjectionMatrix()}
  const whammy=notes.find(n=>n.whammy&&n.curve?.length);
  arm.rotation.y=0;
  if(whammy&&frame.barOn!==false){
   const u=Math.min(1,t/Math.max(.01,whammy.duration));
   const points=whammy.curve;
   let j=1;while(j<points.length-1&&points[j][0]<u)j++;
   const [a,y]=points[j-1],[b,z]=points[j];
   arm.rotation.y=Math.max(-.135,Math.min(.15,.033*mix(y,z,Math.max(0,Math.min(1,(u-a)/Math.max(.0001,b-a))))))
  }
  const a=pose(hold,capo,t,frame.anchor),b=pose(frame.future,capo,0,frame.futureAnchor);
  for(const n of notes){
   if(!n.slide||!n.f)continue;
   const dest=next.find(q=>q.s===n.s&&q.f&&q.f+capo<=24);
   const start=a.targets[n.digit-1],end=b.targets[dest?.digit-1];
   if(start&&end&&dest.digit===n.digit)start.slide=true
  }
  const k=frame.future.length&&!frame.reduced?smooth(1-frame.remaining/Math.min(.28,frame.interval*.65)):0;
  const handCenter=mix(a.base,b.base,k);
  const tracked=notes.find(n=>n.tap);
  const focus=tracked?pressX(Math.min(24,tracked.f+capo)):handCenter;
  if(following)center=focus;
  if(director&&!frame.reduced){
   const phase=(frame.time||0)%18;
   const neck=smooth((phase-1)/2)-smooth((phase-7)/2);
   const bridge=smooth((phase-9)/2)-smooth((phase-15)/2);
   center=330+(focus-330)*neck+262*bridge;
   zoom=1+1.95*neck+1.25*bridge;pitch=-.32+.78*neck-.35*bridge;yaw=.08-.28*neck+.45*bridge
  }
  guide.visible=!!(frame.guide&&!frame.reduced&&notes.length&&next.length&&notes[0].f+capo<=24&&next[0].f+capo<=24);
  if(guide.visible){
   const p=Math.min(1,Math.max(0,1-frame.remaining/Math.min(.48,frame.interval))),u=smooth(p);
   const px=n=>n.f+capo?(fret(n.f+capo-1)+fret(n.f+capo))/2:0;
   const x=mix(px(notes[0]),px(next[0]),u),arc=4*p*(1-p);
   guide.position.set(x,sy(mix(notes[0].s,next[0].s,u),x)-arc*21,10+arc*14);
   guide.scale.setScalar(5.6/Math.sqrt(zoom));guide.material.opacity=arc
  }
  camera.position.z=Math.max(822,2260*h/w)/zoom;
  model.position.x=-center;rig.rotation.set(pitch,yaw,roll,'YXZ');
  let m=0;
  for(const [arr,kind] of [[next,1],[hold.filter(n=>!notes.some(v=>v.s===n.s)),2],[notes,0]]){
   for(const n of arr){
    const f=n.f+capo;if(f>24)continue;
    const x=f?(fret(f-1)+fret(f))/2:0;
    if(m>=badges.length)break;let o=badges[m++];o.visible=true;
    o.material=badge(frets?n.f:n.digit===5?'T':n.digit,kind,frets);
    const adjacent=hold.some(v=>v.f===n.f&&Math.abs(v.s-n.s)===1);
    const offset=adjacent&&kind!==1?(n.s%2?1:-1)*Math.min(4,(fret(f+1)-fret(f))*.2):0;
    o.position.set(x+offset,sy(n.s,x)+deflection(n,t),9);
    const size=Math.max((kind===1?14:kind===2?19:24)/Math.pow(zoom,.43),(kind===1?10:kind===2?14:19)*camera.position.z*.5/h);
    o.scale.setScalar(size);
   }
  }
  for(;m<badges.length;m++)badges[m].visible=false;
  for(let i=0;i<6;i++){
   const n=notes.find(n=>n.s===i),q=cords[i],x0=n?fret(n.f+capo):0;
   q.line.visible=!!n;q.pulse.visible=!!n;q.rail.visible=!n;
   if(!n)continue;
   q.pulse.position.y=sy(i,551);
   const bend=deflection(n,t);
   for(let k=0;k<96;k++){
    const x=648*k/95,a=x<=x0?0:2.8*Math.sin(Math.PI*(x-x0)/(648-x0))*Math.exp(-t*6)*Math.sin(t*110);
    q.points[k*3]=x;q.points[k*3+1]=sy(i,x)+a+bend*(x<=x0?x/(x0||1):(648-x)/(648-x0));q.points[k*3+2]=3.2+x*.0034
   }
   q.line.geometry.attributes.position.needsUpdate=true
  }
  pick.visible=false;hands.visible=showHands&&frame.showHands!==false&&!!notes.length;
  if(hands.visible){fretHand(a,b,k);pickingHand(notes,frame.pluck,frame.reduced?.35:smooth(t/Math.min(.11,frame.interval*.6)),up,k)}
  renderer.render(scene,camera)
 }
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,pitch,yaw,center,pan:e.shiftKey||e.button===2};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  if(!drag)return;
  director=false;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.pan){center=drag.center-dx*1000/canvas.clientWidth/zoom;following=false}
  else{pitch=drag.pitch+dy*.012;yaw=drag.yaw+dx*.009}
  refresh()
 });
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();director=false;const old=zoom;zoom=Math.max(.6,Math.min(4,zoom*Math.exp(-e.deltaY*.001)));
  if(!following)center+=(e.offsetX/canvas.clientWidth-.5)*1100*(1/old-1/zoom);
  refresh()
 },{passive:false});
 let showHands=true;
 function view(v){
  director=v==='director';following=v==='follow';const picking=v==='picking';
  zoom=following?3.25:picking?2.25:1;center=picking?600:330;
  pitch=v==='front'?0:picking?-.68:following?.47:-.32;roll=v==='front'?0:.055;yaw=v==='front'?0:picking?.51:following?-.19:.08;refresh()
 }
 canvas.ondblclick=()=>view('reset');
 new ResizeObserver(refresh).observe(canvas);
 return {update(f){frame=f;refresh()},view,hands(on){showHands=on;refresh()},wire(on){
  model.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.material.wireframe=on});refresh()
 }}
}
