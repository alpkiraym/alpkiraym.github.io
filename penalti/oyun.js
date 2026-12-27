import * as T from './three.module.min.js';
import{yukle,Oyuncu}from'./model.js';
import{kur,GW,GH,BR}from'./stat.js';
import{vurucu,kaleci,baraj,kaleciHal,ziplaY,dalSure}from'./hareket.js';
const $=i=>document.getElementById(i),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},V=(x,y,z)=>new T.Vector3(x,y,z);
const KIT=[{forma:'#bf1722',yazi:'#ffffff',sort:'#f1f1f1',corap:'#bf1722',krampon:'#16171b',ten:'#c98f68',sac:'#1b110b',no:'10'},{forma:'#1b48b4',yazi:'#ffffff',sort:'#16306f',corap:'#1b48b4',krampon:'#e8e8e8',ten:'#b57a52',sac:'#0f0c0b',no:'9'}];
const EL=[{forma:'#1f9a5a',yazi:'#ffffff',sort:'#0f4f30',corap:'#1f9a5a',krampon:'#16171b',ten:'#d3a07b',sac:'#2b1a10',eldiven:'#f4f4f2',no:'1'},{forma:'#d8d02a',yazi:'#15161a',sort:'#1a1b20',corap:'#d8d02a',krampon:'#16171b',ten:'#c08a63',sac:'#17100c',eldiven:'#f07a1f',no:'1'}];
const LV=[{oku:.30,cap:2.15,gec:.10},{oku:.45,cap:2.6,gec:.05},{oku:.62,cap:2.9,gec:.02}],TUR=5;
let ayar={mod:'net',tip:'kar',lvl:1,ad:['',''],ses:true};
let faz='menu',mac=null,S=null,net=null,room=null,saat=0,son=0,iz=[],hazir=false;
let ren,sc,cam,st,M,vur=[],kal=[],bar=[];

/* ---------- maç bilgisi ---------- */
const rast=(a,b)=>{let h=(a*2654435761+b*40503+12345)>>>0;return()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296}};
function yer(k){const n=k>>1,f=mac.tip==='fri'||mac.tip==='kar'&&n%2===1;if(!f)return{f,p:V(0,BR,11)};const r=rast(mac.id%1e9,n+7);r();r();const D=18.5+r()*5,x=(r()*2-1)*7;return{f,p:V(x,BR,D)}}
function barajKur(p){const hedef=V(p.x>=0?1.7:-1.7,0,0);if(Math.abs(p.x)<1.2)hedef.x=.6;const d=hedef.clone().sub(V(p.x,0,p.z)).normalize(),o=V(p.x,0,p.z).addScaledVector(d,9.15),s=V(-d.z,0,d.x),a=Math.atan2(-d.x,-d.z);return{o,d,s,l:[0,1,2,3].map(i=>{const q=o.clone().addScaledVector(s,(i-1.5)*.54);q.a=a;return q})}}
const adi=i=>i&&mac.mod==='pc'?'Bilgisayar':mac.ad[i],goller=i=>mac.son[i].filter(q=>q==='gol').length;
const atan=()=>mac.k%2,benAtar=()=>mac.mod==='two'||(mac.mod==='pc'?atan()===0:atan()===net.rol),benKaleci=()=>mac.mod==='pc'?atan()===1:mac.mod==='net'&&atan()!==net.rol;

