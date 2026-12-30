// Ijul — main Roblox avatar, rebuilt to follow the Goth Black reference sheet.
import {THREE,V3,mat,M} from "./gl.js";
import {nox} from "./cast.js";

export function ijul(){
  const H=nox();
  H.name="ijul";

  const black=mat(9,{cA:[.012,.011,.016],kA:.92,kB:.08,kC:5});
  const hairMat=mat(3,{vc:0,cA:[.012,.010,.015],kA:1,kB:.02});
  const silver=mat(5,{cA:[.72,.76,.82],kA:.25,kB:.12});
  const darkSilver=mat(5,{cA:[.32,.35,.40],kA:.35,kB:.10});

  // Keep the face clearly human-skin toned; only hair and clothing are black.
  const faceSkin=mat(2,{vc:1,cA:[.76,.57,.45],kA:1,kB:2,uF:[0,.3,0,0],uE:[0,0,1,-1]});
  H.face=faceSkin;
  const faceMesh=H.head.children.find(o=>o.name==="head");
  if(faceMesh){faceMesh.material=faceSkin;faceMesh.castShadow=false;faceMesh.receiveShadow=false;}

  // Remove Nox's hood/scarf-like pieces and recolor the existing long coat,
  // shirt, sleeves, trousers and boots to the reference's all-black outfit.
  if(H.torso.children[1]) H.torso.children[1].visible=false; // hood
  if(H.torso.children[3]) H.torso.children[3].visible=false; // old collar pad
  if(H.pock) H.pock.visible=false;
  if(H.bowl) H.bowl.visible=false;
  if(H.spoon) H.spoon.visible=false;
  const recolor=(root,material)=>{
    root.traverse(o=>{if(o.isMesh){o.material=material;o.castShadow=true;o.receiveShadow=true;}});
  };
  if(H.torso.children[0]) recolor(H.torso.children[0],black); // shirt
  if(H.torso.children[2]) recolor(H.torso.children[2],black); // long coat
  H.arm.forEach(a=>{recolor(a.sh,black);recolor(a.el,black);});
  H.leg.forEach(l=>{recolor(l.hip,black);recolor(l.knee,black);recolor(l.ank,black);});

  // High black neckline, visible above the coat.
  M(new THREE.CylinderGeometry(.72,.78,.48,32),black,[0,4.98,.02],H.torso);

  // Layered, tousled black hair: rounded crown plus separate tapered locks.
  // The original Nox hair has a contrasting light streak, so replace it.
  const oldHair=H.head.children.find(o=>o.name==="nHair");
  if(oldHair) oldHair.visible=false;
  const cap=M(new THREE.SphereGeometry(1,24,18),hairMat,[0,1.42,-.02],H.head,{s:[1.24,.82,1.08]});
  cap.castShadow=false;cap.receiveShadow=false;
  const lock=(x,y,z,sx,sy,sz,rz=0,rx=0)=>{
    const g=M(new THREE.ConeGeometry(1,1.65,7,1),hairMat,[x,y,z],H.head,{s:[sx,sy,sz],r:[rx,0,rz]});
    g.position.y-=.18;
    g.castShadow=false;g.receiveShadow=false;
    return g;
  };
  // Side and rear layers create a shaggy silhouette instead of tall spikes.
  for(const s of [-1,1]){
    lock(s*1.02,1.35,-.02,.42,.95,.48,s*.48,-.10);
    lock(s*1.12,1.05,.25,.34,.88,.38,s*.66,.18);
    lock(s*.86,1.72,-.18,.38,.70,.42,s*.55,-.12);
  }
  // Long uneven bangs fall over the forehead and partly cover the eyes.
  lock(-.64,1.58,.83,.40,.90,.28,-.30,.24);
  lock(-.20,1.72,.91,.38,1.02,.27,-.10,.18);
  lock(.28,1.65,.90,.38,.92,.28,.16,.20);
  lock(.68,1.48,.78,.34,.82,.26,.38,.18);
  // A few short crown layers add depth without changing the blocky Roblox style.
  lock(-.48,2.02,.12,.42,.60,.38,-.32,-.12);
  lock(.12,2.08,-.02,.44,.62,.38,.10,-.14);
  lock(.62,1.98,-.08,.40,.58,.36,.34,-.12);

  // Thin silver chain and small cross pendant at the base of the neck.
  const chainCurve=new THREE.CatmullRomCurve3([
    V3(-.62,4.70,1.02),V3(-.52,4.40,1.18),V3(-.28,4.20,1.27),
    V3(0,4.12,1.30),V3(.28,4.20,1.27),V3(.52,4.40,1.18),V3(.62,4.70,1.02)
  ]);
  M(new THREE.TubeGeometry(chainCurve,48,.028,8,false),silver,null,H.torso);
  M(new THREE.BoxGeometry(.12,.42,.08),silver,[0,3.92,1.34],H.torso);
  M(new THREE.BoxGeometry(.30,.11,.09),silver,[0,4.02,1.35],H.torso);
  M(new THREE.SphereGeometry(.055,12,10),darkSilver,[0,4.19,1.31],H.torso);

  // One dangling cross earring on the character's RIGHT ear (character POV).
  M(new THREE.TorusGeometry(.13,.028,8,20),silver,[-1.20,1.45,.90],H.head);
  M(new THREE.BoxGeometry(.075,.29,.065),silver,[-1.20,1.22,.92],H.head);
  M(new THREE.BoxGeometry(.20,.075,.07),silver,[-1.20,1.30,.93],H.head);

  // Quiet neutral pose for front/back character reference renders.
  H.idle=(ts=0)=>{
    H.stand(ts,.35);
    H.headPose(.012+.012*Math.sin(ts*1.2),.018*Math.sin(ts*.5),.01*Math.sin(ts*.4));
    H.arm.forEach((a,i)=>{
      const side=i?1:-1;
      a.ik([side*2.72,.35,.55],{pole:[side*.8,-.2,-.8],f:[-side*.1,-1,.1],p:[-side,0,.1]});
      a.setHand("relax");
      a.hand.visible=true;
      a.hand.scale.setScalar(1.02);
    });
    if(H.pock) H.pock.visible=false;
    if(H.bowl) H.bowl.visible=false;
    if(H.spoon) H.spoon.visible=false;
  };
  H.idle(0);
  H.expr({eye:.38,smile:0,brow:.02});
  return H;
}
