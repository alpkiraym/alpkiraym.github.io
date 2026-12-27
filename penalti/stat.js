import * as T from './three.module.min.js';
// Stat: çim, çizgiler, kale, file, tribün, ışıklar, top
export const GW=3.66,GH=2.44,BR=.11;
let tohum=11;const r=()=>(tohum=tohum*16807%2147483647)/2147483647,ar=(a,b)=>a+r()*(b-a);
const tuval=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function cim(){return tuval(512,512,(x,w,h)=>{x.fillStyle='#8f9f84';x.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const a=r()*w,b=r()*h,l=ar(3,10),v=ar(70,185)|0;x.strokeStyle=`rgba(${v*.86|0},${v},${v*.68|0},.55)`;x.lineWidth=ar(.6,1.5);x.beginPath();x.moveTo(a,b);x.lineTo(a+ar(-3,3),b-l);x.stroke()}
  for(let i=0;i<50;i++){const a=r()*w,b=r()*h,R=ar(20,70),g=x.createRadialGradient(a,b,0,a,b,R);g.addColorStop(0,r()<.5?'rgba(40,50,20,.13)':'rgba(230,235,180,.10)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-R,b-R,2*R,2*R)}})}
function kalabalik(){return tuval(2048,1024,(x,w,h)=>{x.fillStyle='#1a1e27';x.fillRect(0,0,w,h);const S=14,rh=h/S,forma=['#a81c24','#c22730','#8d1720','#1d3f8f','#2a55b5','#d9d9d6','#30343d','#1b1e25','#5a4a3a','#747a80','#c9a13a','#e8e6df'],ten=['#d9a884','#c68d66','#a9714c','#7c4d33','#e4bb9a'];
  for(let j=0;j<S;j++){const y=j*rh;x.fillStyle='#333947';x.fillRect(0,y+rh*.8,w,rh*.2);for(let a=0;a<w;a+=ar(25,31)){if(r()<.05)continue;const s=ar(.9,1.12),cy=y+rh*.36+ar(-7,5),X=a+ar(0,6),b=ar(.7,1);
    x.save();x.translate(X,cy);x.scale(s,s);x.filter='none';x.globalAlpha=1;x.fillStyle=forma[r()*forma.length|0];x.beginPath();x.moveTo(-13,40);x.quadraticCurveTo(-14,12,-5,10);x.lineTo(5,10);x.quadraticCurveTo(14,12,13,40);x.fill();
    if(r()<.16){x.strokeStyle=ten[r()*5|0];x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(-9,14);x.lineTo(-13,-14);x.moveTo(9,14);x.lineTo(13,-14);x.stroke()}
    x.fillStyle=ten[r()*5|0];x.beginPath();x.ellipse(0,0,7,9,0,0,7);x.fill();x.fillStyle=['#1a120c','#2d1e12','#0f0f10','#51402c'][r()*4|0];x.beginPath();x.ellipse(0,-3.5,7.6,7,0,Math.PI,0);x.fill();
    x.fillStyle=`rgba(6,8,14,${(1-b)*.8})`;x.beginPath();x.ellipse(0,14,16,30,0,0,7);x.fill();x.restore()}
    const g=x.createLinearGradient(0,y,0,y+rh);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,y,w,rh)}})}
function topDoku(){const f=(1+Math.sqrt(5))/2,p=[],V=T.Vector3;for(const a of[-1,1])for(const b of[-f,f])p.push(new V(0,a,b),new V(a,b,0),new V(b,0,a));p.forEach(v=>v.normalize());const hx=[];
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(p[i].dot(p[j])>.4&&p[j].dot(p[k])>.4&&p[i].dot(p[k])>.4)hx.push(p[i].clone().add(p[j]).add(p[k]).normalize());
  const W=768,H=384,mk=(fn)=>tuval(W,H,x=>{const d=x.createImageData(W,H),v=new V;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const th=(j+.5)/H*Math.PI,ph=(i+.5)/W*Math.PI*2;v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));
    let a=-9,b=-9,pen=0;for(const q of p){const s=v.dot(q)+.0195;if(s>a){b=a;a=s;pen=1}else if(s>b)b=s}for(const q of hx){const s=v.dot(q)-.0;if(s>a){b=a;a=s;pen=0}else if(s>b)b=s}
    const e=Math.min(1,(a-b)/.022);d.data.set([...fn(pen,e),255],(j*W+i)*4)}x.putImageData(d,0,0)});
  return[mk((q,e)=>{const s=e<.5?.55:1,n=(Math.random()-.5)*8;return(q?[26,27,32]:[240,240,236]).map(v=>v*s+n)}),mk((q,e)=>{const v=90+165*Math.sqrt(e);return[v,v,v]})]}