/* ---------- vuruş ---------- */
const yercek=()=>S.f?12:9.81;
function hazirla(){
  const y=yer(mac.k);S={...y,t:0,bt:0,K:y.f?1.25:1.1,sut:null,dal:null,son:null,mod:'yer',pos:y.p.clone(),hiz:V(0,0,0),iz:[],b:y.f?barajKur(y.p):null,ag:null,gorus:benKaleci()?'kal':'vur',bekle:1.8,tek:0};
  faz='nisan';iz=[];st.file.material.opacity=S.gorus==='kal'?.26:.42;st.arka.visible=S.gorus!=='kal';st.tel.position.set(S.gorus==='vur'?S.p.x:0,0,S.gorus==='vur'?S.p.z-.4:0);
  vur.forEach((o,i)=>o.goster(i===atan()));kal.forEach((o,i)=>o.goster(i!==atan()));bar.forEach((t,i)=>t.forEach(o=>o.goster(S.f&&i!==atan())));
  if(S.f)bar[1-atan()].forEach((o,i)=>{o.yer=S.b.l[i]});
  const mt=Math.round(Math.hypot(S.p.x,S.p.z));$('tur').textContent=S.f?`Frikik, ${mt} m`:'Penaltı';buyuk('');tablo();kamera(1);
  if(benAtar())ipucu(mac.mod==='two'?`Sıra: ${adi(atan())}. Topu kaleye doğru kaydır.`:'Topu kaleye doğru kaydır. Kavisli çizersen falso alır.');
  else ipucu(mac.mod==='net'?`${adi(atan())} hazırlanıyor. Kalede sensin!`:'Kalede sensin! Topun gideceği yere dokun.');
}
function yol(t){const s=S.sut,z=V(s.c,-yercek(),0),v=V(s.x-S.p.x,s.y-S.p.y,-S.p.z).divideScalar(s.T).addScaledVector(z,-.5*s.T);return{p:S.p.clone().addScaledVector(v,t).addScaledVector(z,.5*t*t),v:v.addScaledVector(z,t)}}
function barajaCarp(p,t){if(!S.b)return null;const q=p.clone().sub(S.b.o),y=ziplaY(S.K+t,S.K);if(q.dot(S.b.d)<-.05||q.dot(S.b.d)>.35)return null;for(const w of S.b.l){const e=Math.abs(p.clone().sub(w).dot(S.b.s));if(e<.36&&p.y<1.80+y&&p.y>y*.9-.02)return w}return null}
function sutBaslat(s){S.sut=s;S.t=0;S.bt=0;faz='oyna';iz=[];islik();
  if(benAtar()){ipucu('');if(mac.mod==='net')S.t=S.bt=-.35}
  else ipucu('Topun gideceği yere dokun!');
  if(mac.mod!=='net'&&!benKaleci()){const l=LV[ayar.lvl];let x,y;if(Math.random()<l.oku){x=s.x+rnd(-.35,.35);y=s.y+rnd(-.3,.3)}else{x=(Math.random()<.18?0:-Math.sign(s.x||1))*rnd(1.4,2.8);y=rnd(.3,1.7)}
    x=cl(x,-l.cap,l.cap);y=cl(y,.2,2.2);S.dal={x,y,t:S.K+s.T-dalSure(x)-rnd(.0,.06)+l.gec}}}
function yargi(){ // yalnız kaleyi yöneten cihaz karar verir
  const p=yol(S.sut.T).p,ax=Math.abs(p.x);if(ax>GW+.17||p.y>GH+.17)return{r:'dis'};if(ax>GW-.06||p.y>GH-.05)return{r:'dir'};
  const h=kaleciHal(S.dal,S.K+S.sut.T,saat),e=Math.hypot(p.x-h.el.x,p.y-h.el.y),tol=benKaleci()?.62:.40;
  if(S.dal&&h.e>.62&&e<tol)return{r:e<.17&&ax<1.3?'tut':'kur'};
  const g=h.dik||!h.sg?{x0:h.x,y0:.05,x1:h.x,y1:1.6}:{x0:h.x-Math.sin(h.ro)*.7,y0:h.y-Math.cos(h.ro)*.7,x1:h.x+Math.sin(h.ro)*.6,y1:h.y+Math.cos(h.ro)*.6};
  const dx=g.x1-g.x0,dy=g.y1-g.y0,u=cl(((p.x-g.x0)*dx+(p.y-g.y0)*dy)/(dx*dx+dy*dy));if(Math.hypot(p.x-g.x0-dx*u,p.y-g.y0-dy*u)<.30)return{r:'kur'};return{r:'gol'}}
