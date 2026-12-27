import * as T from './three.module.min.js';
// Oyuncu: kendi ürettiğimiz model (oyuncu.json + .bin), kemikli
export async function yukle(base='./'){
  const h=await (await fetch(base+'oyuncu.json')).json(),o={};
  await Promise.all(['saha','kaleci','baraj'].map(async k=>{const b=await (await fetch(base+k+'.bin')).arrayBuffer();
    o[k]=h[k].map(m=>{const g=new T.BufferGeometry(),n=m.nv,p=new Int16Array(b,m.pos,n*3),f=new Float32Array(n*3);for(let i=0;i<n*3;i++)f[i]=p[i]/15000;
      g.setAttribute('position',new T.BufferAttribute(f,3));
      const nr=new Int8Array(b,m.nor,n*3),nf=new Float32Array(n*3);for(let i=0;i<n*3;i++)nf[i]=nr[i]/127;g.setAttribute('normal',new T.BufferAttribute(nf,3));
      g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,m.bi,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,m.bw,n*4),4,true));
      const uv=new Uint16Array(b,m.uv,n*2);g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,m.idx,m.nt*3),1));
      g.userData.reg=new Uint8Array(b,m.reg,n);return g})}));
  o.bones=h.bones;return o}
function forma(c1,c2,no,ad){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle=c1;x.fillRect(0,0,1024,512);
  const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#ffffff18');g.addColorStop(1,'#00000030');x.fillStyle=g;x.fillRect(0,0,1024,512);
  x.fillStyle=c2;x.globalAlpha=.10;for(let i=-4;i<30;i++)x.fillRect(i*40,0,14,512);x.globalAlpha=1;
  x.fillStyle=c2;x.textAlign='center';x.font='700 56px "Barlow Condensed",Arial Narrow,Arial';x.fillText(no,300,196);
  x.font='700 34px "Barlow Condensed",Arial Narrow,Arial';x.fillText(ad.toLocaleUpperCase('tr'),768,140,190);x.font='800 190px "Barlow Condensed",Arial Narrow,Arial';x.fillText(no,768,312);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let cloth;function kumas(){if(cloth)return cloth;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64);for(let i=0;i<4096;i++){const a=i%64,b=i>>6,v=128+((a^b)&2?22:-22)+Math.random()*30;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);cloth=new T.CanvasTexture(c);cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(60,30);return cloth}
export class Oyuncu{
  constructor(M,tur,r){ // r: {forma,yazi,sort,corap,krampon,ten,sac,eldiven,no,ad}
    const map={};this.b=map;this.root=new T.Group();const list=M.bones.map(([n])=>{const b=new T.Bone();b.name=n;map[n]=b;return b});
    this.rest={};const at=n=>{const q=M.bones.find(z=>z[0]===n);return new T.Vector3(q[2],q[3],q[4])};
    for(const[n,p]of M.bones){const v=at(n);if(p){v.sub(at(p));map[p].add(map[n])}map[n].position.copy(v);this.rest[n]=v.clone()}
    this.root.add(map.pelvis);this.root.updateMatrixWorld(true);const sk=new T.Skeleton(list);
    const [gs,gb]=M[tur],pal=[r.forma,r.sort,r.ten,r.corap,r.krampon,r.sac,'#f2efe9','#2c1b12',r.dudak||'#a8584c',r.eldiven||r.ten].map(c=>new T.Color(c));
    const key=tur+JSON.stringify(pal.map(c=>c.getHex()));M.havuz=M.havuz||{};let g=M.havuz[key];if(!g){g=M.havuz[key]=gb.clone();const n=g.attributes.position.count,col=new Float32Array(n*3),P=g.attributes.position;
    for(let i=0;i<n;i++){const k=g.userData.reg?g.userData.reg[i]:gb.userData.reg[i],c=pal[k];let f=1;const y=P.getY(i);
      if(k===3&&y>.405&&y<.43)col.set(pal[0].toArray(),i*3);else{if(k===2&&y>1.55&&y<1.61&&P.getZ(i)>.03)f=.93;col.set([c.r*f,c.g*f,c.b*f],i*3)}}
    g.setAttribute('color',new T.BufferAttribute(col,3))}
    this.tex=forma(r.forma,r.yazi,r.no,r.ad);
    const a=new T.SkinnedMesh(gs,new T.MeshStandardMaterial({map:this.tex,roughness:.82,bumpMap:kumas(),bumpScale:.6})),b=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}));
    for(const m of[a,b]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.root.add(m);m.bind(sk,new T.Matrix4())}
    this.meshes=[a,b]}
  isim(r){this.meshes[0].material.map.dispose();this.meshes[0].material.map=forma(r.forma,r.yazi,r.no,r.ad)}
  goster(v){this.root.visible=v}
  poz(p){for(const n in this.b){const v=p[n]||[0,0,0];this.b[n].rotation.set(v[0],v[1],v[2])}}
  // kol ucu hedefe: iki kemikli ters kinematik
  uzan(s,hedef,kutup){const A=this.b['arm'+s],F=this.b['fore'+s],Hn=this.b['hand'+s],V=T.Vector3,l1=this.rest['fore'+s].length(),l2=this.rest['hand'+s].length();
    const S=A.getWorldPosition(new V),d=hedef.clone().sub(S),D=Math.min(d.length(),l1+l2-.004);d.normalize();const a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))));
    const k=kutup.clone().addScaledVector(d,-kutup.dot(d)).normalize(),E=S.clone().addScaledVector(d,Math.cos(a)*l1).addScaledVector(k,Math.sin(a)*l1);
    const don=(b,cocuk,yon)=>{const q=b.parent.getWorldQuaternion(new T.Quaternion).invert();b.quaternion.setFromUnitVectors(this.rest[cocuk].clone().normalize(),yon.clone().normalize().applyQuaternion(q));b.updateMatrixWorld(true)};
    don(A,'fore'+s,E.clone().sub(S));don(F,'hand'+s,S.clone().addScaledVector(d,D).sub(E));Hn.rotation.set(0,0,0);Hn.updateMatrixWorld(true)}
  bas(y=0){this.root.updateMatrixWorld(true);const v=new T.Vector3;let m=9;for(const s of'LR'){for(const q of[[0,-.082,-.05],[s==='L'?.015:-.015,-.082,.17]]){v.set(...q).applyMatrix4(this.b['foot'+s].matrixWorld);m=Math.min(m,v.y)}}this.root.position.y+=y-m;this.root.updateMatrixWorld(true)}
}
