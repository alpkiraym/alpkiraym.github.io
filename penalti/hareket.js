import * as T from './three.module.min.js';
// Hareketler: hepsi zamanın işlevi, böylece tekrar gösterim ve iki cihaz aynı görüntüyü üretir
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
export function harman(a,b,t){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const p=a[k]||[0,0,0],q=b[k]||[0,0,0];o[k]=[0,1,2].map(i=>mix(p[i],q[i],t))}return o}
const DUR={spine:[.04,0,0],armL:[0,0,-.2],armR:[0,0,.2],foreL:[-.25,0,0],foreR:[-.25,0,0],thighL:[-.04,0,.06],thighR:[-.04,0,-.06],shinL:[.06,0,0],shinR:[.06,0,0]};
const kos=(f,k=1)=>{const a=Math.sin(f),b=Math.cos(f);return{pelvis:[.08,a*.10,0],spine:[.12,-a*.12,0],chest:[.05,-a*.14,0],neck:[-.12,0,0],thighR:[-.22-.72*a*k,0,0],thighL:[-.22+.72*a*k,0,0],shinR:[.3+1.05*Math.max(0,b)*k,0,0],shinL:[.3+1.05*Math.max(0,-b)*k,0,0],footR:[.1-.3*a,0,0],footL:[.1+.3*a,0,0],armR:[.75*a*k,0,.12],armL:[-.75*a*k,0,-.12],foreR:[-1.35,0,0],foreL:[-1.35,0,0]}};
const GERI={pelvis:[-.05,.45,0],spine:[-.10,-.25,0],chest:[-.06,-.25,0],neck:[.15,-.05,0],thighR:[.82,0,-.12],shinR:[1.55,0,0],footR:[.5,0,0],thighL:[-.42,0,.05],shinL:[.45,0,0],footL:[-.05,0,0],armL:[-.2,0,1.05],foreL:[-.4,0,.2],armR:[.65,0,-.25],foreR:[-.55,0,0]};
const VUR={pelvis:[.02,-.1,0],spine:[.12,.05,0],chest:[.10,.08,0],neck:[.22,0,0],thighR:[-.28,0,-.08],shinR:[.28,0,0],footR:[.75,0,0],thighL:[-.10,0,.05],shinL:[.30,0,0],footL:[-.2,0,0],armL:[-.15,0,.95],foreL:[-.5,0,0],armR:[.45,0,-.5],foreR:[-.4,0,0]};
const TAKIP={pelvis:[-.12,-.45,0],spine:[.18,.25,0],chest:[.10,.25,0],neck:[.05,0,0],thighR:[-1.35,0,.15],shinR:[.22,0,0],footR:[.55,0,0],thighL:[.10,0,.03],shinL:[.16,0,0],footL:[.15,0,0],armL:[-.75,0,.45],foreL:[-.6,0,0],armR:[.55,0,-.7],foreR:[-.3,0,0]};
const SEVIN={spine:[-.16,0,0],chest:[-.10,0,0],neck:[-.18,0,0],armL:[0,0,2.2],armR:[0,0,-2.2],foreL:[0,0,.25],foreR:[0,0,-.25],thighL:[-.05,0,.14],thighR:[-.05,0,-.14],shinL:[.1,0,0],shinR:[.1,0,0]};
const UZGUN={spine:[.30,0,0],chest:[.16,0,0],neck:[.42,0,0],armL:[-.10,0,-.25],armR:[-.10,0,.25],foreL:[-.15,0,0],foreR:[-.15,0,0],thighL:[-.05,0,.08],thighR:[-.05,0,-.08],shinL:[.08,0,0],shinR:[.08,0,0]};
// Vurucu. t: sahne zamanı, K: topa vuruş anı
export function vurucu(o,top,t,K,son,saat){
  const f=V(-top.x,0,-top.z).normalize(),s=V(-f.z,0,f.x),A=V(top.x,0,top.z).addScaledVector(f,-3.1).addScaledVector(s,-1.45),B=V(top.x,0,top.z).addScaledVector(f,-.13).addScaledVector(s,-.27);
  const p=cl((t-.12)/(K-.12)),P=A.clone().lerp(B,Math.pow(p,1.2)),u=t-K,N=harman(DUR,{spine:[.05+.015*Math.sin(saat*2),0,0]},.5);let z;
  if(t<.12)z=N;else if(u<-.24){z=harman(N,kos(p*13.2+.4),ss(0,.12,p))}
  else if(u<-.10)z=harman(kos(13.2*cl((K-.24-.12)/(K-.12))+.4),GERI,ss(-.24,-.10,u));
  else if(u<0)z=harman(GERI,VUR,Math.pow((u+.10)/.10,1.6));
  else if(u<.17)z=harman(VUR,TAKIP,1-(1-u/.17)**2);
  else z=harman(TAKIP,DUR,ss(.22,.75,u));
  if(u>0)P.addScaledVector(f,.55*(1-Math.exp(-u*3)));
  if(son&&t>son.t+.15){const w=ss(son.t+.15,son.t+.55,t);z=harman(z,son.gol?SEVIN:UZGUN,w)}
  o.poz(z);o.root.position.copy(P);const yon=B.clone().sub(A),a1=Math.atan2(yon.x,yon.z),a2=Math.atan2(f.x,f.z);o.root.rotation.set(0,mix(a1,a2,ss(-.4,.05,u)),0);
  o.bas(son?.gol&&t>son.t+.5?Math.abs(Math.sin((t-son.t-.5)*6))*.16:0)}