const karar=()=>mac.mod!=='net'||atan()!==net.rol;
function sonuc(r,p,v){
  S.son={r,gol:r==='gol',t:S.bt};S.mod='serbest';const g=r==='gol',sg=Math.sign(p.x)||1;
  if(g)S.hiz.copy(v).multiplyScalar(.8);
  else if(r==='tut')S.mod='elde';
  else if(r==='kur')S.hiz.set(sg*(2.6+Math.abs(p.x)*.9),2.2+p.y*.6,Math.abs(v.z)*.24);
  else if(r==='dir')S.hiz.set(Math.abs(p.x)>GW-.06?-sg*3.2:v.x*.4,p.y>GH-.05?3:v.y*.3,Math.abs(v.z)*.42);
  else if(r==='bar')S.hiz.copy(S.b.d).multiplyScalar(-4.4).add(V(v.x*.15,3.4,0));
  else S.hiz.copy(v);
  buyuk({gol:'GOL!',kur:'Kurtardı!',tut:'Tuttu!',dir:'Direk!',dis:'Dışarı!',bar:'Baraj!'}[r]);ipucu('');
  if(g)ugultu(2.6,.55,850);else{ugultu(1.4,.26,420);if(r==='dir')ton(1250,820,.4,.22,'triangle');else if(r!=='dis')ton(170,60,.13,.5,'sine')}
  mac.son[atan()].push(r);tablo()}
function topAdim(d){
  if(S.bt<S.K){S.bt+=d;if(S.bt>=S.K&&!S.vuruldu){S.vuruldu=true;ton(190,45,.14,.9,'sine');gurult(.05,.35)}return true}
  if(S.mod==='yer')S.mod='uc';
  if(S.mod==='uc'){const t=S.bt-S.K;
    if(t>=S.sut.T){const y=yol(S.sut.T);S.pos.copy(y.p);let r=S.gelen;if(karar()){r=yargi().r;if(mac.mod==='net')yolla('r',r)}if(!r)return false;sonuc(r,y.p,y.v);return true}
    const y=yol(t);S.pos.copy(y.p);S.pos.y=Math.max(BR,S.pos.y);if(barajaCarp(S.pos,t)){sonuc('bar',S.pos,y.v);if(mac.mod==='net'&&karar())yolla('r','bar')}}
  else if(S.mod==='serbest'){const p=S.pos,h=S.hiz,g=S.son.gol;h.y-=9.81*d;p.addScaledVector(h,d);
    if(p.y<BR){p.y=BR;h.y=Math.abs(h.y)>.6?-h.y*.52:0;h.x*=.86;h.z*=.86}else if(p.y<BR+.01){h.x*=1-1.1*d;h.z*=1-1.1*d}
    if(g){const arka=-(.9+1.1*(1-cl(p.y/GH)))+.12;if(p.z<arka){if(!S.ag)S.ag={t:S.bt,x:p.x,y:p.y,z:arka,dx:cl(h.x/20,-1,1),dy:cl(h.y/20,-1,1),dz:cl(h.z/20,-1,-.4)};p.z=arka;h.z=Math.abs(h.z)*.06;h.x*=.25;h.y*=.3}
      if(Math.abs(p.x)>GW-.12){p.x=Math.sign(p.x)*(GW-.12);h.x*=-.2}if(p.z<-.12&&p.y>GH-.12){p.y=GH-.12;h.y=-Math.abs(h.y)*.2}if(p.z>-.2&&h.z>0)h.z=0}
    else{if(p.z<-6.4&&p.y<1){h.z=Math.abs(h.z)*.3;p.z=-6.4}if(p.z<-13){h.multiplyScalar(.2);p.z=-13}}}
  else if(S.mod==='elde'){const h=kaleciHal(S.dal,S.bt,saat);S.pos.set(h.el.x,h.el.y,h.el.z+.10)}
  S.bt+=d;S.iz.push([S.bt,S.pos.x,S.pos.y,S.pos.z]);return true}
function bitir(){
  const n=Math.max(TUR,mac.son[0].length,mac.son[1].length),a=goller(0),b=goller(1);
  if(a>b+n-mac.son[1].length||b>a+n-mac.son[0].length)return macBitti(a>b?0:1);
  mac.k++;hazirla()}
