import * as THREE from 'three';
import './style.css';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91b5c8);scene.fog=new THREE.Fog(0x91b5c8,65,230);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
const hemi=new THREE.HemisphereLight(0xcce4ff,0x66513b,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1ad,3.2);sun.position.set(-45,70,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x647c55),road=mat(0x303941),sidewalk=mat(0xa6a08d),sand=mat(0xb9a17b),wall=mat(0xe0d3b8),white=mat(0xe8e7df),gold=mat(0xc69b4e,.35),dark=mat(0x202a35),glass= new THREE.MeshStandardMaterial({color:0x7ca2b4,metalness:.45,roughness:.2}),skin=mat(0x9b674a),cloth=mat(0x273f60);
const box=(w,h,d,m,x,y,z,parent=scene)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
const ground=box(420,.5,420,grass,0,-.35,0);ground.receiveShadow=true;
function roadLine(x,z,w,d){box(w,.12,d,road,x,.02,z);for(let i=-Math.floor(w/12);i<=Math.floor(w/12);i++)if(w>d)box(4,.025,.18,mat(0xd8d1b9),x+i*12,.09,z);else box(.18,.025,4,mat(0xd8d1b9),x,.09,z+i*12)}
roadLine(0,0,420,13);roadLine(0,0,13,420);roadLine(0,65,420,10);roadLine(65,0,10,420);
box(420,.2,4,sidewalk,0,.1,9);box(420,.2,4,sidewalk,0,.1,-9);box(4,.2,420,sidewalk,9,.1,0);box(4,.2,420,sidewalk,-9,.1,0);
const buildingColliders=[];
function building(x,z,w,d,h,color=wall){
 const g=new THREE.Group();scene.add(g);buildingColliders.push({x,z,halfW:w/2+.8,halfD:d/2+.8});
 const facade=mat(color),trim=mat(0x756b5e),frame=mat(0xe8dfcf),balcony=mat(0x9c9485);
 box(w,h,d,facade,x,h/2,z,g);box(w+1,.45,d+1,trim,x,h+.2,z,g);
 // Detailed window frames, sills and balcony rails on both street-facing sides.
 for(let y=2.2;y<h-1;y+=3.1)for(let xx=-w/2+1.2;xx<w/2-.5;xx+=3){
  for(const side of [-1,1]){
   const faceZ=z+side*(d/2+.09);
   box(1.16,1.55,.12,frame,x+xx,y,faceZ,g);
   box(.94,1.31,.08,glass,x+xx,y,faceZ+side*.07,g);
   box(1.2,.12,.24,trim,x+xx,y-.82,faceZ,g);
   box(.08,1.35,.1,trim,x+xx-.53,y,faceZ+side*.06,g);
   box(.08,1.35,.1,trim,x+xx+.53,y,faceZ+side*.06,g);
   if(y>3){box(1.35,.12,.65,balcony,x+xx,y-.9,faceZ+side*.32,g);box(1.35,.12,.08,frame,x+xx,y-.35,faceZ+side*.62,g);for(let bx=-.6;bx<=.61;bx+=.3)box(.055,.48,.055,frame,x+xx+bx,y-.6,faceZ+side*.62,g)}
  }
 }
 // Street entrance, awning, rooftop water tank and small ventilation units.
 box(1.5,2.5,.18,mat(0x594b3c),x,h>5?1.25:0.8,z-d/2-.13,g);
 box(1.8,.18,.65,mat(0xb58c53),x,2.65,z-d/2-.35,g);
 box(w*.55,.18,d*.55,trim,x,h+.48,z,g);
 const tank=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,1.25,12),mat(0x78868a));tank.position.set(x+w*.27,h+1.2,z+d*.2);tank.castShadow=true;g.add(tank);
 for(let ax=-1;ax<=1;ax+=2){box(.65,.55,.55,mat(0x9ba4a5),x+ax*w*.27,h+.8,z-d*.18,g)}
 return g
}
for(let x=-90;x<=90;x+=30)for(let z=-90;z<=90;z+=30){if(Math.abs(x)<22||Math.abs(z)<22|| (x>25&&z>25&&x<80&&z<80))continue;building(x,z,12+Math.random()*5,12+Math.random()*5,8+Math.random()*25,[0xd1c2a8,0xb9c5c8,0xd6d0c1,0x9eabb0][Math.floor(Math.random()*4)])}
function tree(x,z){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.2,9),mat(0x62452e));trunk.position.set(x,1,z);trunk.castShadow=true;scene.add(trunk);
 const leaves=mat(0x3e7148),leafLight=mat(0x527f4b);
 for(const [ox,oy,oz,sc] of [[0,2.9,0,1.35],[-.72,2.65,.15,.82],[.68,2.72,-.12,.88],[.12,3.55,.12,.8],[-.25,2.8,-.68,.72],[.35,2.8,.65,.75]]){
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(sc,1),Math.random()>.5?leaves:leafLight);crown.position.set(x+ox,oy,z+oz);crown.castShadow=true;scene.add(crown)
 }
}
for(let i=0;i<65;i++){let x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x)<13||Math.abs(z)<13)continue;tree(x,z)}

