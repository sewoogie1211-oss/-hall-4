import * as T from './vendor/three.module.min.js';

export function buildRoom(scene) {
  const surfaces = [], overhead = new T.Group();
  scene.add(overhead);
  const mat = (color, options={}) => new T.MeshStandardMaterial({color, roughness:.8, ...options});
  function grain(color, amount, repeat, wood=false) {
    const c=document.createElement('canvas'); c.width=c.height=128;
    const g=c.getContext('2d'); g.fillStyle=color; g.fillRect(0,0,128,128);
    let seed=39431;
    const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
    for(let i=0;i<3400;i++){ g.fillStyle=random()>.5?'rgba(35,25,17,'+amount+')':'rgba(255,250,230,'+amount+')';g.fillRect(random()*128,random()*128,wood?random()*36+2:2,1); }
    const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(...repeat);tex.colorSpace=T.SRGBColorSpace;
    return mat(0xffffff,{map:tex});
  }
  const plaster=grain('#bcb89f',.12,[3,2]), wood=grain('#795438',.22,[2,2],true), floor=grain('#a89e85',.25,[5,7]);
  const dark=mat(0x403e34), steel=mat(0x676b60,{metalness:.5}), tile=mat(0xcbcfbb), porcelain=mat(0xe1dfca,{roughness:.28}), fabric=grain('#727966',.25,[3,4]);
  const mesh=(shape,m,x,y,z,parent=scene)=>{const o=new T.Mesh(shape,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
  const box=(x,y,z,w,h,d,m,parent)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
  const oval=(x,y,z,w,h,d,m)=>{const o=mesh(new T.SphereGeometry(1,32,16),m,x,y,z);o.scale.set(w,h,d);return o;};
  function rod(a,b,r,m,parent=scene){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const o=mesh(new T.CylinderGeometry(r,r,v.length(),10),m,0,0,0,parent);o.position.copy(p.addScaledVector(v,.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
  box(0,-.12,0,4.12,.24,5.92,floor);
  function wall(nx,nz){const group=new T.Group();scene.add(group);surfaces.push({nx,nz,group});return group;}
  const rear=wall(0,-1),front=wall(0,1),left=wall(-1,0),right=wall(1,0);
  for(const [x,group] of [[-2,left],[2,right]]){box(x,1.32,0,.13,2.64,5.85,plaster,group);box(x*.966,.11,0,.045,.22,5.8,dark,group);}
  // Narrow window cut into the end wall.
  box(-1.55,1.32,-2.9,.9,2.64,.13,plaster,rear);box(.59,1.32,-2.9,2.82,2.64,.13,plaster,rear);
  box(-.96,.66,-2.9,.28,1.32,.13,plaster,rear);box(-.96,2.55,-2.9,.28,.18,.13,plaster,rear);
  box(-.96,1.89,-2.92,.28,1.14,.035,mat(0xdae1d2,{emissive:0x999e91}),rear);
  for(const y of [1.34,1.88,2.45]) box(-.96,y,-2.82,.33,.045,.12,steel,rear);
  box(0,1.32,2.9,4,2.64,.13,plaster,front);box(-.42,1.02,2.81,.92,2.04,.07,wood,front);box(-.42,1.55,2.754,.065,.065,.04,steel,front);box(-.05,1,2.74,.13,.045,.07,steel,front);
  box(-.42,2.47,2.77,.42,.21,.15,mat(0x282b29,{roughness:.12}),front);
  const ceiling=box(0,2.7,0,4.12,.12,5.92,plaster); 
  // Fixed furniture with angle plates at the floor.
  function feet(x,z,w,d,h){for(const dx of [-1,1])for(const dz of [-1,1]){const px=x+dx*w/2,pz=z+dz*d/2;box(px,h/2,pz,.055,h,.055,steel);box(px,.025,pz,.13,.04,.13,dark);}}
  feet(-.35,.66,1.02,.55,.78);box(-.35,.8,.66,1.2,.075,.72,wood);box(-.35,.68,.66,1.1,.17,.59,wood);
  feet(-.35,1.42,.36,.36,.45);box(-.35,.47,1.42,.45,.055,.43,wood);box(-.35,.69,1.62,.43,.38,.05,wood);
  feet(-1.43,-1.24,.77,1.89,.38);box(-1.43,.4,-1.24,.91,.13,2.03,wood);box(-1.43,.51,-1.24,.87,.12,1.99,fabric);box(-1.43,.60,-1.94,.62,.09,.35,porcelain);
  // Grouted wet area and low partition with an open entry.
  for(let i=0;i<5;i++)for(let j=0;j<8;j++)box(.38+i*.35,.025,-2.70+j*.35,.343,.05,.343,tile);
  box(.19,.41,-1.72,.11,.82,2.25,tile);box(.19,.83,-1.72,.15,.035,2.28,porcelain);
  // An open tub with a recessed bottom and four enamel sides.
  box(1.44,.15,-1.92,.84,.20,1.73,porcelain);
  for(const x of [1.04,1.84])box(x,.32,-1.92,.09,.53,1.75,porcelain);
  for(const z of [-2.75,-1.09])box(1.44,.32,z,.76,.53,.09,porcelain);
  rod([1.55,.73,-2.76],[1.55,.73,-2.56],.028,steel);
  oval(.65,.26,-1.24,.19,.26,.22,porcelain);oval(.65,.44,-1.24,.23,.11,.30,porcelain);oval(.65,.535,-1.23,.155,.025,.21,dark);box(.65,.63,-1.54,.37,.45,.14,porcelain);
  box(1.65,.53,-.63,.12,.94,.12,porcelain);oval(1.65,.96,-.63,.31,.12,.23,porcelain);oval(1.65,1.05,-.63,.22,.04,.16,mat(0xa8ada0));rod([1.65,1.05,-.82],[1.65,1.22,-.82],.025,steel);rod([1.65,1.22,-.82],[1.65,1.22,-.68],.025,steel);
  box(-.28,2.59,-.1,.37,.07,1.14,steel,overhead);box(-.28,2.53,-.1,.22,.07,1.04,mat(0xfaf4d7,{emissive:0xbab695}),overhead);
  for(let i=0;i<9;i++)box(-.28,2.47,-.60+i*.125,.33,.019,.018,dark,overhead);
  for(const x of [-.445,-.115])box(x,2.49,-.1,.016,.07,1.04,dark,overhead);
  const sky=new T.HemisphereLight(0xfff4dc,0x777869,2);scene.add(sky);
  const sun=new T.DirectionalLight(0xfff1d5,2.5);sun.position.set(-4,8,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025;scene.add(sun);
  const lamp=new T.PointLight(0xffecd3,18,10,2);lamp.position.set(-.28,2.36,-.1);scene.add(lamp);
  return (camera,inside)=>{ceiling.visible=inside;overhead.visible=true;for(const {nx,nz,group} of surfaces)group.visible=inside || camera.position.x*nx+camera.position.z*nz < (nx?2:2.9);};
}