function ilerle(d){
  if(faz==='nisan'){
    if(mac.mod==='pc'&&atan()===1&&(S.bekle-=d)<0)sutBaslat(aiSut());
    if(mac.mod==='net'&&benKaleci()){const s=karsi('s');if(s)sutBaslat(s)}
    return}
  if(faz!=='oyna')return;
  if(S.tekrar!==undefined){S.tekrar+=d*.5;if(S.tekrar>S.son.t+.75)bitir();return}
  if(mac.mod==='net'&&benAtar()){const q=karsi('d');if(q&&!S.dal)S.dal={...q,t:Math.max(q.t,S.t-.04)};S.gelen=karsi('r')}
  // karşı cihazın kararı gelmediyse son anda ağır çekim
  const kalan=S.K+(S.sut?.T||0)-S.t;if(mac.mod==='net'&&!karar()&&!S.son&&!S.gelen&&kalan<.16)d*=.18;
  S.t+=d;let g=0;while(S.bt<S.t&&g++<40)if(!topAdim(1/120)){S.t=S.bt;break}
  if(S.son&&S.t>S.son.t+(S.son.gol?1.6:1.75)){if(S.son.gol){S.tekrar=S.K-.22;st.arka.visible=true;st.file.material.opacity=.42;buyuk('');$('tekrar').hidden=false;kamera(1)}else bitir()}}
function aiSut(){let s;for(let i=0;i<9;i++){const l=ayar.lvl,ka=Math.random()<.06;s={x:(Math.random()<.5?-1:1)*(ka?rnd(3.8,4.4):rnd(.9,2.5+l*.38)),y:S.f?rnd(1.1,2.2):rnd(.2,1.5+l*.3),T:S.f?rnd(1.02,1.22)-l*.03:rnd(.66,.80)-l*.05,c:S.f?rnd(-7,7):0};if(!S.f)break;S.sut=s;let c=false;for(let t=.1;t<s.T;t+=.01)if(barajaCarp(yol(t).p,t))c=true;S.sut=null;if(!c||Math.random()<.08)break}return s}

/* ---------- çizim ---------- */
const kp=V(0,0,0),kb=V(0,1,0);
function kamera(sert){
  const a=innerWidth/innerHeight;let p,b,fv;
  if(S&&S.tekrar!==undefined){const q=S.pos,s=Math.sign(S.sut.x)||1;p=V(s*(a<1?6.6:5.6),1.7,a<1?6.4:4.4);b=V(q.x*.5,1.05,Math.max(-.6,q.z*.35));fv=a<1?58:44}
  else if(!S||S.gorus==='vur'){const q=S?S.p:V(0,BR,11),f=V(-q.x,0,-q.z).normalize(),s=V(-f.z,0,f.x),u=S&&S.sut?cl(S.t-S.K,0,1.2):0,D=S?.f?6.6:6.2;p=V(q.x,0,q.z).addScaledVector(f,-D+Math.min(3.6,u*5)).addScaledVector(s,a<1?.85:1.35);p.y=S?.f?2.35:2.1;b=V(q.x*.12,a<1?.7:.35,0);
    const uz=p.distanceTo(b),hf=2*Math.atan((S?.f?5.6:4.9)/uz);fv=Math.max(S?.f?38:40,2*Math.atan(Math.tan(hf/2)/a)*57.2958);
    if(S)b.lerp(V(q.x,.6,q.z),S.f?.10:.07)}
  else{const d=cl(4.5/(Math.tan(.47)*a),6.2,8.8);p=V(.0,2.05+1.95*d/11+.25,-d);b=V(0,.95,5);fv=Math.max(48,2*Math.atan(4.35/d/a)*57.2958)}
  const k=sert?1:.10;kp.lerp(p,k);kb.lerp(b,k);cam.position.copy(kp);cam.fov=sert?fv:mix(cam.fov,fv,k);cam.aspect=a;cam.updateProjectionMatrix();cam.lookAt(kb)}
function ciz(){
  if(!S)return;const T0=S.tekrar!==undefined?S.tekrar:S.t,o=atan();let p=S.pos;
  if(S.tekrar!==undefined){p=S.p;for(const q of S.iz){if(q[0]>T0)break;p=q}if(Array.isArray(p))p=V(p[1],p[2],p[3])}
  st.top.position.copy(p);const u=T0-S.K;if(u>0&&S.sut){const w=Math.min(u,S.son?S.son.t-S.K+(u-(S.son.t-S.K))*.35:u);st.top.rotation.set(-w*16,w*S.sut.c*2.2,0)}else st.top.rotation.set(.3,.5,0);
  const sn=S.son&&T0>S.son.t?S.son:null;vurucu(vur[o],S.p,Math.max(0,T0),S.K,sn,saat);kaleci(kal[1-o],S.dal,T0,saat,sn);if(S.f)bar[1-o].forEach((b,i)=>baraj(b,b.yer,T0,S.K,i,saat));
  st.fileHareket(S.ag&&T0>S.ag.t?S.ag:null,S.ag?T0-S.ag.t:0);
  const c=S.son?.gol&&T0>S.son.t?1:0;st.kats.forEach((m,i)=>{m.position.y+=((c?Math.abs(Math.sin(saat*9+i))*.10:0)-(m.userData.o||0));m.userData.o=c?Math.abs(Math.sin(saat*9+i))*.10:0});
  if(S.tekrar!==undefined)kamera(0);else kamera(0);ren.render(sc,cam)}