// Detailed street furniture: warm LED lamps, benches, planters and road drains.
function streetLamp(x,z){
 const pole=mat(0x303b43),glow=new THREE.MeshStandardMaterial({color:0xffe3a3,emissive:0x8a5d24,emissiveIntensity:.7});
 const p=new THREE.Group();scene.add(p);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.5,8),pole);shaft.position.y=2.75;p.add(shaft);
 const arm=box(.95,.09,.09,pole,.38,5.35,0,p);arm.rotation.z=-.12;
 const head=box(.55,.16,.32,pole,.78,5.15,0,p);box(.42,.035,.22,glow,.78,5.05,0,p);
 p.position.set(x,0,z);
 const light=new THREE.PointLight(0xffd99b,0,12,2);light.position.set(x+.78,5,z);scene.add(light);p.userData.light=light;
}
for(let q=-180;q<=180;q+=30){streetLamp(q,11);streetLamp(q,-11);streetLamp(11,q);streetLamp(-11,q)}
for(let x=-150;x<=150;x+=30)for(let z=-150;z<=150;z+=30){
 if(Math.abs(x)<16||Math.abs(z)<16)continue;
 const planter=new THREE.Mesh(new THREE.BoxGeometry(2.2,.55,1.2),mat(0x8c806d));planter.position.set(x,.28,z);planter.castShadow=true;scene.add(planter);
 const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),mat(0x477044));shrub.position.set(x,.95,z);shrub.castShadow=true;scene.add(shrub);
}
\n// Royal palace compound
box(62,.4,54,sand,48,.05,48);box(62,3,1.1,wall,48,1.5,21);box(1.1,3,54,wall,17,1.5,48);box(1.1,3,54,wall,79,1.5,48);box(62,3,1.1,wall,48,1.5,75);
building(48,49,30,23,13,0xe7d7b8);box(33,.7,26,gold,48,13.5,49);for(let x=35;x<=61;x+=6){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.5,4,12),white);c.position.set(x,15.8,37);scene.add(c);const cap=new THREE.Mesh(new THREE.ConeGeometry(1.5,2.5,12),gold);cap.position.set(x,19,37);scene.add(cap)}
box(4,7,1.2,gold,48,3.5,36);box(18,.5,3,gold,48,7,34);for(let x=34;x<64;x+=4){box(1.1,4,.5,gold,x,2,35)}
// gate, pool, garden
box(15,.6,8,mat(0x4c9aa4),28,.25,63);box(15,.25,8,glass,28,.3,63);
for(let x=25;x<=71;x+=8){tree(x,68)}
box(5,5,1,gold,31,2.5,21);box(5,5,1,gold,65,2.5,21);
const marker=new THREE.Mesh(new THREE.TorusGeometry(1.4,.16,8,24),gold);marker.rotation.x=Math.PI/2;marker.position.set(48,.35,19);scene.add(marker);
// Sheru Bhai — white lion boss character based on the supplied reference
const player=new THREE.Group();scene.add(player);
const fur=mat(0xf0eee7,.92),furLight=mat(0xfffcf3,.9),maneMat=mat(0xe4e0d7,.96),muzzleMat=mat(0xf8f4ec,.9),noseMat=mat(0x292323,.45),suitMat=mat(0xf7f6f1,.48),lapelMat=mat(0xe3e1da,.42),lensMat=new THREE.MeshStandardMaterial({color:0x171b20,metalness:.65,roughness:.18}),frameMat=mat(0x292521,.3);
function ell(parent,material,pos,scale,segments=20){const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,14),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function rod(parent,a,b,r,material){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),dir=v2.clone().sub(v1);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),10),material);m.position.copy(v1.add(v2).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());m.castShadow=true;parent.add(m);return m}
// White tailored suit, trousers and shoes
ell(player,suitMat,[0,1.55,0],[.66,.83,.38],24);ell(player,suitMat,[-.48,2.05,0],[.25,.24,.29]);ell(player,suitMat,[.48,2.05,0],[.25,.24,.29]);
const legL=new THREE.Group(),legR=new THREE.Group();player.add(legL,legR);
for(const g of [legL,legR]){ell(g,suitMat,[0,.53,0],[.21,.62,.23]);ell(g,mat(0xfaf9f5),[0,.12,.12],[.23,.12,.36])}
const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.58,1.95,0);armR.position.set(.58,1.95,0);player.add(armL,armR);
for(const [g,s] of [[armL,-1],[armR,1]]){rod(g,[0,0,0],[s*.12,-.68,.02],.17,suitMat);rod(g,[s*.12,-.68,.02],[s*.1,-1.18,.08],.14,suitMat);ell(g,fur,[s*.1,-1.28,.1],[.15,.17,.15])}
// Lion face and thick flowing white mane
ell(player,fur,[0,2.48,0],[.47,.48,.43]);ell(player,maneMat,[0,2.86,-.015],[.69,.72,.53],28);
for(let i=0;i<26;i++){const a=i*Math.PI*2/26,x=Math.cos(a)*.57,y=2.8+Math.sin(a)*.53;const tuft=ell(player,i%3===0?furLight:maneMat,[x,y,.015],[.16,.34,.16],12);tuft.rotation.z=-Math.cos(a)*.48}
ell(player,fur,[0,3.12,.13],[.48,.49,.42],24);
for(const x of [-.37,.37]){ell(player,fur,[x,3.38,.02],[.19,.22,.13]);ell(player,mat(0xc6b7a3),[x,3.39,.13],[.105,.13,.035])}
ell(player,muzzleMat,[0,2.96,.48],[.3,.22,.18]);ell(player,muzzleMat,[-.13,2.91,.56],[.19,.15,.13]);ell(player,muzzleMat,[.13,2.91,.56],[.19,.15,.13]);ell(player,noseMat,[0,3.03,.69],[.105,.075,.065]);rod(player,[0,2.99,.68],[0,2.88,.68],.018,noseMat);ell(player,mat(0x342a28),[0,2.79,.58],[.18,.075,.045]);
for(const x of [-.2,.2]){ell(player,mat(0x342a28),[x,3.17,.49],[.105,.075,.04]);ell(player,mat(0xe8d9c7),[x,3.14,.525],[.035,.025,.018])}
// Aviator sunglasses with gold bridge
for(const x of [-.205,.205]){ell(player,lensMat,[x,3.23,.51],[.19,.14,.045]);const rim=new THREE.Mesh(new THREE.TorusGeometry(.19,.018,8,28),frameMat);rim.scale.set(1,.74,1);rim.position.set(x,3.23,.545);player.add(rim)}
rod(player,[-.03,3.25,.56],[.03,3.25,.56],.018,gold);rod(player,[-.39,3.25,.5],[-.48,3.29,.35],.018,frameMat);rod(player,[.39,3.25,.5],[.48,3.29,.35],.018,frameMat);
// Jacket lapels, gold buttons, layered chains and pocket detail
const lapelL=ell(player,lapelMat,[-.22,1.98,.34],[.19,.55,.055]);lapelL.rotation.z=-.25;const lapelR=ell(player,lapelMat,[.22,1.98,.34],[.19,.55,.055]);lapelR.rotation.z=.25;
for(const y of [1.38,1.65])ell(player,gold,[.31,y,.36],[.045,.045,.025],12);
for(const [y,r] of [[2.43,.34],[2.25,.43]]){const chain=new THREE.Mesh(new THREE.TorusGeometry(r,.027,8,48,Math.PI),gold);chain.rotation.x=Math.PI;chain.position.set(0,y,.39);player.add(chain)}
ell(player,gold,[.49,2.35,.32],[.055,.075,.025],12);rod(player,[.48,2.3,.35],[.57,1.95,.36],.018,gold);
player.position.set(48,0,29); // Start inside the royal palace courtyard, facing the main entrance.
function addCarDetails(g){
 const chrome=mat(0xb8c2c8,.3),rubber=mat(0x15191d),lamp=new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0x33220a,roughness:.25}),tail=new THREE.MeshStandardMaterial({color:0xa91e22,emissive:0x260305});
 box(1.85,.16,.18,chrome,0,.63,-2.02,g);box(1.9,.16,.18,chrome,0,.63,2.02,g);
 box(1.05,.2,.12,dark,0,.86,-2.08,g);
 for(const x of [-.78,.78]){box(.42,.22,.12,lamp,x,1.02,-2.04,g);box(.4,.2,.12,tail,x,1.02,2.04,g);box(.18,.22,.35,chrome,x*1.22,1.18,-.35,g)}
 for(const x of [-1,1])for(const z of [-1.35,1.35]){
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.27,16),chrome);hub.rotation.z=Math.PI/2;hub.position.set(x*1.01,.43,z);g.add(hub);
  const center=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.29,12),dark);center.rotation.z=Math.PI/2;center.position.set(x*1.01,.43,z);g.add(center);
 }
 box(1.45,.08,.12,chrome,0,1.08,-.95,g);box(.08,.5,.08,chrome,-.94,1.15,.25,g);box(.08,.5,.08,chrome,.94,1.15,.25,g);
 for(const x of [-.48,.48]){const seat=box(.72,.12,.62,mat(0x343b43),x,1.45,-.12,g);seat.rotation.x=-.08}
 box(.06,.65,.06,chrome,0,1.2,.78,g);
}
const car=new THREE.Group();scene.add(car);box(2.2,.75,4,mat(0x9a222b),0,.8,0,car);box(1.75,.75,1.8,glass,0,1.48,-.15,car);for(const x of [-1,1])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.25,16),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x, .43,z);car.add(wheel)}addCarDetails(car);car.position.set(55,0,9);car.rotation.y=-Math.PI/2;
const garageCars=[car];let activeCar=car;
function makeExtraCar(color,x,z,kind='sports'){
 const g=new THREE.Group();scene.add(g);
 if(kind==='motorcycle'){
  const tireMat=mat(0x111316,.98),metal=mat(0x9da9ad,.32),seatMat=mat(0x22252a,.7);
  for(const wz of [-1.05,1.05]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.43,.105,10,20),tireMat);wheel.rotation.y=Math.PI/2;wheel.position.set(0,.48,wz);g.add(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.13,16),metal);hub.rotation.z=Math.PI/2;hub.position.set(0,.48,wz);g.add(hub)}
  rod(g,[0,.5,-1.05],[0,1.02,-.2],.075,metal);rod(g,[0,1.02,-.2],[0,.52,1.05],.075,metal);
  const tank=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),mat(color,.35));tank.scale.set(.55,.58,.82);tank.position.set(0,1.12,-.12);g.add(tank);
  box(.48,.18,.85,seatMat,0,1.2,.48,g);rod(g,[-.48,1.58,-.55],[.48,1.58,-.55],.045,metal);box(.22,.18,.22,mat(0xf8e8bd),0,1.25,-1.08,g);
  g.userData.vehicleType='motorcycle';g.userData.label='Superbike';
 }else{
  const isSuv=kind==='suv',isLambo=kind==='lamborghini',isFerrari=kind==='ferrari',isLimousine=kind==='limousine';
  const bodyW=isLimousine?2.35:isSuv?2.35:2.2, bodyH=isSuv?1.05:isLambo?.58:.75, bodyD=isLimousine?5.6:isSuv?4.5:4.1;
  box(bodyW,bodyH,bodyD,mat(color,isLambo||isFerrari?.28:.42),0,.8,0,g);
  const cabinH=isSuv?1.05:.72,cabinD=isLimousine?2.4:1.8;
  box(bodyW*.78,cabinH,cabinD,glass,0,.8+bodyH*.52,-.12,g);
  for(const wx of [-1,1])for(const wz of [-bodyD*.34,bodyD*.34]){const w=new THREE.Mesh(new THREE.CylinderGeometry(isSuv?.48:.42,isSuv?.48:.42,.25,20),dark);w.rotation.z=Math.PI/2;w.position.set(wx*bodyW*.47,.43,wz);g.add(w)}
  addCarDetails(g);
  if(kind==='police'){
   const roof=box(1.05,.16,.45,mat(0x172b54),0,1.72,-.1,g);
   box(.4,.2,.42,mat(0xd92727),-.34,1.88,-.1,g);box(.4,.2,.42,mat(0x246bff),.34,1.88,-.1,g);
   box(.5,.12,.12,mat(0xffffff),0,1.68,-bodyD*.48,g);
   g.userData.isPolice=true;
  }
  if(isLambo||isFerrari){const spoiler=box(1.55,.09,.28,dark,0,1.25,bodyD*.42,g);spoiler.rotation.x=.04;box(.32,.12,.65,mat(0x111820),0,.68,-bodyD*.48,g)}
  if(isSuv){box(.12,.65,.12,dark,-1.12,1.25,-.25,g);box(.12,.65,.12,dark,1.12,1.25,-.25,g)}
  if(isLimousine){box(.12,.18,1.3,gold,-1.19,1.25,.35,g);box(.12,.18,1.3,gold,1.19,1.25,.35,g)}
  g.userData.vehicleType=kind;g.userData.label=kind.toUpperCase();
 }
 g.position.set(x,0,z);garageCars.push(g);return g
}
function spawnPalaceFleet(){
 if(unlockedCars){toast('The royal garage is already fully stocked!');return;}
 const fleet=[
  ['lamborghini',0xf2c928],['ferrari',0xc51f2b],['suv',0x171d25],['limousine',0xe7e5df],
  ['sports',0x145c9c],['sports',0x171717],['motorcycle',0xd32626],['motorcycle',0x171717],['motorcycle',0xe4b52b]
 ];
 fleet.forEach(([kind,color],i)=>{const x=25+i*6.2,z=25;makeExtraCar(color,x,z,kind)});
 unlockedCars=true;toast('Royal garage unlocked: supercars, SUVs, limousine and superbikes!')
}

