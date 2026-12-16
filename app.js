'use strict';
const $=s=>document.getElementById(s), reader=$('reader');
const poems=[...document.querySelectorAll('.poem')].map(card=>({
  title:card.querySelector('h3').innerText, hash:card.hash,
  img:card.querySelector('img'), text:card.querySelector('template').content.textContent
}));
let hero=0, current=0, size=matchMedia('(max-width:740px)').matches?17:20;
const number=i=>String(i+1).padStart(2,'0')+' / '+String(poems.length).padStart(2,'0');
const wrap=i=>(i+poems.length)%poems.length;
function cover(i){
  hero=wrap(i);const {title,img}=poems[hero];
  $('cover').setAttribute('aria-label','動畫繪本〈'+title+'〉');
  setCover(img);$('label').textContent='〈'+title+'〉';$('number').textContent=number(hero);
}
function zoom(d){
  size=Math.min(30,Math.max(14,size+d));$('copy').style.fontSize=size+'px';
  $('sm').disabled=size===14;$('lg').disabled=size===30;
}
const scenes=[
 [[2,"moon1","sleep","月亮倚着大廈，在燈火之上打盹"],[2,"moon2","crumbs","窗邊的月餅缺了一口，金色碎屑閃閃發亮"],[3,"moon","steps","小路上的腳印在月光中一個個亮起"]],
 [[6,"slow1","dawn","太陽探出雲端，小女孩沿着山路往上走"],[6,"slow2","night","月亮穿過葉隙，伸出小手輕拍女孩的頭"],[7,"slow","wind","花瓣飄過臉頰，涼風吹起短髮"]],
 [[4,"rain1","tears","高雄的雨點落在女孩的傘上"],[2,"storm","storm","雨水漲到門前，紙船在雨裏漂浮"],[4,"rain2","clear","孩子揮手送走颱風，陽光重新照亮愛河"],[2,"rain","ball","朋友拿着新皮球邀請女孩一起玩"]],
 [[4,"father1","glass","朝陽照亮了有缺口的牡丹花玻璃杯"],[4,"father2","fish","小金魚在水草和氣泡間追着魚糧"],[5,"father3","song","畫眉在窗前的竹籠裏歌唱"],[4,"teapot","pour","紅陶茶壺往小茶杯裏注入熱茶"],[2,"father","steam","父親閉上眼睛，茶煙在窗前繚繞"]]
]
;
// Each word locates a subject in the original 3:2 painting.
const subjects={
 sleep:[['月亮','star',.51,.32,.24],['大廈','glass',.85,.45,.16]],
 crumbs:[['月餅','chime',.44,.53,.25]],
 steps:[['小路','step',.57,.69,.125],['腳印','step',.345,.9,.18]],
 dawn:[['太陽','sun',.18,.2,.18],['每一步','step',.74,.8,.18]],
 night:[['月亮','night',.285,.22,.17],['葉子','leaf',.12,.1,.12],['小手','pat',.61,.255,.14]],
 wind:[['涼風','leaf',.64,.105,.26],['短髮','wind',.87,.37,.19]],
 tears:[['哭個不停','tear',.785,.44,.16],['噩夢','drop',.16,.15,.21]],
 storm:[['雨水','drop',.42,.77,.33],['你家','glass',.91,.34,.17]],
 clear:[['四個颱風','gust',.475,.17,.32],['趕走','wind',.36,.285,.085],['河裏','drop',.78,.61,.18]],
 ball:[['新皮球','ball',.425,.6,.15]],
 glass:[['玻璃水杯','glass',.264,.36,.18],['牡丹花','bloom',.254,.58,.135],['早飯','tea',.55,.65,.145]],
 fish:[['水草','grass',.78,.8,.15],['小金魚','fish',.48,.434,.24],['魚糧','feed',.616,.23,.13]],
 song:[['窗前','sun',.085,.28,.1],['小鳥籠','cage',.33,.235,.115],['畫眉','bird',.34,.46,.17],['囀囀鳥鳴聲','bird',.396,.365,.055]],
 pour:[['紅陶茶具','ceramic',.642,.478,.18],['壺耳','ceramic',.747,.376,.08],['小茶杯','pour',.446,.754,.138]],
 steam:[['茶香','tea',.47,.334,.135],['故鄉','home',.738,.429,.14]]
};
let unmark, currentArt;
function markWord(btn){
 clearTimeout(unmark);
 document.querySelectorAll('#copy .lit').forEach(el=>el.classList.remove('lit'));
 if(btn){btn.classList.add('lit');unmark=setTimeout(()=>btn.classList.remove('lit'),2250)}
}
function wordLine(parent,line,fx,pageIndex){
 const targets=subjects[fx].map(([word],i)=>({word,i,at:line.indexOf(word)})).filter(e=>e.at>=0).sort((a,b)=>a.at-b.at);
 let pos=0;
 for(const {word,i,at} of targets){
  parent.append(line.slice(pos,at));
  const btn=document.createElement('button');btn.className='word';btn.textContent=word;btn.dataset.cue=i;btn.dataset.scene=fx;
  btn.onclick=()=>{
   if(!book)jump(pageIndex);
   setAuto(false);
   const [,kind,x,y]=subjects[fx][i];
   respond(fx,i,kind,x,y);
   if($('tap').getBoundingClientRect().bottom<$('spread').getBoundingClientRect().top+72)$('spread').scrollTop=0;
  };
  parent.append(btn);pos=at+word.length
 }
 parent.append(line.slice(pos))
}
function respond(fx,i,kind,x,y){
 markWord($('copy').querySelector('[data-scene="'+fx+'"][data-cue="'+i+'"]'));
 paintingMotion.interact($('artFx'),x,y,kind);
}
function touchScene(x,y){
 const entries=subjects[currentArt],spec=paintingMotion.nodes[currentArt];
 if(x==null){x=spec[2];y=spec[3]}
 const near=entries.map(([,kind,a,b,r],i)=>({i,kind,d:Math.hypot(x-a,(y-b)*.77),r})).filter(o=>o.d<o.r).sort((a,b)=>a.d-b.d)[0];
 if(near)respond(currentArt,near.i,near.kind,x,y);
 else{
  const k=paintingMotion.interact($('artFx'),x,y);
  const i=entries.findIndex(e=>e[1]===k);
  markWord($('copy').querySelector('[data-scene="'+currentArt+'"][data-cue="'+i+'"]'))
 }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sceneImages=Object.fromEntries([...document.querySelectorAll('#assets img')].map(img=>[img.dataset.key,img]));
let book=false, sheet=0, moving=!reduced.matches, auto=false, timeout, lastHash='';
const ids=poems.map(p=>p.hash.slice(6));
poems.forEach((p,i)=>{
 const lines=p.text.split('\n').filter(Boolean);
 sceneImages[scenes[i][0][1]]=p.img;
 p.img=sceneImages[ids[i]];p.img.alt=scenes[i].at(-1)[3];
 p.frames=scenes[i].map(([count,key,fx,alt])=>({lines:lines.splice(0,count),src:sceneImages[key].src,fx,alt}));
});
const posterFx=['steps','wind','ball','steam'];
const heroLayer=document.createElement('canvas');heroLayer.setAttribute('aria-hidden','true');
function setCover(img){
 $('cover').replaceChildren(img.cloneNode(),heroLayer);animateArt(heroLayer,posterFx[hero]);
}
function toggleMotion(on){
 moving=on;
 document.body.classList.toggle('still',!on);
 $('motion').setAttribute('aria-pressed',on);
 $('motion').textContent=on?'暫停動畫':'播放動畫';
 $('motionBook').setAttribute('aria-label',$('motion').textContent);
 $('motionBook').title=$('motion').textContent;
 $('motionBook').innerHTML='<svg viewBox="0 0 24 24" fill="none"><path stroke-width="3" d="'+(on?'M8 4V20M16 4V20':'M6 4L19 12L6 20Z')+'"/></svg>';
 motionEnabled(on);
}
$('motionBook').onclick=$('motion').onclick=()=>toggleMotion(!moving);
toggleMotion(moving);
document.querySelectorAll('.thumb canvas').forEach((c,i)=>animateArt(c,poems[i].frames[0].fx));
function setAuto(on){
 auto=on;clearTimeout(timeout);
 $('auto').textContent=on?'停止翻頁':'自動翻頁';$('auto').setAttribute('aria-pressed',on);
 if(!on)return;
 const frames=poems[current].frames;
 const delay=4200+frames[sheet].lines.length*1160;
 timeout=setTimeout(()=>{
   if(!reader.open||!book||document.hidden||sheet>=frames.length-1){setAuto(false);return}
   turn(1,true);
 },delay);
}
$('auto').onclick=()=>{
 stopSpeech();
 if(!auto&&sheet===poems[current].frames.length-1)jump(0);
 setAuto(!auto);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setAuto(false)});