let ort=16,olcek=0;
function kare(z){const d=Math.min(.05,(z-son)/1000||0);ort+=((z-son)-ort)*.03;son=z;saat+=d;
  if(ort>30&&saat-olcek>3&&ren.getPixelRatio()>.8&&z-son<200){olcek=saat;ort=20;ren.setPixelRatio(ren.getPixelRatio()*.82)}
  if(!(mac?.mod==='net'&&net?.dur))ilerle(d);ciz();izCiz();requestAnimationFrame(kare)}

/* ---------- kumanda ---------- */
const isin=new T.Raycaster(),duz=new T.Plane(V(0,0,1),0),kaleNokta=(x,y)=>{isin.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);const q=V(0,0,0);return isin.ray.intersectPlane(duz,q)?q:null};
let pid=null;const tv=$('c');
tv.addEventListener('pointerdown',e=>{ses0();if(!S||S.son)return;
  if(faz==='oyna'&&benKaleci()&&!S.dal){const q=kaleNokta(e.clientX,e.clientY);if(q){S.dal={x:cl(q.x,-3.35,3.35),y:cl(q.y,.18,2.35),t:Math.max(S.t,S.K-.35)};ipucu('');if(mac.mod==='net')yolla('d',[S.dal.x,S.dal.y,S.dal.t].map(v=>+v.toFixed(3)));if(navigator.vibrate)navigator.vibrate(15)}return}
  if(faz==='nisan'&&benAtar()&&pid===null){pid=e.pointerId;try{tv.setPointerCapture(pid)}catch(_){}iz=[[e.clientX,e.clientY,e.timeStamp]]}});
tv.addEventListener('pointermove',e=>{if(e.pointerId===pid)iz.push([e.clientX,e.clientY,e.timeStamp])});
tv.addEventListener('pointercancel',()=>{pid=null;iz=[]});
tv.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;pid=null;if(faz!=='nisan'||!benAtar()){iz=[];return}
  const a=iz[0],n=[e.clientX,e.clientY,e.timeStamp],dx=n[0]-a[0],dy=n[1]-a[1],L=Math.hypot(dx,dy);if(dy>-innerHeight*.05){iz=[];ipucu('Parmağını toptan kaleye doğru kaydır.');return}
  let X=n[0],Y=n[1],q=kaleNokta(X,Y);for(let i=0;i<400&&(!q||q.y<.3);i++){X+=dx/L*3;Y+=dy/L*3;q=kaleNokta(X,Y)}if(!q){iz=[];return}
  let yay=0;for(const p of iz){const s=((p[0]-a[0])*-dy+(p[1]-a[1])*dx)/L;if(Math.abs(s)>Math.abs(yay))yay=s}yay=cl(yay/L,-.35,.35);if(Math.abs(yay)<.035)yay=0;
  const guc=cl((L/innerHeight/Math.max(.05,(n[2]-a[2])/1000)-.6)/2.6),D=Math.hypot(S.p.x,S.p.z),sg=S.f?.05+.22*guc*guc:.04+.20*guc*guc,g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15,tt=S.f?mix(1.32,.88,guc)*D/21:mix(.82,.47,guc);
  const m=cl(yay*D*.62,-2.9,2.9)*(S.f?1:.45);sut({x:cl(q.x+g()*sg,-9,9),y:cl(q.y+g()*sg,.13,6),T:tt,c:-8*m/tt/tt})});
