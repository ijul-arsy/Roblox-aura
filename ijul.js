// Ijul: custom Roblox-style hero built from the existing Nox rig and baked shapes.
import {THREE,V3,mat,M} from "./gl.js";
import {nox} from "./cast.js";

export function ijul(){
  const H=nox();
  H.name="ijul";

  // Keep the layered black hair and long coat; remove the hood for a clean high-neck look.
  if(H.torso.children[1]) H.torso.children[1].visible=false;
  if(H.torso.children[0]?.material?.U?.cA) H.torso.children[0].material.U.cA.value.set(.018,.018,.023);
  if(H.pock) H.pock.visible=false;
  if(H.bowl) H.bowl.visible=false;
  if(H.spoon) H.spoon.visible=false;

  const shirt=mat(9,{cA:[.018,.018,.023],kA:.92,kB:.12});
  const silver=mat(5,{cA:[.68,.73,.80],kA:.28,kB:.18});

  // Raised black collar over the shirt.
  M(new THREE.CylinderGeometry(.72,.78,.64,32,1,false),shirt,[0,4.96,.02],H.torso);

  // Fine silver necklace following the front of the chest.
  const chainCurve=new THREE.CatmullRomCurve3([
    V3(-.68,4.65,1.02),V3(-.56,4.28,1.20),V3(-.30,4.02,1.30),
    V3(0,3.91,1.33),V3(.30,4.02,1.30),V3(.56,4.28,1.20),V3(.68,4.65,1.02)
  ]);
  M(new THREE.TubeGeometry(chainCurve,48,.035,8,false),silver,null,H.torso);

  // Small silver cross pendant.
  M(new THREE.BoxGeometry(.15,.58,.10),silver,[0,3.66,1.36],H.torso);
  M(new THREE.BoxGeometry(.40,.14,.11),silver,[0,3.78,1.37],H.torso);
  M(new THREE.SphereGeometry(.075,12,10),silver,[0,4.00,1.34],H.torso);

  // One cross earring on the character's right ear (x = -1 from the front view).
  M(new THREE.TorusGeometry(.15,.035,8,20),silver,[-1.22,1.55,.88],H.head);
  M(new THREE.BoxGeometry(.09,.34,.08),silver,[-1.22,1.30,.90],H.head);
  M(new THREE.BoxGeometry(.23,.085,.08),silver,[-1.22,1.38,.90],H.head);

  // Neutral standing pose for the character sheet; no bowl or spoon props.
  H.idle=(ts=0)=>{
    H.stand(ts,.35);
    H.headPose(.02+.018*Math.sin(ts*1.4),.025*Math.sin(ts*.6),.015*Math.sin(ts*.5));
    H.arm.forEach((a,i)=>{
      const side=i?1:-1;
      a.ik([side*2.72,.35,.55],{pole:[side*.8,-.2,-.8],f:[-side*.1,-1,.1],p:[-side,0,.1]});
      a.setHand("relax");
      a.hand.visible=true;
      a.hand.scale.setScalar(1.02);
    });
    H.pock.visible=false;
    H.bowl.visible=false;
    H.spoon.visible=false;
  };
  H.idle(0);
  H.expr({eye:.38,smile:0,brow:.06});
  return H;
}
