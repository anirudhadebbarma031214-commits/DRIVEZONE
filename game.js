import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b7cf);
scene.fog = new THREE.Fog(0x91b7cf, 45, 230);
const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f3ff,0x34404a,2.0));
const sun = new THREE.DirectionalLight(0xfff0d2,2.5); sun.position.set(-40,70,30); sun.castShadow=true; scene.add(sun);

const mat=(c,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const roadMat=mat(0x252c33), lineMat=mat(0xe8e5d7), grassMat=mat(0x4b7654), buildingMats=[0x8798a6,0x9b8878,0x607d8b,0xb0a18d,0x69747d].map(c=>mat(c));
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grassMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(22,420),roadMat);road.rotation.x=-Math.PI/2;road.position.y=0;road.receiveShadow=true;scene.add(road);
for(let x of [-10.8,10.8]){let curb=new THREE.Mesh(new THREE.BoxGeometry(.35,.18,420),mat(0xb9c2c5));curb.position.set(x,.08,0);scene.add(curb)}
for(let z=-200;z<220;z+=12){let dash=new THREE.Mesh(new THREE.BoxGeometry(.18,.025,5),lineMat);dash.position.set(0,.025,z);scene.add(dash)}
for(let side of [-1,1]){
 for(let z=-190;z<210;z+=22){
  const w=8+Math.random()*7,h=9+Math.random()*24,d=10+Math.random()*7;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
  b.position.set(side*(18+w/2),h/2,z+Math.random()*5);b.castShadow=true;b.receiveShadow=true;scene.add(b);
  const windows=new THREE.Mesh(new THREE.BoxGeometry(w*.75,.12,.12),mat(0xffd98a,.35,.1));
  windows.position.set(b.position.x,h*.62,b.position.z-d/2-.07);scene.add(windows);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5,8),mat(0x263641));pole.position.set(side*12,2.5,z);scene.add(pole);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshBasicMaterial({color:0xffedb0}));lamp.position.set(side*12,5,z);scene.add(lamp);
 }
}
const car=new THREE.Group();scene.add(car);
const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.58,4.15),mat(0x08a9c9,.28,.55));body.position.y=.72;body.castShadow=true;car.add(body);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.92,.18,1.15),mat(0x08718f,.3,.5));hood.position.set(0,1.02,-1.35);car.add(hood);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.68,1.75),mat(0x152b38,.18,.35));cabin.position.set(0,1.25,.25);car.add(cabin);
const glass=new THREE.Mesh(new THREE.BoxGeometry(1.42,.48,.08),new THREE.MeshStandardMaterial({color:0x78d8eb,transparent:true,opacity:.35,metalness:.3,roughness:.1}));glass.position.set(0,1.32,-.64);car.add(glass);
for(let x of [-1.05,1.05])for(let z of [-1.35,1.35]){let wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,18),mat(0x111519));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.42,z);car.add(wheel)}
const dash=new THREE.Mesh(new THREE.BoxGeometry(1.85,.22,.48),mat(0x111c24));dash.position.set(0,1.05,-.45);car.add(dash);
car.position.set(0,0,0);

let speed=0, steer=0, heading=0, distance=0, cameraMode=0;
const keys={}; addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='c')cameraMode=(cameraMode+1)%2});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const touch={left:false,right:false,gas:false,brake:false};
function bind(id,k){const el=document.getElementById(id);if(!el)return;el.addEventListener('pointerdown',e=>{e.preventDefault();touch[k]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>touch[k]=false))}
bind('left','left');bind('right','right');bind('gas','gas');bind('brake','brake');
const speedEl=document.getElementById('speed'),gearEl=document.getElementById('gear'),rpmEl=document.getElementById('rpm'),rpmbar=document.getElementById('rpmbar');
const loading=document.getElementById('loading'),toast=document.getElementById('toast');
setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),500);toast.style.opacity='1';setTimeout(()=>toast.style.opacity='0',2600)},900);

function loop(){
 requestAnimationFrame(loop);
 const forward=keys.w||keys.arrowup||touch.gas, back=keys.s||keys.arrowdown||touch.brake;
 const left=keys.a||keys.arrowleft||touch.left, right=keys.d||keys.arrowright||touch.right;
 if(forward)speed=Math.min(speed+0.085,1.55);else if(back)speed=Math.max(speed-.13,-.45);else speed*=.985;
 if(keys[' '])speed*=.94;
 const steerInput=(right?1:0)-(left?1:0);
 steer=THREE.MathUtils.damp(steer,steerInput,.13,1/60);
 heading += steer*speed*.012;
 car.rotation.y=heading;
 distance += speed*.22;
 for(const o of scene.children){if(o.userData.moving){o.position.z+=speed*.22;if(o.position.z>22)o.position.z-=440;if(o.position.z< -418)o.position.z+=440}}
 car.position.x=THREE.MathUtils.clamp(car.position.x+steer*speed*.035,-8.8,8.8);
 let target,look;
 if(cameraMode===0){target=new THREE.Vector3(car.position.x,1.62,1.0);look=new THREE.Vector3(car.position.x+Math.sin(heading)*2,1.2,-18)}
 else{target=new THREE.Vector3(car.position.x,5.2,8);look=new THREE.Vector3(car.position.x,0,-18)}
 camera.position.lerp(target,.18);camera.lookAt(look);
 const km=Math.round(Math.abs(speed)*105);speedEl.innerHTML=String(km).padStart(3,'0')+' <small>KM/H</small>';
 gearEl.textContent='GEAR '+(km<5?1:Math.min(6,Math.floor(km/35)+1));
 rpmEl.textContent=forward?'ACCELERATING':'CRUISING';rpmbar.style.width=Math.min(100,km/1.8)+'%';
 renderer.render(scene,camera);
}
for(const o of scene.children){if(o.geometry && o.position.z!==0 && Math.abs(o.position.x)>11)o.userData.moving=true}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});