function sut(s){s={x:+s.x.toFixed(3),y:+s.y.toFixed(3),T:+s.T.toFixed(3),c:+s.c.toFixed(3)};if(mac.mod==='net')yolla('s',[s.x,s.y,s.T,s.c]);sutBaslat(s)}
const ic=$('iz').getContext('2d');function izCiz(){const c=$('iz');if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}else if(!iz.length&&!c.dolu)return;ic.clearRect(0,0,c.width,c.height);c.dolu=iz.length>1;if(!c.dolu)return;ic.lineCap=ic.lineJoin='round';for(const[w,s]of[[14,'rgba(255,255,255,.18)'],[4,'rgba(255,255,255,.9)']]){ic.lineWidth=w;ic.strokeStyle=s;ic.beginPath();iz.forEach((p,i)=>i?ic.lineTo(p[0],p[1]):ic.moveTo(p[0],p[1]));ic.stroke()}}

/* ---------- ses ---------- */
let ac,ort_;function ses0(){if(!ayar.ses)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{});if(!ort_){const n=ac.sampleRate*4,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.985+(Math.random()*2-1)*.06;d[i]=l*Math.min(1,i/9000,(n-i)/9000)+0}const s=ac.createBufferSource(),f=ac.createBiquadFilter();ort_=ac.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.5;ort_.gain.value=.35;s.connect(f).connect(ort_).connect(ac.destination);s.start()}}catch(e){}}
function ton(f,g,l,v,tip,a=0){if(!ac||!ayar.ses)return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime+a;o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+l);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+l)}
function gurult(l,v){ugultu(l,v,2400)}
function ugultu(l,v,f){if(!ac||!ayar.ses)return;const n=ac.sampleRate*l|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/n*7)*(1-i/n);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=.6;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start()}
const islik=()=>{ton(2350,2250,.22,.05,'square')};

/* ---------- ekran ---------- */
function buyuk(t){if(t)$('buyuk').textContent=t;$('buyuk').classList.toggle('on',!!t)}
function ipucu(t){$('ipucu').textContent=t;$('ipucu').hidden=!t}
function tablo(){$('tekrar').hidden=true;for(const i of[0,1]){$('n'+i).textContent=adi(i);const n=Math.max(TUR,mac.son[0].length,mac.son[1].length),b=n-TUR;$('d'+i).innerHTML=Array.from({length:TUR},(_,j)=>{const v=mac.son[i][b+j];return`<i class="${v?v==='gol'?'g':'m':''}"></i>`}).join('')}$('skor').textContent=goller(0)+' - '+goller(1)}
function basla(m){mac={k:0,son:[[],[]],...m};for(const i of[0,1]){vur[i].isim({...KIT[i],ad:adi(i)});kal[i].isim({...EL[i],ad:adi(i)})}$('menu').hidden=true;$('ust').hidden=$('arac').hidden=false;hazirla()}
function macBitti(w){faz='bitti';buyuk('');ipucu('');$('tekrar').hidden=true;ugultu(3,.5,850);$('bas').textContent=`Kazanan: ${adi(w)}`;$('skor').textContent=goller(0)+' - '+goller(1);if(net){net=null;soyle({lobby:null})}$('menu').hidden=false;$('arac').hidden=true;menu();$('go').textContent='Tekrar oyna'}
function menuye(n){if(net){net=null;soyle({lobby:null,log:null});room?.close();room=null}faz='menu';$('bas').textContent='Penaltı ve frikik';buyuk('');ipucu('');$('menu').hidden=false;$('ust').hidden=$('arac').hidden=$('tekrar').hidden=true;vitrin();menu();if(n)$('not').textContent=n}
function vitrin(){mac={mod:'two',tip:'kar',id:5,k:2,son:[[],[]],ad:['','']};hazirla();ipucu('');faz='menu'}
function menu(){const n=ayar.mod==='net',b=!!net;for(const[g,k]of[['mod','mod'],['tip','tip'],['lvl','lvl']])for(const q of $(g).children)q.setAttribute('aria-pressed',q.dataset.v===String(ayar[k]));
  $('lvl').hidden=n;$('link').hidden=!n;$('a1').hidden=ayar.mod!=='two';$('mod').inert=$('tip').inert=b;$('not').textContent=!n?'':b?'Diğer cihazda aynı bağlantıyı açıp "Rakibi bul"a basın.':'Rakibine bu sayfanın bağlantısını gönder, ikiniz de "Rakibi bul"a basın.';
  $('go').textContent=!hazir?'Yükleniyor':b?'Vazgeç':n?'Rakibi bul':'Maça başla';$('go').disabled=!hazir;if(b)$('bas').textContent='Rakip bekleniyor';else if(faz==='menu')$('bas').textContent='Penaltı ve frikik';$('snd').textContent=ayar.ses?'Ses açık':'Ses kapalı'}
