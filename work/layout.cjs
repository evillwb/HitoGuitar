const fs=require('fs'),vm=require('vm'),assert=require('assert'),{parseHTML}=require('linkedom');
const {document}=parseHTML(fs.readFileSync('outputs/HitoGuitar.html','utf8'));
let canvas=document.getElementById('neck'),ops=[],line=[],state=[];
const paint={globalAlpha:1,setTransform(){},clearRect(){ops=[]},beginPath(){line=[]},closePath(){},moveTo(x,y){line.push(x,y)},lineTo(x,y){line.push(x,y)},arc(x,y,r){line=[x,y,r]},stroke(){ops.push(['stroke',this.globalAlpha,this.strokeStyle,this.lineWidth,line])},fill(){ops.push([line.length===3?'circle':'poly',this.globalAlpha,this.fillStyle,1,line])},fillText(t,x,y){ops.push(['text',this.globalAlpha,this.fillStyle,parseInt(this.font.match(/\d+/)[0]),[x,y],String(t)])},createLinearGradient(){return {stops:[],addColorStop(a,c){this.stops.push(c)}}},save(){state.push(this.globalAlpha)},restore(){this.globalAlpha=state.pop()},fillRect(){}};
canvas.getContext=()=>paint;canvas.clientWidth=850;canvas.clientHeight=302;
let now=2000;
const env={console,document,window:{scrollTo(){},addEventListener(){}},devicePixelRatio:1,localStorage:{},clearTimeout,setTimeout,clearInterval,setInterval,cancelAnimationFrame(){},requestAnimationFrame(){},performance:{now:()=>now}};
Object.assign(paint,{ellipse(){},bezierCurveTo(){},quadraticCurveTo(){},clip(){},translate(){},rotate(){}});
const ctx=vm.createContext(env),run=src=>vm.runInContext(src,ctx);
for(let script of document.querySelectorAll('script'))if(!script.id)run(script.textContent);
assert.equal(document.querySelectorAll('.item').length,12);
for(let [w,h] of [[850,302],[342,242]]){
 canvas.clientWidth=w;canvas.clientHeight=h;
 for(let [id,i] of [[0,0],[2,0],[4,0],[7,4],[9,11]]){
  run('loadLesson('+id+');mark('+i+',true)');now+=610;run('draw()');
  assert(ops.length>110);assert(ops.every(a=>a[4].every(Number.isFinite)));
  fs.writeFileSync('work/art'+w+'-'+id+'.json',JSON.stringify([w,h,ops]));
  for(let op of ops.filter(o=>o[2]==='#c3baff')){
    let [x,y]=op[4];assert(x>=0&&x<=w&&y>=0&&y<=h);
    let note=run('viewHit('+x+','+y+')');
    if(!run('steps[pos].some(n=>n.s==='+note.s+'&&n.f==='+note.f+')'))console.log('hit',w,id,x,y,note)
  }
 }
}
run("$('hand').click()");assert(!run('handOn'));run("$('hand').click()");assert(run('handOn'));
console.log('Parsed app, loaded lessons, toggled views, checked 10 projected scenes');
