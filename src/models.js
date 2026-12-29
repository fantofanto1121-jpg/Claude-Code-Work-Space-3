import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
export const CARS2=['suv','suv_luxury','taxi','police_car','hatchback_sports','van','truck','truck_flat'],CARS3=['delivery_van','garbage_truck','ambulance'];
export const NAMES=['sedan_sports',...CARS2,...CARS3,'bush','bush_large','tree_oak','tree_fat','tree_pine','building_a','building_b','building_c','building_d','building_e','building_f'];
export async function loadModels(base,onp){
  const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),M={};let n=0;
  await Promise.all(NAMES.map(async k=>{const g=await L.loadAsync(base+k+'.glb');g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const n=o.material.name;if(n==='leafsGreen')o.material.color.set('#5f8f45');if(n==='leafsDark')o.material.color.set('#41704a');if(n==='grass')o.material.color.set('#6c9a4a');if(n==='woodBark')o.material.color.set('#8a6247');o.material.roughness=.55;o.material.metalness=.05}});M[k]=g.scene;onp?.(++n/NAMES.length)}));
  // 緑の車が多いので、一部は車体の色を塗り替える
  recolor(M.truck,212,.8);recolor(M.suv,268,.55);recolor(M.hatchback_sports,44,.18,1.55);
  return M;
}
function recolor(root,hue,sat,lum=1){
  let tex;root.traverse(o=>{if(!o.isMesh||!o.material.map)return;if(!tex){const src=o.material.map,img=src.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
    const d=g.getImageData(0,0,c.width,c.height),p=d.data,col=new THREE.Color(),h={};
    for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255,THREE.SRGBColorSpace);col.getHSL(h,THREE.SRGBColorSpace);if(h.h>.3&&h.h<.48&&h.s>.3){col.setHSL(hue/360,h.s*sat,Math.min(.86,h.l*lum),THREE.SRGBColorSpace);const x=col.getStyle(THREE.SRGBColorSpace).match(/\d+/g);p[i]=+x[0];p[i+1]=+x[1];p[i+2]=+x[2]}}
    g.putImageData(d,0,0);tex=new THREE.CanvasTexture(c);for(const k of['flipY','colorSpace','wrapS','wrapT','magFilter','minFilter','channel'])tex[k]=src[k];tex.offset.copy(src.offset);tex.repeat.copy(src.repeat)}
    o.material=o.material.clone();o.material.map=tex});
}