export function kur(sc){
  sc.background=new T.Color('#070b16');sc.fog=new T.Fog('#0d1424',45,130);
  sc.add(new T.HemisphereLight('#c4d2f0','#39482f',1.15));
  const g=new T.DirectionalLight('#fff6e6',2.7);g.position.set(-13,24,20);g.target.position.set(0,0,8);g.castShadow=true;g.shadow.mapSize.set(2048,2048);Object.assign(g.shadow.camera,{left:-15,right:15,top:19,bottom:-17,near:4,far:62});g.shadow.bias=-.0006;g.shadow.normalBias=.02;g.shadow.radius=3;sc.add(g,g.target);
  for(const[a,b,c,k]of[[20,20,16,1.1],[-16,18,-18,.9],[16,18,-18,.7]]){const l=new T.DirectionalLight('#e6eeff',k);l.position.set(a,b,c);sc.add(l)}
  // çim şeritleri
  const ct=cim();ct.wrapS=ct.wrapT=T.RepeatWrapping;
  for(let i=-3;i<14;i++){const z=i*5.5,t=ct.clone();t.repeat.set(36,2.2);t.offset.set(0,(i*.37)%1);t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(90,5.5),new T.MeshStandardMaterial({map:t,color:i&1?'#63874a':'#50753c',roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(0,0,z+2.75);m.receiveShadow=true;sc.add(m)}
  const cz=new T.MeshStandardMaterial({color:'#eef2ea',roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),L=(x,z,w,d)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),cz);m.rotation.x=-Math.PI/2;m.position.set(x,.004,z);m.receiveShadow=true;sc.add(m)};
  L(0,0,68,.12);for(const s of[-1,1]){L(s*20.16,8.25,.12,16.5);L(s*9.16,2.75,.12,5.5);L(s*34,33,.12,66)}L(0,16.5,40.4,.12);L(0,5.5,18.4,.12);L(0,52.5,68,.12);
  const sp=new T.Mesh(new T.CircleGeometry(.12,24),cz);sp.rotation.x=-Math.PI/2;sp.position.set(0,.004,11);sc.add(sp);
  const a0=Math.acos(5.5/9.15),yay=new T.Mesh(new T.RingGeometry(9.09,9.21,48,1,-Math.PI/2-a0,2*a0),cz);yay.rotation.x=-Math.PI/2;yay.position.set(0,.004,11);sc.add(yay);
  // direkler
  const dm=new T.MeshStandardMaterial({color:'#fbfbfb',roughness:.28,metalness:.05}),boru=(a,b,R=.06,m=dm)=>{const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(R,R,d.length(),18),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;o.receiveShadow=true;sc.add(o)},V=(x,y,z)=>new T.Vector3(x,y,z);
  const px=GW+.06,py=GH+.06;boru(V(-px,0,0),V(-px,py+.06,0));boru(V(px,0,0),V(px,py+.06,0));boru(V(-px,py,0),V(px,py,0));
  const gm=new T.MeshStandardMaterial({color:'#8d949c',roughness:.5});for(const s of[-px,px]){boru(V(s,py,0),V(s,py-.02,-.9),.02,gm);boru(V(s,py-.02,-.9),V(s,0,-2),.02,gm);boru(V(s,.02,0),V(s,.02,-2),.025,gm)}boru(V(-px,.02,-2),V(px,.02,-2),.025,gm);
  // file
  const pos=[],ix=[],bz=.13,nx=Math.round(2*px/bz),yol=s=>{const u=.9,k=Math.hypot(1.1,py),t=s*(u+k);return t<u?[py-.03*Math.sin(t/u*3.14),-t]:[py*(1-(t-u)/k),-.9-1.1*(t-u)/k-.10*Math.sin((t-u)/k*3.14)]},ns=Math.round((.9+2.74)/bz);
  for(let j=0;j<=ns;j++)for(let i=0;i<=nx;i++){const[y,z]=yol(j/ns);pos.push(lerp(-px,px,i/nx),y,z);const n=j*(nx+1)+i;if(i<nx)ix.push(n,n+1);if(j<ns)ix.push(n,n+nx+1)}
  for(const s of[-px,px]){const o=pos.length/3,R=[];const na=19,nb=15;for(let j=0;j<=na;j++)for(let i=0;i<=nb;i++){const y=py*j/na,d=.9+1.1*(1-y/py);pos.push(s,y,-d*i/nb);const n=o+j*(nb+1)+i;if(i<nb)ix.push(n,n+1);if(j<na)ix.push(n,n+nb+1)}}
  const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(pos,3));ng.setIndex(ix);const file=new T.LineSegments(ng,new T.LineBasicMaterial({color:'#e9eef2',transparent:true,opacity:.42}));file.frustumCulled=false;sc.add(file);const ana=Float32Array.from(pos);
  const fileHareket=(h,t)=>{const p=ng.attributes.position,k=h?Math.exp(-t*2.1)*Math.min(1,t*10)*(.72+.28*Math.cos(t*13)):0;if(!k&&!file.userData.k)return;file.userData.k=k;for(let i=0;i<p.count;i++){const X=ana[i*3],Y=ana[i*3+1],Z=ana[i*3+2];if(!h){p.setXYZ(i,X,Y,Z);continue}const q=k?k*Math.exp(-((X-h.x)**2+(Y-h.y)**2+(Z-h.z)**2)/.55):0;p.setXYZ(i,X+q*h.dx*.55,Y+q*h.dy*.3,Z+q*h.dz*.62)}p.needsUpdate=true};
  // reklam panoları
  const rk=tuval(2048,64,(x,w,h)=>{const b=[['#0f3f9c','PENALTI','#fff'],['#b3141c','GOL','#fff'],['#0c0f16','FRİKİK','#f3d24a'],['#f1f1ee','GİRAY AKADEMİ','#123'],['#0a6b48','FAIR PLAY','#fff']];b.forEach(([c,t,f],i)=>{const q=w/5;x.fillStyle=c;x.fillRect(i*q,0,q,h);x.fillStyle=f;x.font='800 46px "Barlow Condensed",Arial Narrow,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,(i+.5)*q,h/2+3)})});rk.wrapS=T.RepeatWrapping;
  const pano=(w,x,z,ry)=>{const t=rk.clone();t.repeat.set(w/30,1);t.needsUpdate=true;const m=new T.Mesh(new T.BoxGeometry(w,.95,.12),[0,0,0,0,1,0].map(k=>k?new T.MeshBasicMaterial({map:t,color:'#c4c4c4'}):new T.MeshStandardMaterial({color:'#15181f'})));m.position.set(x,.48,z);m.rotation.y=ry;m.castShadow=true;sc.add(m);return m};
  const arka=pano(76,0,-6.6,0);pano(66,-37.5,33,Math.PI/2);pano(66,37.5,33,-Math.PI/2);pano(76,0,60,Math.PI);
  // tribünler
  const kt=kalabalik();kt.wrapS=T.RepeatWrapping;const bet=new T.MeshStandardMaterial({color:'#20252e',roughness:.9}),kats=[];
  const tribun=(w,x,z,ry)=>{const G=new T.Group();G.position.set(x,0,z);G.rotation.y=ry;sc.add(G);
    for(const[y,d,h,e]of[[1.4,0,9.5,.56],[10.2,8.6,9.5,.66]]){const t=kt.clone();t.repeat.set(w/19,1);t.offset.x=r();t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:'#dfe4ee'}));m.rotation.x=-e*1.0;m.position.set(0,y+h/2*Math.cos(e),-d-h/2*Math.sin(e));G.add(m);kats.push(m);
      const b=new T.Mesh(new T.BoxGeometry(w,1.5,.3),bet);b.position.set(0,y-.75,-d+.1);G.add(b)}
    const c=new T.Mesh(new T.BoxGeometry(w,.5,13),new T.MeshStandardMaterial({color:'#12161e'}));c.position.set(0,20.5,-10);c.rotation.x=.08;G.add(c);const ar2=new T.Mesh(new T.PlaneGeometry(w,22),new T.MeshBasicMaterial({color:'#0a0e17'}));ar2.position.set(0,10,-16);G.add(ar2);
    const ser=new T.Mesh(new T.BoxGeometry(w*.92,.16,.3),new T.MeshBasicMaterial({color:'#f4f8ff'}));ser.position.set(0,20.4,-3.6);G.add(ser)};
  tribun(84,0,-12,0);tribun(92,-42,30,Math.PI/2);tribun(92,42,30,-Math.PI/2);tribun(84,0,66,Math.PI);
  const pr=tuval(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(240,246,255,.75)');g.addColorStop(.4,'rgba(170,195,255,.16)');g.addColorStop(1,'rgba(120,150,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const sm=new T.SpriteMaterial({map:pr,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false});for(const[x,y,z]of[[-30,24,-15],[-12,23,-16],[12,23,-16],[30,24,-15],[-42,24,10],[42,24,10],[-42,24,45],[42,24,45],[-14,24,68],[14,24,68]])for(let i=0;i<3;i++){const s=new T.Sprite(sm);s.position.set(x+(i-1)*1.6,y,z);s.scale.setScalar(6.5);sc.add(s)}
  // yakın çim telleri
  const bl=new T.BufferGeometry();bl.setAttribute('position',new T.Float32BufferAttribute([-.0035,0,0,.0035,0,0,.004,.034,.006],3));bl.setAttribute('normal',new T.Float32BufferAttribute([0,1,.2,0,1,.2,0,1,.2],3));
  const N=11000,tel=new T.InstancedMesh(bl,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),N),o=new T.Object3D(),c=new T.Color();for(let i=0;i<N;i++){const R=4.2*Math.sqrt(r()),q=r()*6.28;o.position.set(Math.cos(q)*R,0,Math.sin(q)*R);o.rotation.set(ar(-.3,.3),r()*6.28,ar(-.3,.3));o.scale.set(ar(.7,1.3)*(1.02-R/4.3),ar(.45,1.0)*Math.min(1,1.5*(1.02-R/4.3)),1);o.updateMatrix();tel.setMatrixAt(i,o.matrix);tel.setColorAt(i,c.setHSL(ar(.25,.31),ar(.28,.42),ar(.12,.24)))}tel.receiveShadow=true;tel.frustumCulled=false;sc.add(tel);
  const[tm,tb]=topDoku(),top=new T.Mesh(new T.SphereGeometry(BR,40,28),new T.MeshStandardMaterial({map:tm,bumpMap:tb,bumpScale:1.2,roughness:.38}));top.castShadow=true;top.receiveShadow=true;sc.add(top);
  return{arka,file,top,tel,fileHareket,kats,isik:g}
}
const lerp=(a,b,t)=>a+(b-a)*t;
