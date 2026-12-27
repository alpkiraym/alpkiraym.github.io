// Claude'suz bağlantı: aynı oda numarasını yazan cihazlar iki açık MQTT sunucusunda buluşur;
// olursa WebRTC ile doğrudan bağlanıp hızlanır, olmazsa oyun sunucu üzerinden sürer.
window.claude={use:()=>new Promise(done=>{
  const code=(window.KOD).replace(/\D/g,''),topic='giray-penalti/v1/'+code;
  const me='p'+Math.random().toString(36).slice(2,12)+Date.now().toString(36),all=new Map(),top=new Map(),enc=new TextEncoder(),dec=new TextDecoder();
  let mine={},seq=0,dirty=false,last=0,lastRelay=0,dead=false,ready=false,links=[],pc=null,dc=null,pcWith='';
  const own=()=>all.set(me,{peer:me,sameTab:true,isMe:true,kind:'viewer',presence:mine,updatedAt:Date.now()});own();
  const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
  const pkt=(h,body)=>{let n=body.length,l=[];do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return new Uint8Array([h,...l,...body])};
  const go=()=>{if(!ready){ready=true;clearTimeout(to);done(room)}};
  function link(url){
    let ws,buf=new Uint8Array(0),ping;const L={up:false,close(){L.off=true;clearInterval(ping);try{ws.close()}catch(e){}},
      send(b){if(L.up&&ws.readyState===1&&ws.bufferedAmount<20000)ws.send(pkt(0x30,[...str(topic),...b]))}};
    const open=()=>{if(L.off)return;try{ws=new WebSocket(url,'mqtt')}catch(e){return}
      ws.binaryType='arraybuffer';buf=new Uint8Array(0);
      ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2,0,60,...str(me+Math.random().toString(36).slice(2,6))]));
      ws.onmessage=e=>{const a=new Uint8Array(e.data),m=new Uint8Array(buf.length+a.length);m.set(buf);m.set(a,buf.length);buf=m;
        for(;;){let i=1,n=0,k=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*k;k*=128}while(d&128);if(buf.length<i+n)return;
          const h=buf[0]>>4,b=buf.slice(i,i+n);buf=buf.slice(i+n);
          if(h===2&&b[1]===0)ws.send(pkt(0x82,[0,1,...str(topic),0]));
          else if(h===9){L.up=true;dirty=true;go()}
          else if(h===3)hear(dec.decode(b.slice(2+(b[0]<<8|b[1]))))}};
      ws.onclose=()=>{L.up=false;setTimeout(open,2500)}};
    ping=setInterval(()=>{if(L.up&&ws.readyState===1)ws.send(new Uint8Array([0xC0,0]))},25000);open();return L}
  function hear(t){
    if(t.length>12000)return;let m;try{m=JSON.parse(t)}catch(e){return}
    if(!m||typeof m.f!=='string'||m.f===me||m.f.length>40)return;
    if(m.s){if(m.to===me)signal(m.f,m.s);return}
    if(!m.p||typeof m.p!=='object'||!(m.q>(top.get(m.f)||0)))return;top.set(m.f,m.q);
    const s=JSON.stringify(m.p),o=all.get(m.f),now=Date.now();
    if(!o||o.s!==s)all.set(m.f,{peer:m.f,sameTab:false,isMe:false,kind:'viewer',presence:m.p,updatedAt:now,s});
    if(!o)dirty=true;
    if(!pc&&me<m.f&&m.p.lobby)offer(m.f)}
  const relay=o=>{const b=enc.encode(JSON.stringify(o));for(const l of links)l.send(b)};
  const heard=new Set();
  function rtc(who){pcWith=who;try{pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]})}catch(e){pc={};return false}
    const mypc=pc;pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(mypc.connectionState)&&pc===mypc)dc=null};return true}
  const wire=c=>{c.onopen=()=>{dc=c;dirty=true};c.onclose=()=>{if(dc===c)dc=null};c.onmessage=e=>typeof e.data==='string'&&hear(e.data)};
  const gathered=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();const t=setTimeout(r,2000);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);r()}})});
  const tell=(who,p)=>{const s={type:p.localDescription.type,sdp:p.localDescription.sdp};relay({f:me,to:who,s})};
  async function offer(who){if(!rtc(who))return;const p=pc;try{wire(p.createDataChannel('oyun',{ordered:false,maxRetransmits:0}));await p.setLocalDescription(await p.createOffer());await gathered(p);if(!dead)tell(who,p)}catch(e){}}
  async function signal(who,s){const key=who+s.type+String(s.sdp).slice(0,90);if(heard.has(key))return;heard.add(key);
    try{if(s.type==='offer'){try{pc?.close?.()}catch(e){}dc=null;if(!rtc(who))return;const p=pc;p.ondatachannel=e=>wire(e.channel);await p.setRemoteDescription(s);await p.setLocalDescription(await p.createAnswer());await gathered(p);if(!dead)tell(who,p)}
      else if(s.type==='answer'&&who===pcWith)await pc.setRemoteDescription(s)}catch(e){}}
  const tm=setInterval(()=>{const n=Date.now();
    for(const[k,o]of all)if(k!==me&&n-o.updatedAt>20000){all.delete(k);if(k===pcWith){try{pc.close()}catch(e){}pc=dc=null;pcWith=''}}
    if(!(dirty&&n-last>=38||n-last>400))return;dirty=false;last=n;const m={f:me,q:++seq,p:mine};
    if(dc?.readyState==='open'){dc.send(JSON.stringify(m));if(n-lastRelay<900)return}
    lastRelay=n;relay(m)},19);
  const end=()=>{if(dead)return;dead=true;clearTimeout(to);setTimeout(()=>{clearInterval(tm);links.forEach(l=>l.close());try{pc?.close?.()}catch(e){}},500);if(!ready)done(null)};
  const to=setTimeout(end,15000);
  const room={presence:async o=>{mine={...mine,...o};for(const k in mine)if(mine[k]===null)delete mine[k];mine=JSON.parse(JSON.stringify(mine));dirty=true;own()},
    peers:()=>[...all.values()],onPeers:()=>()=>{},close:end,info:()=>({direct:dc?.readyState==='open',up:links.map(l=>l.up)})};
  window.ODA=room;
  links=(window.BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']).map(link);
})};
