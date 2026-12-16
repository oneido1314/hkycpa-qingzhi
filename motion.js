'use strict';
const paintingMotion=(()=>{
 const layers=new Map(), TAU=2*Math.PI,{sin,cos,pow,abs}=Math;
 const noise=n=>{let v=sin(91.7*n+1.35)*9314.72;return v-Math.floor(v)};
 let playing=true, muted=false, ac, master, time=0, previous=0, request=0;
 const observer=new IntersectionObserver(items=>{for(const e of items){const layer=layers.get(e.target);if(layer)layer.visible=e.isIntersecting}wake()});
 const nodes={
 sleep:['點月亮，讓星星亮起','star',.5,.33],crumbs:['點月餅，找找金色碎屑','chime',.41,.56],steps:['點小路，追着腳印走','step',.43,.82],
 dawn:['點太陽，喚醒清晨','sun',.18,.2],night:['點月亮，聽一段晚安曲','night',.28,.26],wind:['點樹葉，吹起一陣風','leaf',.66,.1],
 tears:['點雨傘，聽雨滴聲','drop',.7,.19],storm:['點水面，畫一圈漣漪','drop',.3,.78],clear:['點颱風，看四朵雲打轉','gust',.45,.19],ball:['點皮球，聽它彈跳','ball',.42,.56],
 glass:['點玻璃杯，聽清脆的回音','glass',.26,.56],fish:['點金魚，吹出小氣泡','fish',.52,.51],song:['點畫眉聽鳥鳴，點樹葉看它搖動','bird',.34,.46],pour:['點茶杯，聽茶水落入杯中','pour',.446,.754],steam:['點茶杯，讓茶香飄起','tea',.47,.334]
 };
 const greenery={song:[.86,.01,1],night:[.18,0,-1],wind:[.69,0,1],dawn:[.89,0,1],glass:[.15,0,1],pour:[.23,0,-1],clear:[.12,0,-1],steps:[.54,0,-1],storm:[.16,0,-1],sleep:[.9,0,1]};
 function ensureAudio(){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
  if(!ac){
   ac=new A();
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;lp.Q.value=.5;
   master=ac.createGain();master.gain.value=muted?0:.32;
   master.connect(lp);lp.connect(ac.destination);
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});return true;
 }
 function sound(kind){
  if(muted||!ensureAudio())return;
  const now=ac.currentTime;
  function tone(at,d,notes,vol=.09,type='sine'){
   const o=ac.createOscillator(),g=ac.createGain(),t=now+at;
   o.type=type;
   notes.forEach((f,j)=>{const u=t+d*j/Math.max(1,notes.length-1);if(!j)o.frequency.setValueAtTime(f,t);else o.frequency.exponentialRampToValueAtTime(f,u)});
   g.gain.setValueAtTime(.0001,t);
   g.gain.linearRampToValueAtTime(vol,t+Math.min(.022,d*.18));
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03);
  }
  function chime(at,f,d=1.35,vol=.085){
   tone(at,d,[f,f],vol,'sine');
   tone(at,d*.45,[f*2,f*2],vol*.18,'triangle');
  }
  function pinkBreeze(freqStart,freqEnd,level,seconds,q=1.4){
   const len=Math.floor(ac.sampleRate*seconds);
   const buf=ac.createBuffer(1,len,ac.sampleRate),a=buf.getChannelData(0);
   let b0=0,b1=0,b2=0;
   for(let i=0;i<len;i++){
    const w=Math.random()*2-1;
    b0=.99765*b0+w*.099046;b1=.96300*b1+w*.2965164;b2=.57000*b2+w*1.0526913;
    const env=sin(Math.PI*i/len)**1.6;
    a[i]=(b0+b1+b2+w*.1848)*.18*env;
   }
   const s=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   s.buffer=buf;filter.type='bandpass';filter.Q.value=q;
   filter.frequency.setValueAtTime(freqStart,now);
   filter.frequency.exponentialRampToValueAtTime(Math.max(120,freqEnd),now+seconds);
   gain.gain.value=level;
   s.connect(filter);filter.connect(gain);gain.connect(master);s.start(now);
  }
  if(kind==='bird'){
   [[0,.17,[1175,1480,1318]],[.21,.15,[1396,1760,1568]],[.46,.22,[1318,1568,1480,1175]]].forEach(([t,d,n])=>{
    tone(t,d,n,.065,'sine');tone(t,d,n.map(x=>x*2),.008,'sine');
   });return;
  }
  if(kind==='wind'||kind==='leaf'){
   pinkBreeze(680,320,.14,1.6,1.5);
   chime(.12,659.25,1.1,.035);chime(.36,987.77,1.0,.028);return;
  }
  if(kind==='ball'){
   [0,.27,.48].forEach((t,i)=>{
    const s=1/(1+i*.45);
    tone(t,.11,[310-i*25,185-i*15],.14*s,'triangle');
    tone(t,.08,[520,390],.045*s,'sine');
   });return;
  }
  if(kind==='step'){
   [587.33,659.25,783.99].forEach((f,i)=>chime(i*.2,f,.85,.07/(1+i*.15)));return;
  }
  if(['drop','fish','pour'].includes(kind)){
   if(kind==='pour')pinkBreeze(1200,720,.08,1.1,1.2);
   const n=kind==='pour'?6:kind==='drop'?4:3;
   const scale=[523.25,587.33,659.25,783.99,880,1046.5];
   for(let i=0;i<n;i++){
    const f=scale[(i*2+(kind==='fish'?0:2))%scale.length];
    tone(i*.16,.095,[f*.85,f*1.12],.065/(1+i*.12),'sine');
   }return;
  }
  if(kind==='glass'){
   chime(0,1046.5,.75,.075);chime(.04,1567.98,.65,.045);return;
  }
  const melodies={
   tea:[392,493.88,587.33],
   home:[392,493.88,587.33],
   night:[587.33,523.25,440,392],
   sun:[523.25,659.25,783.99,1046.5]
  };
  const notes=melodies[kind]||[659.25,783.99,880,1046.5];
  notes.forEach((f,i)=>chime(i*.16,f,1.35,.075/(1+.15*i)));
 }
 function render(layer){
  const {c,fx,events}=layer,g=c.getContext('2d'),t=layer.t;
  g.setTransform(c.width/900,0,0,c.height/600,0,0);g.clearRect(0,0,900,600);
  g.lineCap='round';
  const oval=(x,y,rx,ry,col,a=1,stroke=false)=>{
   g.globalAlpha=Math.max(0,Math.min(1,a));g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
   if(stroke){g.strokeStyle=col;g.lineWidth=1.65;g.stroke()}else{g.fillStyle=col;g.fill()}
  };
  function glow(x,y,r,a,color='#ffe69b'){
   const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color+'00');oval(x,y,r,r,gr,a)
  }
  function star(x,y,r,a){
   glow(x,y,r*2.4,a*.6);g.globalAlpha=a;g.beginPath();g.moveTo(x,y-r*1.4);
   for(let j=0;j<4;j++){let z=j*Math.PI/2;g.quadraticCurveTo(x,y,x+cos(z)*r,y+sin(z)*r*1.4)}
   g.fillStyle='#fffee3';g.fill()
  }
  function petal(x,y,z,k,leaf=false){
   g.save();g.translate(x,y);g.rotate(z);g.scale(k,k*(.64+.28*sin(z)));
   g.globalAlpha=.9;g.fillStyle=leaf?'#89b642':'#ff97ac';
   g.beginPath();g.moveTo(-10,0);g.bezierCurveTo(-5,-8,8,-10,13,-3);g.lineTo(10,0);g.quadraticCurveTo(11,11,-10,0);g.fill();
   g.strokeStyle=leaf?'#e1ea8b':'#ffd2c3';g.lineWidth=1.7;g.stroke();g.restore()
  }
  const wind=events.filter(e=>e.kind==='leaf'||e.kind==='wind').reduce((v,e)=>v+Math.sin(e.age*11)*Math.exp(-1.8*e.age),0);
  if(greenery[fx]){
   const [x,y,side]=greenery[fx];
   g.save();g.translate(x*900,y*600-6);g.scale(side,1);
   g.rotate(.045*sin(t*1.6)+.36*wind);
   g.strokeStyle='#565524';g.globalAlpha=.94;g.lineWidth=3;g.beginPath();g.moveTo(12,-7);g.quadraticCurveTo(-26,36,-106,68);g.stroke();
   for(let i=0;i<7;i++){
    const u=i/6,light=fx!=='night'&&fx!=='steps'&&fx!=='sleep';
    g.save();g.translate(-u*(77+u*29),68*u);
    g.rotate((i%2?-.38:1.35)+.12*sin(t*1.8+i)+wind*(.35+.08*i));
    g.scale(.82+noise(i)*.51,.65+noise(8+i)*.54);
    const wash=g.createLinearGradient(-47,-8,0,8);
    wash.addColorStop(0,light?'#cbdc42':'#51a88a');wash.addColorStop(.5,light?'#7aaa24':'#256f65');wash.addColorStop(1,light?'#407436':'#123e46');
    g.fillStyle=wash;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-15,-19,-30,-2,-50,0);g.bezierCurveTo(-30,5,-13,23,0,0);g.fill();
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-22,4,-47,0);g.lineWidth=1;g.strokeStyle='#f8efacbb';g.stroke();g.restore();
   }g.restore()
  }
  if(['sleep','steps','night','crumbs','glass','steam','pour','clear','dawn','song'].includes(fx)){
   for(let i=0;i<32;i++){
    let x=noise(i)*900,y=noise(i+39)*215;
    if(fx==='glass'){x=105+noise(i)*245;y=182+noise(i+2)*340}
    if(fx==='sleep')x=noise(i)*250;
    if(fx==='dawn'||fx==='clear'||fx==='song'){x=fx==='song'?480+noise(i)*415:noise(i)*800;y=(fx==='dawn'?343:fx==='song'?382:345)+noise(i+4)*54}
    if(fx==='crumbs'){x=295+noise(i)*380+t%4*8;y=260-((t*.24+noise(i+8))%1)*210}
    if(fx==='night'){x=noise(i)*464;y=70+noise(i+4)*390}
    if(fx==='steam'||fx==='pour'){x=100+noise(i)*300;y=40+noise(i+4)*240}
    let a=pow(.5+.5*sin(t*2+i*3.124),5);star(x,y,(1+noise(i+65)*8)*a+.1,.88*a)
   }
  }
  if(fx==='steps'){
   [[246,569],[315,544],[337,507],[382,491],[418,457],[437,432],[480,416],[528,398],[554,378],[586,372],[622,358]].forEach(([x,y],i)=>{
    let u=((t/5.7+1-i*.055)%1);let a=Math.max(0,1-u*3.5);
    glow(x,y,45-i*2.1,a*.88);star(x,y,12*a,a);
   })
  }
  if(fx==='wind'||fx==='dawn'||fx==='clear'){
   if(fx==='dawn')glow(145,110,215,.22+.1*sin(t*1.5));
   if(fx==='clear')glow(690,70,260,.18+.12*sin(t*1.5));
   for(let i=0;i<14;i++){
    const u=(t*(.058+noise(i)*.05)+noise(i+1))%1;
    let x=(fx==='dawn'?1-u:u)*1050-70, y=noise(i+31)*420+u*175+34*sin(i+t*1.6);
    petal(x,y,2.5*u*TAU+i,noise(i)*.7+.4,fx==='clear'&&i%3===0)
   }
  }
  if(['tears','storm','ball'].includes(fx)){
   const n=fx==='storm'?150:fx==='ball'?48:95;
   for(let i=0;i<n;i++){
    let d=noise(i+298),u=(t*(.49+d*.88)+noise(i))%1,x=noise(i+21)*1070-u*156,y=660*u-35;
    if(fx==='ball'&&(x<370||x>565))continue;
    if(fx==='tears'&&x>521&&y<425)continue;
    g.lineWidth=1.1+d*.95;g.strokeStyle='#e0f9ff';g.globalAlpha=.15+.49*d;
    g.beginPath();g.moveTo(x,y);g.lineTo(x-3-3*d,y+11+17*d);g.stroke()
   }
   for(let i=0;i<18;i++){
    const u=(t*.82+noise(i))%1;
    if(fx!=='ball')oval(noise(i+7)*510,406+noise(i+9)*180,26*u,6*u,'#f4fbff',.8*(1-u),true);
    else star(375+noise(i)*185,58+noise(i+9)*215,7*u,sin(u*Math.PI)*.8)
   }
  }
  if(fx==='fish'){
   for(let i=0;i<27;i++){
    const u=(noise(i)+t*(.11+noise(i+12)*.17))%1,x=80+noise(i+42)*710+9*sin(t*2+i),y=548-u*455,r=2+noise(i+8)*9;
    oval(x,y,r,r,'#d7ffff',.64*sin(Math.PI*u),true);oval(x-r*.35,y-r*.45,r*.23,r*.2,'white',.94*sin(Math.PI*u))
   }
  }
  if(['steam','glass','pour'].includes(fx)){
   const [x,y]=fx==='steam'?[418,254]:fx==='glass'?[507,328]:[394,432];
   for(let j=0;j<4;j++){
    let h=fx==='pour'?210:117;
    for(let k=0;k<55;k++){
     let v=k/55;
     const dx=(u)=>x+9*j-12+(6+u*17)*sin(8*u-t*2+.6*j)+sin(t+j)*u*12;
     g.beginPath();g.moveTo(dx(v),y-v*h);g.lineTo(dx(v+.021),y-(v+.021)*h);
     g.lineWidth=2+v*9;g.strokeStyle='#fff9eb';g.globalAlpha=.16*(1-v)*(.6+.4*sin(j+v*6-t*2));g.stroke()
    }
   }
   if(fx==='pour')oval(417,445,(t*47)%39,((t*47)%39)*.21,'#fff7a6',.77,true)
  }
  if(fx==='song'){
   for(let i=0;i<3;i++){
    const v=(t*.38+i/3)%1;
    g.beginPath();g.arc(366,212,16+v*60,-.94,.08);g.lineWidth=3;g.strokeStyle='#fffaac';g.globalAlpha=sin(Math.PI*v)*.82;g.stroke()
   }
  }
  for(const e of events){
   let {x,y,age,kind}=e;const u=age/2.2,a=1-u;
   if(kind==='tea'||kind==='home'){
    glow(x,y,105,a*.42);
    for(let j=0;j<5;j++){
     g.beginPath();
     for(let k=0;k<49;k++){
      const v=k/48;
      g.lineTo(x+9*j-19+v*(19*sin(v*8+2*j-5*u)+u*46),y-120*u-(45+78*u)*v)
     }
     g.strokeStyle='#fffce4';g.globalAlpha=sin(u*Math.PI)*.62;g.lineWidth=3;g.stroke()
    }
   }else if(kind==='step'){
    const path=fx==='dawn'?[[630,510],[673,466],[694,426],[755,385],[780,344],[809,302]]:[[246,569],[315,544],[337,507],[382,491],[418,457],[437,432],[480,416],[528,398],[554,378],[586,372],[622,358]];
    path.forEach(([px,py],i)=>{
     const v=age-i*.12;if(v<0||v>.9)return;
     const alpha=sin(Math.PI*v/.9);
     glow(px,py,54,alpha);star(px,py,15,alpha);
    });
   }else if(kind==='feed'){
    for(let i=0;i<31;i++){
     const px=x+sin(i*43)*u*155-40*u,py=y+u*(120+noise(i)*188);
     oval(px,py,5,3.5,'#fe9a20',a);oval(px-1,py-1,3,2,'#fff6a9',a)
    }
   }else if(kind==='gust'){
    [[.4,.14],[.56,.19],[.68,.21],[.765,.24]].forEach(([cx,cy],i)=>{
     g.beginPath();g.globalAlpha=sin(Math.PI*u)*.92;g.lineWidth=4-i*.45;g.strokeStyle='#fffef3';
     for(let j=0;j<100;j++){
      const z=j*.128+9*u,r=(1-i*.19)*j*.7;
      g.lineTo(cx*900+r*cos(z)+64*u,cy*600+r*.63*sin(z)-29*u)
     }g.stroke()
    })
   }else if(kind==='tear'){
    const v=Math.min(age,1);oval(711-v*9,275+68*v*v,4,7,'#ddfcff',a);
    for(let j=0;j<6;j++){let k=(j*.143+u)%1;oval(384+j*68-k*33,45+k*395,2,12,'#d9f8ff',a)}
   }else if(kind==='pat'){
    const p=abs(sin(u*Math.PI*3));glow(550,154-12*p,76,.67*a);
    for(let i=0;i<8;i++)star(500+noise(i)*112,156-65*p*noise(i+8),6+p*4,a)
   }else if(kind==='grass'){
    for(let i=0;i<13;i++)oval(x+sin(i*3.85+u*4)*75,y-u*(99+noise(i+77)*255),4+i%8,4+i%8,'white',a,true)
   }else if(kind==='bloom'){
    for(let i=0;i<14;i++)petal(x+sin(i*37)*140*u,y+cos(i*37)*130*u+65*u*u,7*u+i,(.38+noise(i))*a)
   }else if(kind==='bird'){
    for(let i=0;i<4;i++){
     const v=Math.max(0,(age-i*.21)/1.39);if(v>1||v===0)continue;
     g.font='bold 38px Georgia,serif';g.globalAlpha=sin(Math.PI*v);g.fillStyle='#14545a';g.strokeStyle='#fffaca';g.lineWidth=5;
     const px=371+160*v,py=210-135*v+15*sin(7*v+i);
     const note=i%2?'♫':'♪';g.strokeText(note,px,py);g.fillText(note,px,py)
    }
   }else if(['drop','fish','pour','ball'].includes(kind)){
    for(let i=0;i<4;i++){
     const v=(age-i*.19)/1.33;if(v<0||v>1)continue;
     const r=v*(kind==='ball'?96:139);
     oval(x,y,r,r*(kind==='drop'||kind==='pour'?.28:1),'#f6ffff',.98*(1-v),true)
    }
    if(kind==='pour'){
     for(let j=0;j<14;j++){
      const v=(u*4+j*.07)%1;
      oval(434-16*v,296+141*v,2.5,7,'#ffedaa',a)
     }
    }
    if(kind==='fish')for(let i=0;i<16;i++){
     const px=x+sin(i*6.97+u*3)*(8+u*92),py=y-u*(120+noise(i+77)*300);
     oval(px,py,6+i%8,6+i%8,'white',a,true);oval(px-2,py-3,2,2,'white',a)
    }
   }else if(kind==='leaf'||kind==='wind'){
    for(let i=0;i<14;i++){
     petal(x+(noise(i+16)-.54)*345*u+45*sin(u*4+i)*u,y+75*u*u+noise(i+7)*182*u,9*u+i,(.35+noise(i))*a,kind==='leaf')
    }
   }else{
    glow(x,y,68+120*u,a*.62);
    for(let i=0;i<27;i++){
     const z=i*2.4,r=(52+noise(i)*136)*(1-a*a);
     star(x+sin(z)*r,y+cos(z)*r-u*60,4+noise(i+50)*10,a)
    }
   }
  }
  g.globalAlpha=1
 }
 function tick(now){
  request=0;
  if(document.hidden)return;
  if(now-previous<32){wake();return}
  const dt=Math.min(.068,(now-previous)/1000);previous=now;time+=dt;
  let active=false;
  for(const l of layers.values()){
   if(!l.visible||(!playing&&!l.events.length)||(!l.c.closest('dialog')&&document.querySelector('dialog[open]')))continue;
   if(playing)l.t+=dt;
   l.events=l.events.filter(e=>(e.age+=dt)<2.2);render(l);active=true
  }
  if(active)wake()
 }
 function wake(){if(!request)request=requestAnimationFrame(tick)}
 function add(c,fx){
  const first=!layers.has(c);
  if(first){
   c.width=c.id==='artFx'?1536:c.parentElement.id==='cover'?900:480;c.height=c.width*2/3;
   observer.observe(c)
  }
  const l={c,fx,visible:layers.get(c)?.visible??false,t:0,events:[]};
  layers.set(c,l);render(l);wake()
 }
 function interact(c,x,y,override,silent=false){
  const l=layers.get(c);if(!l)return;
  const spec=nodes[l.fx],leaves=greenery[l.fx];
  let kind=spec[1];
  if(x==null){x=spec[2];y=spec[3]}
  if(leaves&&y<.32&&abs(x-leaves[0])<.26)kind='leaf';
  if(l.fx==='song'&&x>.48&&y<.38)kind='leaf';
  if(l.fx==='song'&&y>.58&&x>.52)kind='drop';
  if(l.fx==='steps'&&x<.32&&y>.43&&y<.78)kind='drop';
  if(l.fx==='night'&&y<.18&&x>.43)kind='leaf';
  if(l.fx==='wind'&&x<.35&&y<.32)kind='sun';
  if(l.fx==='glass'&&x<.13)kind='leaf';
  if(l.fx==='ball'&&y<.32)kind='drop';
  if(l.fx==='clear'&&y>.52)kind='drop';
  kind=override||kind;
  c.dataset.response=kind;
  if(!silent)sound(({tear:'drop',grass:'fish',feed:'fish',gust:'wind',cage:'glass',ceramic:'glass',pat:'night'})[kind]||kind);
  l.events.push({kind,x:x*900,y:y*600,age:0});if(l.events.length>5)l.events.shift();
  wake();return kind
 }
 document.addEventListener('visibilitychange',wake);
 document.addEventListener('close',wake,true);
 return {add,interact,nodes,enable:on=>{playing=on;wake()},mute:on=>{muted=on;if(master)master.gain.value=on?0:.32;if(!on)ensureAudio()}}
})();
const animateArt=paintingMotion.add,motionEnabled=paintingMotion.enable;