const sakla=()=>{menu();try{localStorage.setItem('penalti3d',JSON.stringify(ayar))}catch(e){}};
for(const g of['mod','tip','lvl'])$(g).onclick=e=>{const v=e.target.dataset.v;if(v){ayar[g]=g==='lvl'?+v:v;sakla()}};
for(const i of[0,1])$('p'+i).oninput=e=>{ayar.ad[i]=e.target.value.trim();sakla()};
$('snd').onclick=()=>{ayar.ses=!ayar.ses;if(ort_)ort_.gain.value=ayar.ses?.35:0;ses0();sakla()};$('ev').onclick=()=>menuye();
$('link').onclick=async()=>{const b=$('link');try{await navigator.clipboard.writeText(location.href);b.textContent='Kopyalandı'}catch(e){b.textContent=location.href}setTimeout(()=>b.textContent='Bağlantıyı kopyala',2500)};
$('menu').onsubmit=e=>{e.preventDefault();document.activeElement?.blur();if(!hazir)return;ses0();if(ayar.mod==='net'){net?menuye():ara();return}basla({mod:ayar.mod,tip:ayar.tip,id:Date.now(),ad:[ayar.ad[0]||(ayar.mod==='pc'?'Sen':'Kırmızı'),ayar.ad[1]||'Mavi']})};

/* ---------- iki cihaz ----------
   Şutu atanın cihazı şutu (s), kalecinin cihazı atlayışı (d) ve sonucu (r) yayınlar; iki taraf aynı sahneyi hesaplar. */
const soyle=o=>room?.presence(o).catch(()=>{}),say=(v,a,b)=>Number.isFinite(v)?cl(v,a,b):0,lakap=v=>(typeof v==='string'?v.trim().slice(0,14):'')||'Oyuncu';
const lob=p=>{if(p.sameTab)return net?.lobby;const l=p.presence.lobby;return l&&Number.isFinite(l.t)?l:null},once=(a,b)=>lob(a).t-lob(b).t||(a.peer<b.peer?-1:1);
function yolla(tur,v){const L=net.log;L[mac.k]={...(L[mac.k]||{}),[tur]:v};for(const k in L)if(k<mac.k-2)delete L[k];soyle({log:{m:mac.id,k:{...L}}})}
function karsi(tur){const o=room?.peers().find(p=>p.peer===net?.opp),g=o?.presence.log;if(!g||g.m!==mac.id)return null;const v=g.k?.[mac.k]?.[tur];if(v===undefined)return null;
  if(tur==='s')return Array.isArray(v)?{x:say(v[0],-9,9),y:say(v[1],.12,6),T:say(v[2],.4,1.8)||1,c:say(v[3],-40,40)}:null;if(tur==='d')return Array.isArray(v)?{x:say(v[0],-3.4,3.4),y:say(v[1],.1,2.4),t:say(v[2],0,4)}:null;return['gol','kur','tut','dir','dis','bar'].includes(v)?v:null}
async function ara(){net={asama:'bekle',lobby:{t:Date.now(),name:lakap(ayar.ad[0]),vs:null,tip:ayar.tip},at:performance.now(),log:{}};menu();const b=net;
  if(!room){let g=null;try{g=await window.claude.use('room')}catch(e){}if(net!==b){g?.close();return}room=g;if(!room){net=null;menu();$('bas').textContent='Penaltı ve frikik';$('not').textContent=window.KAPALI?'Bu pencere internete çıkamıyor. Bağlantıyı Safari ya da Chrome ile açın.':'Sunucuya ulaşılamadı. İnterneti kontrol edip tekrar deneyin.';return}}
  soyle({lobby:net.lobby,log:null})}
