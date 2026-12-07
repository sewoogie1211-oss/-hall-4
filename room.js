import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';

export async function buildRoom(scene) {
  const {scene: room} = await new GLTFLoader().loadAsync(new URL('./room.glb', import.meta.url).href);
  scene.add(room);
  const walls = [];
  room.traverse(object => {
    if (!object.isMesh) return;
    if (object.userData.wallSide) walls.push(object);
    object.castShadow = true;
    object.receiveShadow = true;
  });
  scene.add(new T.HemisphereLight(0xc0d1cb, 0x827160, 0.8));
  const key = new T.DirectionalLight(0xd8e4d7, 1.35);
  key.position.set(3,5,2); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024); key.shadow.bias=-0.0005;
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});key.shadow.camera.updateProjectionMatrix();
  scene.add(key);
  const fixture=new T.PointLight(0xc8dcba,6,7,2);
  fixture.position.set(0,2.30,.23); scene.add(fixture);
  const windowLight=new T.PointLight(0xb3d6df,4,4,2);
  windowLight.position.set(-.62,1.72,-2.12);scene.add(windowLight);
  return function updateWalls(camera, inside) {
    const {x,z}=camera.position;
    const visible={left:x>0,right:x<0,front:z<0,rear:z>0,roof:false};
    for(const wall of walls) wall.visible=inside || visible[wall.userData.wallSide];
  };
}