// Kaleci. d: {x,y,t} atlayış; dönen: ellerin yeri ve gövde ekseni (kurtarış hesabı bununla yapılır)
export const dalSure=x=>.27+.062*Math.abs(x);
export function kaleciHal(d,t,saat){
  const sal=.16*Math.sin(saat*2.3),h0={x:sal,y:.86,ro:0,el:V(sal,1.08,.42),e:0,sg:0};if(!d||t<d.t)return h0;
  const e=(t-d.t)/dalSure(d.x),E=1-(1-cl(e))**2.1,X=d.x,Y=d.y,sg=Math.sign(X)||1,H=V(X,Y,.32);
  if(Math.abs(X)<.8){const el=h0.el.clone().lerp(H,E);return{x:mix(sal,X*.85,E),y:mix(.86,cl(Y*.45+.12,.5,.95),E),ro:X*.25*E,el,e:cl(e),sg,dik:true,zip:Math.max(0,Y-2.05)*Math.sin(cl(e*.62)*Math.PI)}}
  const h=Y/2.44,ax=Math.abs(X);let py=mix(.34,1.2,h)+ax*.10*h,c=cl((Y-py)/1.0,-.25,.97);const ro=Math.acos(c);let px=X-sg*Math.sin(ro);
  let q={x:mix(sal,px,E),y:mix(.84,py,E)+.10*Math.sin(cl(e)*Math.PI),ro:sg*ro*Math.pow(E,1.2),el:h0.el.clone().lerp(H,ss(.12,1,e)),e:cl(e),sg};
  if(e>1){const u=(e-1)*dalSure(X),dy=Math.min(py-.2,.5*9.81*u*u),k=1-Math.exp(-u*5);q.y=py-dy;q.x=px+sg*.45*k;const R=mix(ro,1.62,cl(dy/Math.max(.1,py-.2)));q.ro=sg*R;q.el=V(q.x+sg*Math.sin(R)*.98,Math.max(.14,q.y+Math.cos(R)*.98),.3)}
  return q}
const HAZIR={spine:[.34,0,0],chest:[.14,0,0],neck:[-.34,0,0],thighL:[-.62,0,.26],thighR:[-.62,0,-.26],shinL:[.98,0,0],shinR:[.98,0,0],footL:[-.3,0,0],footR:[-.3,0,0]};
export function kaleci(o,d,t,saat,son){
  const h=kaleciHal(d,t,saat),E=h.e;let z=HAZIR;const yer=d&&(t-d.t)/dalSure(d.x)>1;
  if(h.sg&&h.dik){const c=cl((1.0-d.y)/.9);z=harman(HAZIR,{spine:[.12+.55*c,0,0],chest:[.1,0,0],neck:[-.2,0,0],thighL:[-.15-1.15*c,0,.2],thighR:[-.15-1.15*c,0,-.2],shinL:[.2+1.75*c,0,0],shinR:[.2+1.75*c,0,0],footL:[-.05-.6*c,0,0],footR:[-.05-.6*c,0,0]},E)}
  else if(h.sg){const U=h.sg>0,on=U?'L':'R',ar=U?'R':'L',s=U?1:-1;z=harman(HAZIR,{spine:[-.05,0,-s*.12],chest:[-.05,0,-s*.10],neck:[-.1,0,-s*.15],['thigh'+on]:[.05,0,s*.05],['shin'+on]:[.35,0,0],['thigh'+ar]:[-.75,0,-s*.35],['shin'+ar]:[1.05,0,0],footL:[.5,0,0],footR:[.5,0,0]},Math.pow(E,.8))}
  o.poz(z);
  if(h.sg&&!h.dik){const R=h.ro;o.root.rotation.set(0,0,-R);const w=cl(E*1.6);o.root.position.set(h.x-Math.sin(R)*.96,h.y-Math.cos(R)*.96,0);o.root.updateMatrixWorld(true);if(w<1){const y=o.root.position.y;o.bas();o.root.position.y=mix(o.root.position.y,y,w);o.root.updateMatrixWorld(true)}}
  else{o.root.rotation.set(0,0,-h.ro);o.root.position.set(h.x,0,0);o.bas((h.zip||0)+(h.sg?0:Math.max(0,Math.sin(saat*4.6))*.035))}
  const g=h.sg?mix(.34,.13,E):.34,kx=h.sg&&!h.dik?Math.cos(h.ro):1,ky=h.sg&&!h.dik?-Math.sin(h.ro):0;
  for(const[s,i]of[['L',1],['R',-1]])o.uzan(s,V(h.el.x+i*g*kx,h.el.y+i*g*ky-.02,h.el.z),V(i*.8,-.35,-.5))}
export const ziplaY=(t,K)=>{const u=(t-K-.10)/.62;return u>0&&u<1?.40*4*u*(1-u):0};
export function baraj(o,p,t,K,i,saat){const y=ziplaY(t,K),w=cl(y*4);o.poz(harman({spine:[.05+.01*Math.sin(saat*2+i),0,0],neck:[.05,0,0],thighL:[-.05,0,.03],thighR:[-.05,0,-.03],shinL:[.08,0,0],shinR:[.08,0,0]},{neck:[.12,0,0],thighL:[-.1,0,.03],thighR:[-.1,0,-.03],shinL:[.6,0,0],shinR:[.6,0,0],footL:[.6,0,0],footR:[.6,0,0]},w));
  o.root.position.set(p.x,0,p.z);o.root.rotation.set(0,p.a,0);o.bas(y);const q=(a,b,c)=>o.root.localToWorld(V(a,b,c));o.uzan('L',q(.05,.86,.20),q(1,.2,-.4).sub(q(0,0,0)));o.uzan('R',q(-.05,.83,.23),q(-1,.2,-.4).sub(q(0,0,0)))}