function eslestir(rol,o,ben){Object.assign(net,{asama:'mac',rol,opp:o.peer,at:performance.now(),kayip:0,dur:false,log:{}});const a=net.lobby,b=lob(o),h=rol?b:a;net.lobby={...a,vs:o.peer};soyle({lobby:net.lobby,log:null});
  basla({mod:'net',tip:['kar','pen','fri'].includes(h.tip)?h.tip:'kar',id:Math.floor(h.t),ad:rol?[lakap(b.name),a.name]:[a.name,lakap(b.name)]})}
let sonT=performance.now();setInterval(()=>{const z=performance.now(),d=(z-sonT)/1000;sonT=z;if(!net||!room)return;const ps=room.peers(),ben=ps.find(p=>p.sameTab),n=Date.now();if(!ben)return;
  const v=Math.floor(z/1000);if(v!==net.v){net.v=v;soyle({hb:v})}
  const canli=ps.filter(p=>p.sameTab||lob(p)&&n-p.updatedAt<5000),ev=canli.find(p=>!p.sameTab&&lob(p).vs===ben.peer&&once(p,ben)<0&&(net.asama==='bekle'||net.rol===0&&p.peer===net.opp));if(ev)return eslestir(1,ev,ben);
  if(net.asama==='bekle'){const w=canli.filter(p=>!lob(p).vs).sort(once);if(z-net.at>1200&&w[0]?.sameTab&&w[1])eslestir(0,w[1],ben);return}
  const o=ps.find(p=>p.peer===net.opp),l=o&&lob(o),bitti=o&&!l&&o.presence.log?.m===mac.id,ok=o&&(bitti||n-o.updatedAt<3500&&l&&(l.vs===ben.peer||!l.vs&&z-net.at<6000));
  if(ok){net.kayip=0;if(net.dur){net.dur=false;buyuk('')}return}
  net.kayip+=o&&!l?d*4:Math.min(d,1);if(net.kayip>.8&&!net.dur){net.dur=true;buyuk('Bekleniyor')}if(net.kayip>14)menuye('Diğer oyuncu ayrıldı.')},100);

/* ---------- başlangıç ---------- */
document.addEventListener('touchmove',e=>{const m=$('menu');if(e.touches.length>1||!m.contains(e.target)||m.scrollHeight<=m.clientHeight+1)e.preventDefault()},{passive:false});
for(const t of['gesturestart','dblclick','contextmenu'])document.addEventListener(t,e=>e.preventDefault());addEventListener('scroll',()=>scrollTo(0,0));
const boy=()=>{if(document.activeElement?.tagName==='INPUT')return;ren.setSize(innerWidth,innerHeight,false)};
(async()=>{$('nojs').remove();try{ayar={...ayar,...JSON.parse(localStorage.getItem('penalti3d')||'{}')}}catch(e){}ayar.mod='net';$('p0').value=ayar.ad[0];$('p1').value=ayar.ad[1];menu();
  try{ren=new T.WebGLRenderer({canvas:tv,antialias:true,powerPreference:'high-performance'})}catch(e){$('not').textContent='Bu cihaz üç boyutlu görüntüyü açamadı.';return}
  ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
  sc=new T.Scene();cam=new T.PerspectiveCamera(40,1,.1,220);try{await Promise.race([document.fonts.load('800 40px "Barlow Condensed"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  st=kur(sc);
  try{M=await yukle()}catch(e){$('go').textContent='Yüklenemedi, sayfayı yenileyin';return}
  const TEN=['#d9a884','#b57a52','#c98f68','#8d5a3c'],SAC=['#1b110b','#0f0c0b','#3a2414','#120d0a'];
  for(const i of[0,1]){vur[i]=new Oyuncu(M,'saha',{...KIT[i],ad:''});kal[i]=new Oyuncu(M,'kaleci',{...EL[i],ad:''});bar[i]=[4,5,6,8].map((n,j)=>new Oyuncu(M,'baraj',{...KIT[i],ten:TEN[j],sac:SAC[j],no:String(n),ad:''}));sc.add(vur[i].root,kal[i].root,...bar[i].map(o=>o.root))}
  addEventListener('resize',boy);document.addEventListener('focusout',()=>setTimeout(boy,300));boy();vitrin();hazir=true;menu();requestAnimationFrame(kare)})();