function dotButtons(count){
 $('dots').replaceChildren();
 for(let j=0;j<count;j++){
  const b=document.createElement('button');b.setAttribute('aria-label','第 '+(j+1)+' 頁');
  if(j===sheet)b.setAttribute('aria-current','page');b.onclick=()=>jump(j);$('dots').append(b);
 }
}
function renderReader(i,p=-1){
 if(!carry)stopSpeech();
 current=wrap(i);const item=poems[current],count=item.frames.length;
 book=p>=0;sheet=book?Math.min(count-1,p):0;
 const frame=item.frames[sheet],last=sheet===count-1;
 currentArt=book?frame.fx:posterFx[current];
 markWord(null);
 $('tap').setAttribute('aria-label',book?frame.alt:item.img.alt);
 reader.classList.toggle('story',book);
 $('choose').value=current;$('poemTitle').textContent=item.title;
 const picture=$('picture');
 const src=book?frame.src:item.img.src;
 picture.style.visibility='hidden';$('artFx').hidden=true;
 animateArt($('artFx'),currentArt);
 const reveal=()=>{
  if(!picture.naturalWidth||picture.src!==src)return;
  picture.style.visibility='visible';$('artFx').hidden=false;
  if(book&&!last){const preload=new Image();preload.src=item.frames[sheet+1].src}
 };
 picture.onload=reveal;picture.src=src;picture.alt=book?frame.alt:item.img.alt;
 if(picture.complete)reveal();
 $('auto').hidden=!book;$('dots').hidden=!book;
 $('copy').replaceChildren();
 if(book){
   frame.lines.forEach((line,j)=>{
    const span=document.createElement('span');wordLine(span,line,frame.fx,sheet);span.style.setProperty('--delay',(j*.34+.14)+'s');$('copy').append(span)
   });
   dotButtons(count);
 }else{
   let idx=0,left=item.frames[0].lines.length;
   item.text.split('\n').forEach((line,j)=>{
    if(j)$('copy').append('\n');
    if(!line)return;
    if(!left)left=item.frames[++idx].lines.length;
    wordLine($('copy'),line,item.frames[idx].fx,idx);left--;
   })
 }
 $('poemTitle').nextElementSibling.textContent='青之';
 $('switchMode').textContent=book?'閱讀全詩':'動畫繪本';
 $('current').textContent=book?(sheet+1)+' / '+count:number(current);
 $('prev').textContent=book?'← 上一頁':'← 上一首';
 $('prev').disabled=book&&!sheet;
 $('next').textContent=book?(last?'重新閱讀 ↺':'下一頁 →'):'下一首 →';
 if(!reader.open)reader.showModal();
 $('spread').scrollTop=0;
 if(moving&&book){
  $('picture').animate([{opacity:.25},{opacity:1}],{duration:480,easing:'ease-out'});
  $('spread').classList.remove('flip');void $('spread').offsetWidth;$('spread').classList.add('flip');
 }
 if(!book||last)setAuto(false);
 else if(auto)setAuto(true);
}
const linkFor=(i,p)=>p<0?poems[i].hash:'#book-'+ids[i]+'-'+(p+1);
function fromHash(){
 const match=/^#(book|read)-([a-z]+)(?:-(\d+))?$/.exec(location.hash);
 const i=match?ids.indexOf(match[2]):-1;
 setAuto(false);
 if(i<0){reader.close();reader.classList.remove('wide');return}
 renderReader(i,match[1]==='book'?Math.max(0,Number(match[3]||1)-1):-1);
}
function change(i,p){
 history.replaceState(history.state,'',linkFor(i,p));renderReader(i,p);
}
function jump(p){setAuto(false);change(current,p)}
function turn(d,play=false){
 if(!play)setAuto(false);
 if(!book){change(wrap(current+d),-1);return}
 if(sheet+d<0)return;
 change(current,(sheet+d)%poems[current].frames.length);
}
function openPoem(i,p=-1){
 lastHash=location.hash;history.pushState({poem:true},'',linkFor(i,p));renderReader(i,p);
}
function closePoem(){
 stopSpeech();
 setAuto(false);reader.classList.remove('wide');reader.close();
 if(history.state?.poem)history.back();
 else {history.replaceState(null,'',lastHash||'#verse');if(!lastHash)$('verse').scrollIntoView({behavior:'instant'})}
}
document.querySelectorAll('.poem,.playbook').forEach(a=>a.onclick=e=>{
 if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openPoem(ids.indexOf(a.closest('.work').querySelector('.poem').id),a.classList.contains('playbook')||e.target.closest('.thumb')?0:-1)}
});
window.addEventListener('hashchange',fromHash);
$('back').onclick=()=>cover(hero-1);$('ahead').onclick=()=>cover(hero+1);
$('label').onclick=$('cover').onclick=()=>openPoem(hero,0);
$('cover').title='開啟動畫繪本';
$('next').onclick=()=>turn(1);$('prev').onclick=()=>turn(-1);
$('choose').onchange=()=>{setAuto(false);change(+$('choose').value,book?0:-1)};
$('switchMode').onclick=()=>jump(book?-1:0);
$('sm').onclick=()=>zoom(-2);$('lg').onclick=()=>zoom(2);
$('fullpage').onclick=()=>{
 const wide=reader.classList.toggle('wide');$('fullpage').setAttribute('aria-label',wide?'還原畫面':'全螢幕');
};
reader.onclose=()=>{$('fullpage').setAttribute('aria-label','全螢幕');setAuto(false)};
$('close').onclick=closePoem;
reader.oncancel=e=>{e.preventDefault();closePoem()};
reader.onclick=e=>{if(e.target===reader)closePoem()};
let quiet=false;
const soundButton=$('sound');
function updateSound(){
 soundButton.title=quiet?'開啟插畫音效':'關閉插畫音效';
 soundButton.setAttribute('aria-label',soundButton.title);
 soundButton.setAttribute('aria-pressed',!quiet);
 soundButton.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(quiet?'M16 9L22 15M22 9L16 15':'M15 8Q19 12 15 16M18 5Q25 12 18 19')+'"/></svg>';
}
updateSound();
soundButton.onclick=()=>{quiet=!quiet;paintingMotion.mute(quiet);updateSound()};
const tap=$('tap');
let down;
tap.onpointerdown=e=>down={x:e.clientX,y:e.clientY};
tap.onclick=e=>{
 if(e.detail&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>16)return;
 setAuto(false);
 const box=tap.getBoundingClientRect();
 if(!e.detail)touchScene();
 else touchScene((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
};
// High-quality neural MP3 recitation (Cantonese & Simplified-backed Mandarin), with Simplified TTS fallback.
const synth=window.speechSynthesis;
const player=new Audio();player.preload='auto';
const T2S=Object.fromEntries([...'滿裏廈牆餅腳太陽雲頭給溫說葉輕難惡涼風臉髮邊熱愛時為麼負嗎還發夢許漲嚇個颱趕們過剛買櫃隻繪畫豔紅飯魚綠搖糧宮掛編鳥籠黃囀鳴聲喚認燒開繭壺細閉彷彿鄉'].map((c,i)=>[c,'满里厦墙饼脚太阳云头给温说叶轻难恶凉风脸发边热爱时为么负吗还发梦许涨吓个台赶们过刚买柜只绘画艳红饭鱼绿摇粮宫挂编鸟笼黄啭鸣声唤认烧开茧壶细闭仿佛乡'[i]]));
const toSimplified=s=>[...s].map(c=>T2S[c]||c).join('');
let timings=null;
fetch('audio/timings.json?v=3').then(r=>r.ok?r.json():null).then(d=>{timings=d}).catch(()=>{});
let serial=0,reading=false,language='yue',gap,watch,utterance,voice,carry=false,waiting=false,activeLine=-1;
const speechLabel=()=>language==='yue'?'廣東話':'普通話';
function findVoice(){
 const list=synth?.getVoices()||[];
 const tag=v=>v.lang.toLowerCase().replaceAll('_','-');
 const rules=language==='yue'?[/^yue(?:-|$)/,/^zh-(?:hant-)?hk(?:-|$)/,/^zh-(?:hant-)?mo(?:-|$)/]:[/^(zh|cmn)-(hans-)?cn(?:-|$)/,/^cmn(?:-|$)/,/^zh-(hans-)?sg(?:-|$)/,/^zh-(hant-)?tw(?:-|$)/,/^zh(-hans)?$/];
 for(const rule of rules){
  const matches=list.filter(v=>rule.test(tag(v)));
  if(matches.length)return matches.find(v=>/neural|natural|xiaoxiao|hiumaan|tingting|sinji/i.test(v.name))||matches.find(v=>v.localService)||matches[0]
 }
}
function speechUI(msg=''){
 $('narrate').textContent=reading?'停止朗讀':'開始朗讀';
 $('narrate').setAttribute('aria-pressed',reading);
 $('narrate').title=reading?'停止朗讀':'由本頁朗讀至篇末';
 $('voiceInfo').textContent=msg;
 $('voiceInfo').hidden=!msg;
}
function highlightLine(idx){
 if(idx===activeLine)return;
 activeLine=idx;
 const all=[...$('copy').children],line=all[idx];
 $('copy').querySelector('.spoken')?.classList.remove('spoken');
 if(!line)return;
 line.classList.add('spoken');
 const rr=line.getBoundingClientRect(),ss=$('spread').getBoundingClientRect();
 if(rr.bottom>ss.bottom-6||rr.top<ss.top)$('spread').scrollBy({top:rr.top-ss.top-ss.height*.46,behavior:moving?'smooth':'instant'});
 const cue=line.querySelector('.word');
 if(cue&&moving){
  const [,kind,x,y]=subjects[currentArt][+cue.dataset.cue];
  paintingMotion.interact($('artFx'),x,y,kind,true)
 }
}
function stopSpeech(msg=''){
 serial++;clearTimeout(gap);clearTimeout(watch);
 const active=reading;reading=false;waiting=false;activeLine=-1;
 player.pause();player.onended=null;player.onerror=null;player.ontimeupdate=null;
 if(synth&&active)synth.cancel();
 utterance=null;
 $('copy').querySelector('.spoken')?.classList.remove('spoken');
 speechUI(msg)
}
function playLineTTS(i,token){
 if(token!==serial||!reading||!reader.open)return;
 const all=[...$('copy').children],line=all[i];
 if(!line){
  if(sheet+1===poems[current].frames.length){stopSpeech();return}
  carry=true;turn(1);carry=false;
  gap=setTimeout(()=>playLineTTS(0,token),500);return;
 }
 highlightLine(i);
 const spokenText=language==='cmn'?toSimplified(line.textContent):line.textContent.replaceAll('囀','轉');
 const u=utterance=new SpeechSynthesisUtterance(spokenText);
 u.voice=voice;u.lang=language==='cmn'?'zh-CN':voice.lang;u.rate=language==='yue'?.88:.9;u.pitch=1;
 const fail=()=>{if(token===serial&&utterance===u)stopSpeech('未能播放'+speechLabel()+'，請檢查裝置的語音設定後重試。')};
 watch=setTimeout(fail,16000);
 u.onend=()=>{
  if(token!==serial||utterance!==u)return;
  clearTimeout(watch);utterance=null;
  gap=setTimeout(()=>playLineTTS(i+1,token),i+1<all.length?280:650);
 };
 u.onerror=fail;
 try{synth.speak(u)}catch{fail()}
}
function fallbackTTS(token){
 if(token!==serial||!reading||!reader.open)return;
 if(!synth||!window.SpeechSynthesisUtterance){stopSpeech('未能載入朗讀音檔，請稍後重試。');return}
 voice=findVoice();
 if(!voice){stopSpeech('未能載入朗讀音檔，且裝置未找到'+speechLabel()+'語音。');return}
 playLineTTS(0,token);
}
function playAudioPage(token){
 if(token!==serial||!reading||!reader.open)return;
 activeLine=-1;
 const pid=ids[current],pageNum=sheet+1,key=pid+'-'+pageNum;
 const src='audio/'+language+'/'+key+'.mp3?v=3';
 const cues=timings?.[language]?.[key];
 highlightLine(0);
 if(pageNum<poems[current].frames.length){
  const nextPreload=new Audio('audio/'+language+'/'+pid+'-'+(pageNum+1)+'.mp3?v=3');
  nextPreload.preload='auto';
 }
 player.ontimeupdate=()=>{
  if(token!==serial||!reading||!reader.open)return;
  const total=$('copy').children.length;
  if(!total)return;
  const t=player.currentTime;
  let idx=0;
  if(Array.isArray(cues)&&cues.length===total){
   for(let j=0;j<cues.length;j++)if(t>=Math.max(0,cues[j]-.12))idx=j;
  }else if(player.duration>0){
   idx=Math.min(total-1,Math.floor(t/player.duration*total));
  }
  highlightLine(idx);
 };
 player.onended=()=>{
  if(token!==serial||!reading||!reader.open)return;
  if(sheet+1>=poems[current].frames.length){stopSpeech();return}
  carry=true;turn(1);carry=false;
  gap=setTimeout(()=>playAudioPage(token),520);
 };
 player.onerror=()=>{if(token===serial&&reading)fallbackTTS(token)};
 player.src=src;
 player.currentTime=0;
 const p=player.play();
 if(p&&typeof p.catch==='function'){
  p.catch(err=>{
   if(token!==serial||!reading)return;
   if(err&&err.name==='AbortError')return;
   fallbackTTS(token);
  });
 }
}
function startSpeech(){
 stopSpeech();setAuto(false);
 if(!book)jump(0);
 reading=true;speechUI();
 playAudioPage(serial);
}
synth?.getVoices();
synth?.addEventListener?.('voiceschanged',()=>{if(waiting&&synth.getVoices().length)startSpeech()});
$('narrate').onclick=()=>reading?stopSpeech():startSpeech();
for(const lang of ['yue','cmn'])$(lang).onclick=()=>{
 const restart=reading;stopSpeech();language=lang;
 for(const option of ['yue','cmn'])$(option).setAttribute('aria-pressed',option===lang);
 if(restart)startSpeech()
};
reader.addEventListener('close',()=>stopSpeech());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech()});

function swipe(area,step){
 let x,y;area.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});
 area.addEventListener('touchend',e=>{if(x==null||e.touches.length)return;let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1);x=null},{passive:true})
}
swipe($('cover'),d=>cover(hero+d));swipe($('spread'),turn);
function menu(open){$('nav').classList.toggle('open',open);$('toggle').setAttribute('aria-expanded',open)}
$('toggle').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(!reader.open||e.target.tagName==='SELECT')return;
 if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);
});
const links=[...document.querySelectorAll('nav a')];
function track(){
 const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
 const active=bottom?links.at(-1):links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.33).at(-1)||links[0];
 links.forEach(a=>a.classList.toggle('here',a===active));
}
window.addEventListener('scroll',track,{passive:true});track();zoom(0);cover(0);fromHash();