let helicopter=null,flying=false,invincible=false,nightLock=false,unlockedCars=false,wantedLevel=0;
let rotor=null;
spawnPalaceFleet(); // Populate the palace driveway after garage state is initialized.

const pedestrians=[];
function makePedestrian(x,z,index){
 const g=new THREE.Group();scene.add(g);
 const skinTone=[0x94664e,0xb47b5b,0x704a39,0xc28c68][index%4];
 const body=new THREE.Mesh(new THREE.BoxGeometry(.48,.82,.28),mat([0x31577b,0x8a493f,0x4b704d,0x8a7b48][index%4]),);body.position.y=1.15;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),mat(skinTone));head.position.y=1.78;head.castShadow=true;g.add(head);
 for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.62,.18),mat(0x30333a));leg.position.set(side*.13,.42,0);g.add(leg);const arm=new THREE.Mesh(new THREE.BoxGeometry(.14,.62,.16),mat(0x31577b));arm.position.set(side*.31,1.16,0);g.add(arm)}
 g.position.set(x,0,z);g.userData={walkPhase:index*.7,originX:x,originZ:z,route:index%2===0?1:-1};pedestrians.push(g);return g;
}
for(let i=0;i<18;i++){const lane=i%3;makePedestrian(-48+Math.floor(i/3)*17, lane===0? -11:lane===1?11:72, i)}
let policeCars=[],policeEnabled=true;
function spawnPolice(count=2){
 policeCars.forEach(p=>{scene.remove(p);const idx=garageCars.indexOf(p);if(idx>=0)garageCars.splice(idx,1)});policeCars=[];
 const n=Math.max(1,Math.min(8,Math.floor(Number(count)||2)));
 for(let i=0;i<n;i++){const p=makeExtraCar(0xeeeeea,-38+i*7,-8,'police');p.rotation.y=Math.PI/2;p.userData.isPolice=true;p.userData.patrolOffset=i*2;policeCars.push(p)}
 policeEnabled=true;toast(n+' police patrol cars are on duty around the city.');
}
spawnPolice(2);
function updatePedestrians(dt){
 for(const p of pedestrians){p.userData.walkPhase+=dt*(.8+p.userData.route*.05);p.position.x=p.userData.originX+Math.sin(p.userData.walkPhase)*4;p.position.z=p.userData.originZ+Math.cos(p.userData.walkPhase*.7)*2; p.rotation.y=Math.cos(p.userData.walkPhase)*.7;}
}
function updatePolice(dt){
 for(let i=0;i<policeCars.length;i++){
  const p=policeCars[i];if(inCar&&activeCar===p)continue;
  const target=player.position,dx=target.x-p.position.x,dz=target.z-p.position.z,dist=Math.hypot(dx,dz);
  if(wantedLevel>0&&policeEnabled&&dist>4){const speed=Math.min(9+wantedLevel*2,16);p.rotation.y=Math.atan2(dx,-dz);p.position.x+=(dx/dist)*speed*dt;p.position.z+=(dz/dist)*speed*dt;}
  else {p.position.x+=Math.sin(performance.now()*.00035+i)*.7*dt;p.position.z+=Math.cos(performance.now()*.0003+i)*.7*dt;}
  p.children.forEach((c,j)=>{if(c.material&&c.material.emissive){c.material.emissive.setHex(Math.floor(performance.now()/280)%2===0?0x220000:0x000022)}});
 }
 if(wantedLevel>0&&policeEnabled&&policeCars.some(p=>p.position.distanceTo(player.position)<3.2)&&!invincible){health=Math.max(0,health-dt*9);document.querySelector('#health').textContent='♥ '+Math.ceil(health);if(health<=0){player.position.set(48,0,29);health=100;wantedLevel=0;toast('Police caught Sheru Bhai! Back at the palace.');}}
}
function spawnHelicopter(){if(!helicopter){helicopter=new THREE.Group();scene.add(helicopter);const body=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat(0x263746,.42));body.scale.set(1.35,.62,1.9);helicopter.add(body);const cabin=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),glass);cabin.scale.set(1.05,.52,.9);cabin.position.set(0,.22,.65);helicopter.add(cabin);rod(helicopter,[0,0,-1.4],[0,.05,-4],.09,dark);ell(helicopter,gold,[0,.05,-4],[.22,.16,.22]);rod(helicopter,[-3.7,.85,0],[3.7,.85,0],.055,dark);rod(helicopter,[0,.85,-3.7],[0,.85,3.7],.055,dark);rotor=helicopter.children[helicopter.children.length-2];}helicopter.position.copy(player.position).add(new THREE.Vector3(0,5,0));flying=true;inCar=false;player.visible=false;document.querySelector('#driveControls').classList.add('hidden');toast('Helicopter ready! WASD move, SPACE rise, SHIFT descend.')}

