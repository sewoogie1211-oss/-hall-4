import * as T from './vendor/three.module.min.js';
import {buildRoom} from './room.js';
import {stops} from './exhibits.js';
const $=id=>document.getElementById(id);
const hall=new URLSearchParams(location.search).get('hall')==='4'?4:5;
const available=stops.slice(0,hall===4?6:9);
const roomName=hall===4?'조사실의 거실':'조사실의 욕실';
$('title').textContent=roomName;$('hall').textContent='제 '+hall+' 전시관';document.title=hall+'관 · '+roomName;
document.querySelector('nav a[href="?hall='+hall+'"]').setAttribute('aria-current','page');
$('desc').textContent=hall===4?'가구가 고정된 자리와 창의 폭을 살펴보세요. 이 방에서는 누가 누구를 볼 수 있었을까요?':'조사실과 욕실 사이에는 낮은 칸막이가 있습니다. 방 안과 카메라에서 보이는 모습을 비교해 보세요.';
const stage=$('stage'), scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.025,80);
scene.background=new T.Color(0x202623);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{ $('hint').textContent='3D 표시 불가 · 관찰 지점 목록을 이용하세요'; }
const canRender=Boolean(renderer);
let updateRoom=()=>{};
let modelReady=false;
if(renderer){
  buildRoom(scene).then(update=>{
    updateRoom=update; modelReady=true; draw();
    stage.dataset.ready='true';
    if(!active) $('hint').textContent='드래그로 회전 · 휠로 확대 · 번호를 눌러 관찰';
  }).catch(err=>{console.error(err);$('hint').textContent='모델을 불러오지 못했습니다. HTTP 주소와 room.glb 파일을 확인하세요.';});
}
if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('scene').append(renderer.domElement);}
let angle=.67, elevation=.67, distance=7.9, active=null, yaw=0,pitch=0;
const pins=[],btns=[],vector=p=>new T.Vector3(...p);
const target=new T.Vector3(0,1.0,0), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const eyeTexture=renderer?new T.WebGLRenderTarget(1,1):null;
const lensScene=new T.Scene(),lensCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const lens=new T.ShaderMaterial({uniforms:{frame:{value:eyeTexture?.texture},aspect:{value:1}},vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D frame;uniform float aspect;varying vec2 v;
void main(){vec2 p=(v-.5)*2.;p.x*=aspect;float r=length(p);if(r>1.){gl_FragColor=vec4(.06,.065,.06,1.);return;}float f=tan(r*1.20)/tan(1.20);vec2 q=p*(f/max(r,.0001));q.x/=aspect;gl_FragColor=texture2D(frame,.5+.5*q);
#include <colorspace_fragment>
}`});
lensScene.add(new T.Mesh(new T.PlaneGeometry(2,2),lens));
function draw(){
 if(!renderer)return;
 if(active){camera.position.copy(vector(active.eye));camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);}
 else{const d=distance*Math.max(1,1.15/camera.aspect);camera.position.set(Math.sin(angle)*Math.cos(elevation)*d,Math.sin(elevation)*d+1.0,Math.cos(angle)*Math.cos(elevation)*d);camera.lookAt(target);}
 updateRoom(camera,!!active);camera.updateMatrixWorld();
 if(active?.view==='peep'){renderer.setRenderTarget(eyeTexture);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(lensScene,lensCam);}
 else renderer.render(scene,camera);
  if(!active && modelReady){
   const placed=[], w=stage.clientWidth, h=stage.clientHeight;
   available.forEach((s,i)=>{
     const p=vector(s.at).project(camera);
     const x=T.MathUtils.clamp((p.x+1)*w/2,22,w-22);
     const base=T.MathUtils.clamp((1-p.y)*h/2,24,h-24);
     const offsets=[0,-40,40,-80,80,-120,120];
     const y=offsets.map(d=>base+d).find(y=>y>20 && y<h-20 && placed.every(q=>Math.hypot(x-q.x,y-q.y)>39))??base;
     placed.push({x,y});pins[i].style.left=x+'px';pins[i].style.top=y+'px';
   });
 }
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;lens.uniforms.aspect.value=w/h;eyeTexture.setSize(w,h);camera.updateProjectionMatrix();draw();}
function ask(){if(active?.quiz){$('prompt').textContent=active.quiz;$('question').showModal();}}
let timer=0;
function change(s){
 clearTimeout(timer);$('fade').style.opacity=reduced.matches?'0':'1';
 timer=setTimeout(()=>{
 const previous=active;active=s;stage.className=s?.view||'';$('pins').hidden=!!s||!canRender;$('list').hidden=!!s;$('detail').hidden=!s;
 $('sectionTitle').textContent=s?'관찰 기록':'관찰 지점';
 $('mode').textContent=s?(s.view==='peep'?'외시경':s.view==='cctv'?'CCTV · 모의 화면':'1인칭 관람'):'공간 관찰';
 $('hint').textContent=!canRender?'3D 표시 불가 · 관찰 자료 읽기':s?(s.view?'고정된 관찰 시점':'드래그 또는 방향키로 주변 관찰'):'드래그로 회전 · 번호를 눌러 관찰';
 camera.fov=s?.view==='peep'?138:s?.view==='cctv'?80:s?60:42;camera.updateProjectionMatrix();
 if(s){$('item').textContent=s.name;$('note').textContent=s.note;$('quiz').hidden=!s.quiz;
 const d=vector(s.look||s.at).sub(vector(s.eye)).normalize();yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(d.y);$('back').focus({preventScroll:true});}
 else if(previous){btns[available.indexOf(previous)]?.focus({preventScroll:true});}
 const pt=s?.eye||(hall===4?[-.3,0,.6]:[1.2,0,-1.4]);$('dot').setAttribute('cx',35+pt[0]*21);$('dot').setAttribute('cy',44+pt[2]*15);
 draw();$('fade').style.opacity='0';if(s?.auto)ask();
 },reduced.matches?0:145);
}
available.forEach((s,i)=>{const n=String(i+1).padStart(2,'0'),b=document.createElement('button'),num=document.createElement('b');num.textContent=n;b.append(num,s.name);b.onclick=()=>change(s);$('list').append(b);btns.push(b);
 const p=document.createElement('button');p.textContent=n;p.className='pin';p.setAttribute('aria-label',n+' '+s.name);p.onclick=b.onclick;$('pins').append(p);pins.push(p);});
$('pins').hidden=!canRender;$('back').onclick=()=>change(null);$('quiz').onclick=ask;
const input=$('scene');let drag=null;
function rotate(dx,dy){if(active?.view)return;if(active){yaw-=dx*.008;pitch=T.MathUtils.clamp(pitch-dy*.008,-1.48,1.48);}else{angle-=dx*.008;elevation=T.MathUtils.clamp(elevation+dy*.006,.32,1.35);}draw();}
input.onpointerdown=e=>{if(!e.isPrimary)return;drag=[e.clientX,e.clientY];input.setPointerCapture(e.pointerId);};
input.onpointermove=e=>{if(!drag||!e.isPrimary)return;rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];};
input.onlostpointercapture=()=>drag=null;
input.onwheel=e=>{if(active)return;e.preventDefault();distance=T.MathUtils.clamp(distance+Math.sign(e.deltaY)*.55,5.4,12);draw();};
input.onkeydown=e=>{const a={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(a){e.preventDefault();rotate(...a);}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!$('question').open)change(null);});
new ResizeObserver(resize).observe(stage);resize();if(hall===5){$('dot').setAttribute('cx',51);$('dot').setAttribute('cy',27);}