const keys={};addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Backspace'){if(phoneOpen){phone(false);return;}document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden'));}keys[e.key.toLowerCase()]=true;if(e.key===' '){e.preventDefault();jump()}});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let moving=false,inCar=false,phoneOpen=false,money=2500,health=100,coins=0,gameStarted=false,velocityY=0,isJump=false,carSpeed=0,weather='sunny',dayTime=8;
const stick=document.querySelector('#stick'),joy=document.querySelector('#joystick');let joyVec={x:0,y:0},joyActive=false;
function joyStart(e){joyActive=true;joyMove(e)}function joyMove(e){if(!joyActive)return;const r=joy.getBoundingClientRect(),p=e.touches?e.touches[0]:e;let dx=p.clientX-(r.left+r.width/2),dy=p.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=35;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform=`translate(${dx}px,${dy}px)`;joyVec={x:dx/max,y:dy/max}}function joyEnd(){joyActive=false;joyVec={x:0,y:0};stick.style.transform='translate(0,0)'}joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);joyStart(e)});joy.addEventListener('pointermove',joyMove);joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}
function jump(){if(!inCar&&!isJump){velocityY=player.userData.jump||7;isJump=true}}
document.querySelector('#jumpBtn').onclick=jump;
function interact(){if(flying){flying=false;player.visible=true;player.position.copy(helicopter.position).add(new THREE.Vector3(0,-4.5,0));toast('You landed and exited the helicopter.')}else if(inCar){inCar=false;player.visible=true;document.querySelector('#driveControls').classList.add('hidden');toast('You exited your car.')}else if(garageCars.some(v=>player.position.distanceTo(v.position)<5)){const nearby=garageCars.reduce((a,b)=>player.position.distanceTo(a.position)<player.position.distanceTo(b.position)?a:b);nearby.userData.active=true;activeCar=nearby;inCar=true;player.visible=false;document.querySelector('#driveControls').classList.remove('hidden');toast('You entered your vehicle.')}else if(player.position.distanceTo(new THREE.Vector3(48,0,19))<8){coins+=1;money+=250;document.querySelector('#money').textContent='◆ $'+money.toLocaleString();toast('Mission marker reached! +$250');document.querySelector('#missionText').textContent='Visit the palace and explore';document.querySelector('#missionHint').textContent='Your next mission is coming soon.'}else toast('Explore the area to find something interesting.')}
document.querySelector('#interactBtn').onclick=interact;const legacyAction=document.querySelector('#action');if(legacyAction)legacyAction.onclick=interact;
document.querySelector('#accelerate').onpointerdown=()=>keys.w=true;document.querySelector('#accelerate').onpointerup=()=>keys.w=false;document.querySelector('#brake').onpointerdown=()=>keys.s=true;document.querySelector('#brake').onpointerup=()=>keys.s=false;document.querySelector('#exitCar').onclick=()=>{inCar=false;player.visible=true;document.querySelector('#driveControls').classList.add('hidden')};
function phone(show){phoneOpen=show;document.querySelector('#phone').classList.toggle('hidden',!show)}document.querySelector('#phoneBtn').onclick=()=>phone(true);document.querySelector('#closePhone').onclick=()=>phone(false);
document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{const a=b.dataset.app;const page=document.querySelector('#phonePage');if(a==='Cheats'){document.querySelector('#cheatPanel').classList.remove('hidden')}else if(a==='Map'){page.textContent='PALACE DISTRICT · You are at '+Math.round(player.position.x)+', '+Math.round(player.position.z)+'. Golden mission marker is shown on your map.'}else if(a==='Bank'){page.textContent='SHERU BANK · Available balance: $'+money.toLocaleString()+'. Account status: ACTIVE.'}else if(a==='Garage'){page.textContent='ROYAL GARAGE · Lamborghini, Ferrari, luxury SUV, limousine, sports cars and superbikes are parked outside. Walk near a vehicle and press ACTION to drive.'}else if(a==='Jobs'){page.textContent='AVAILABLE JOB · Palace exploration reward. Reach the golden ring to earn $250.'}else if(a==='Weather'){page.textContent='Current weather: '+weather.toUpperCase()+'. Day cycle: '+Math.floor(dayTime)+':00.'}else if(a==='Contacts'){page.textContent='CONTACTS · Asif Bhai — available soon. City Help — 112.'}else if(a==='Messages'){page.textContent='MESSAGES · Welcome Sheru Bhai! Explore your new palace.'}else if(a==='Camera'){page.textContent='CAMERA · Use your device screenshot to capture the current game view.'}else if(a==='Shop'){page.textContent='CITY SHOP · New outfits and vehicles will unlock as you progress.'}else if(a==='Music'){page.textContent='MUSIC PLAYER · Ambient city soundtrack is active.'}else{page.textContent='SETTINGS · Graphics: Auto. Audio: On.'}});
const guards=[];
function spawnBodyguards(count){
 const n=Math.max(1,Math.min(30,Math.floor(Number(count)||0)));guards.forEach(g=>scene.remove(g));guards.length=0;
 const suit=mat(0x171c25,.72),shirt=mat(0xd9dce0,.8),skinGuard=mat(0x93684e,.9),shoes=mat(0x090b0e,.9),glasses=mat(0x101820,.25);
 for(let i=0;i<n;i++){
  const g=new THREE.Group();scene.add(g);const col=i%2===0? suit:mat(0x252b33,.75);
  const torso=new THREE.Mesh(new THREE.BoxGeometry(.62,1.05,.34),col);torso.position.y=1.22;torso.castShadow=true;g.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,14,12),skinGuard);head.position.y=1.95;head.castShadow=true;g.add(head);
  const shades=new THREE.Mesh(new THREE.BoxGeometry(.34,.09,.08),glasses);shades.position.set(0,1.99,.19);g.add(shades);
  for(const x of [-.18,.18]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.2,.62,.23),col);leg.position.set(x,.43,0);g.add(leg);const shoe=new THREE.Mesh(new THREE.BoxGeometry(.22,.14,.36),shoes);shoe.position.set(x,.12,.06);g.add(shoe);const arm=new THREE.Mesh(new THREE.BoxGeometry(.19,.76,.22),col);arm.position.set(x*2,1.25,0);g.add(arm)}
  const row=Math.floor(i/8),slot=i%8;g.position.set(35+slot*3.7,0,32+row*2.7);g.rotation.y=Math.PI;g.userData.isBodyguard=true;guards.push(g);
 }
 toast(n+' bodyguards deployed at the palace entrance!');
}
const cheats={
CARSPAWN:()=>{const dir=new THREE.Vector3(Math.sin(player.rotation.y),0,-Math.cos(player.rotation.y));const p=player.position.clone().add(dir.multiplyScalar(5));const spawned=makeExtraCar(0x1c6b9b,p.x,p.z);spawned.rotation.y=player.rotation.y;toast('A car spawned in front of you! Walk near it and press ACTION.');},
SHERU999:()=>{money+=999999;document.querySelector('#money').textContent='◆ $'+money.toLocaleString();},
GOLD500:()=>{money+=500;document.querySelector('#money').textContent='◆ $'+money.toLocaleString();},
SPEEDX:()=>{player.userData.speed=12;toast('Speed boost active!')},
SUPERJUMP:()=>{player.userData.jump=16;toast('Super jump active!')},
GODMODE:()=>{invincible=!invincible;health=100;document.querySelector('#health').textContent='♥ 100'+(invincible?' ✦':'');toast(invincible?'God mode ON':'God mode OFF')},
NIGHTMODE:()=>{nightLock=true;dayTime=22;toast('Night mode locked')},
SUNNYDAY:()=>{weather='sunny';scene.fog.color.set(0x91b5c8);scene.fog.near=65;scene.fog.far=230;toast('Clear sunny weather')},
RAINWORLD:()=>{weather='rain';scene.fog.color.set(0x667b89);scene.fog.near=35;scene.fog.far=170;toast('Stormy weather enabled')},
POLICEOFF:()=>{wantedLevel=0;policeEnabled=false;toast('Police pursuit disabled.')},
POLICEON:()=>{policeEnabled=true;if(!policeCars.length)spawnPolice(2);toast('City police patrol enabled.')},
WANTED:()=>{wantedLevel=Math.max(1,Math.min(5,Number(document.querySelector('#cheatInput').value.match(/\\d+/)?.[0]||1)));policeEnabled=true;toast('Wanted level '+wantedLevel+' — police are chasing you!')},
FLYHIGH:()=>spawnHelicopter(),
ALLUNLOCK:()=>spawnPalaceFleet(),
LAMBORGHINI:()=>{const p=player.position.clone().add(new THREE.Vector3(0,0,-7));makeExtraCar(0xf2c928,p.x,p.z,'lamborghini');toast('Lamborghini delivered to the palace!')},
BIKES:()=>{for(let i=0;i<3;i++)makeExtraCar([0xc51f2b,0x171717,0xe4b52b][i],32+i*5,22,'motorcycle');toast('Three superbikes delivered!')},
GUARDS:()=>spawnBodyguards(Number(document.querySelector('#guardCount')?.value||8)),
BIGPALACE:()=>{player.position.set(48,0,42);flying=false;inCar=false;player.visible=true;document.querySelector('#driveControls').classList.add('hidden');toast('Teleported inside the royal palace')}
};
function activateCheat(){
 const raw=document.querySelector('#cheatInput').value.trim().toUpperCase();
 const policeMatch=raw.match(/^POLICE\\s+(\\d{1,2})$/);
 const wantedMatch=raw.match(/^WANTED\\s*[:= ]\\s*(\\d)$/);
 if(policeMatch){const n=Number(policeMatch[1]);if(n<1||n>8){document.querySelector('#cheatMessage').textContent='Choose 1 to 8 police cars.';return}spawnPolice(n);document.querySelector('#cheatMessage').textContent='✓ '+n+' POLICE CARS ON DUTY';return}
 if(wantedMatch){wantedLevel=Math.max(1,Math.min(5,Number(wantedMatch[1])));policeEnabled=true;document.querySelector('#cheatMessage').textContent='✓ WANTED LEVEL '+wantedLevel;toast('Police are chasing you!');return}
 const guardMatch=raw.match(/^(?:GUARDS?|BODYGUARDS?)\s*[:= ]\s*(\d{1,2})$/);
 if(guardMatch){const n=Number(guardMatch[1]);if(n<1||n>30){document.querySelector('#cheatMessage').textContent='Choose 1 to 30 guards.';return}spawnBodyguards(n);document.querySelector('#cheatMessage').textContent='✓ '+n+' BODYGUARDS SPAWNED';return}
 if(cheats[raw]){cheats[raw]();document.querySelector('#cheatMessage').textContent='✓ '+raw+' ACTIVATED';toast(raw+' activated!')}
 else document.querySelector('#cheatMessage').textContent='Invalid code. Try GUARDS 8 or a listed code.'
}
document.querySelector('#activateCheat').onclick=activateCheat;document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).classList.add('hidden'));document.querySelector('#cheatBtn').onclick=()=>document.querySelector('#cheatPanel').classList.remove('hidden');
document.querySelector('#menuBtn').onclick=()=>document.querySelector('#menuPanel').classList.remove('hidden');document.querySelector('#playBtn').onclick=()=>{gameStarted=true;player.position.set(48,0,29);player.rotation.y=0;document.querySelector('#menuPanel').classList.add('hidden');toast('Welcome home, Sheru Bhai! Your royal palace awaits.')};document.querySelector('#resumeBtn').onclick=()=>document.querySelector('#menuPanel').classList.add('hidden');
const helpButton=document.querySelector('#helpBtn');if(helpButton)helpButton.onclick=()=>toast('Move: joystick / WASD. Action: enter car or reach the golden ring. Phone: bottom right.');
function update(dt){updatePedestrians(dt);let forward=0,side=0;if(keys.w||keys.arrowup)forward=1;if(keys.s||keys.arrowdown)forward=-1;if(keys.a||keys.arrowleft)side=-1;if(keys.d||keys.arrowright)side=1;forward+=-joyVec.y;side+=joyVec.x;const len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len}
if(flying){const h=helicopter.position;h.x+=(side*12)*dt;h.z+=(-forward*12)*dt;if(keys[' '])h.y+=9*dt;if(keys.shift)h.y-=9*dt;h.y=Math.max(1.5,Math.min(35,h.y));player.position.copy(h);player.position.y-=5;helicopter.rotation.z=-side*.12;if(rotor)rotor.rotation.y+=dt*35;}else if(inCar){if(keys.w)carSpeed=Math.min(carSpeed+dt*8,20);else if(keys.s)carSpeed=Math.max(carSpeed-dt*13,-7);else carSpeed*=.985;activeCar.rotation.y-=side*dt*1.8;activeCar.translateZ(-carSpeed*dt);player.position.copy(activeCar.position)}else{const sp=player.userData.speed||5;const nx=player.position.x+side*sp*dt,nz=player.position.z-forward*sp*dt;const blocked=buildingColliders.some(b=>Math.abs(nx-b.x)<b.halfW&&Math.abs(nz-b.z)<b.halfD);if(!blocked){player.position.x=nx;player.position.z=nz;}if(len>.08){player.rotation.y=Math.atan2(side,-forward);moving=true}else moving=false;velocityY-=18*dt;player.position.y+=velocityY*dt;if(player.position.y<0){player.position.y=0;velocityY=0;isJump=false}}if(!inCar){const swing=moving?Math.sin(performance.now()*.012)*.42:0;armL.rotation.x=swing;armR.rotation.x=-swing;legL.rotation.x=-swing*.65;legR.rotation.x=swing*.65;}
player.position.x=THREE.MathUtils.clamp(player.position.x,-195,195);player.position.z=THREE.MathUtils.clamp(player.position.z,-195,195);
const target=inCar?activeCar.position:player.position;const behind=new THREE.Vector3(Math.sin(player.rotation.y)*8,5.5,Math.cos(player.rotation.y)*8);const desired=target.clone().add(behind);camera.position.lerp(desired,.09);camera.lookAt(target.x,target.y+1.4,target.z);
updatePolice(dt);if(!nightLock)dayTime=(dayTime+dt*.035)%24;const night=dayTime>19||dayTime<6;sun.intensity=night?.45:3.2;scene.background.set(night?0x111d32:weather==='rain'?0x71818c:0x91b5c8);scene.fog.color.copy(scene.background);document.querySelector('#clock').textContent=(night?'NIGHT ':'DAY ')+String(Math.floor(dayTime)).padStart(2,'0')+':'+String(Math.floor((dayTime%1)*60)).padStart(2,'0');if(invincible){health=100;document.querySelector('#health').textContent='♥ 100 ✦'}
}
let prev=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-prev)/1000,.04);prev=now;update(dt);renderer.render(scene,camera)}camera.position.set(48,7,39);camera.lookAt(48,1,29);requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
setTimeout(()=>{const l=document.querySelector('#loading');l.style.opacity='0';setTimeout(()=>l.remove(),650)},1500);
