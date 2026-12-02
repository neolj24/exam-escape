const $=s=>document.querySelector(s),cv=$('#c'),x=cv.getContext('2d'),ui=$('#ui'),F=$('#F'),ctl=$('#ctl'),W=960,H=540,FL=430;
const FT="'Noto Sans KR','Malgun Gothic',sans-serif";
const TEACHER_IMG='assets/teacher.png'; // 당직 선생님 얼굴 이미지 (파일이 없으면 기본 도형으로 표시)
const FACE=new Image();if(TEACHER_IMG)FACE.src=TEACHER_IMG;
const ST=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const sl=(ms,f)=>new Promise(r=>{let t=0;const i=setInterval(()=>{t+=60;if(t>=ms||(f&&f())){clearInterval(i);r()}},60)});
const fade=a=>{F.style.opacity=a;return sl(650)};
const isT='ontouchstart' in window||navigator.maxTouchPoints>0;
let S='menu',keys={},touch={l:0,r:0},seg,si,px,face=1,hid=0,inv=0,lives=2,en=[],busy=0,ts0=0,atk,last=0;
const setS=s=>{S=s;ctl.style.display=(isT&&s==='play')?'block':'none'};

const SG=[
 {n:'고사본부',w:960,k:1,sp:100,zone:[780,860]},
 {n:'고사본부 앞',w:1700,sp:620,end:[70,'계단으로 내려가기'],doors:[],sign:[[560,'음악실'],[1050,'공용 프린터'],[1560,'급식실 통로 (잠김)']],g:0,t:0,lb:'교실 뒷문'},
 {n:'후동 3층',w:3200,sp:80,end:[3120,'경사로로 1층 가기'],doors:[600,1250,1900,2550],g:1,t:1,lb:'교실 뒷문'},
 {n:'별관 1층',w:2800,sp:80,end:[2720,'본관으로 가는 문'],doors:[650,1350],lbs:{650:'위클래스',1350:'보건실'},sign:[[2000,'2학년 교무실']],g:1,t:3,lb:'교실 뒷문'},
 {n:'후문 가는 길',w:3000,sp:80,end:[2920,'후문 열기'],doors:[550,1150,1750,2350],g:3,t:1,out:1,lb:'수풀'}
];
const L1=['기말이 이틀 남았는데\n공부를 하나도 안 해버렸다..!','어쩌지..\n이렇게 된 이상 시험지를 훔치는 것 말고는...!','그렇게 밤에 학교에 들어가\n고사본부에 도착해 시험지를 손에 넣는 것까지는 성공한다.','이제 목표는\n시험지를 가지고 안전하게 탈출해보는 것!','과연 무사히 도착할 수 있을까...'];
const E=['후문을 열고 시험지를 품에 안은 채\n학교를 빠져나왔다.','밤공기가 이렇게 시원했던가...','이제 남은 건 시험지를 펼쳐보는 것뿐!'];

/* ---------- 화면(DOM) ---------- */
function menu(){setS('menu');ui.innerHTML='<h1>시험지 탈출</h1><button class="b" id="st">게임 시작</button><div class="r"><button class="s" id="hw">게임 방법</button><button class="s" id="rk">랭킹</button></div>';
 $('#st').onclick=()=>run();$('#hw').onclick=how;$('#rk').onclick=rank}
function panel(h){ui.insertAdjacentHTML('beforeend','<div class="c" id="pn">'+h+'<button id="cl">닫기</button></div>');$('#cl').onclick=()=>$('#pn').remove()}
function how(){panel('<h2>게임 방법</h2><p>목표: 시험지를 들고 후문까지 탈출하세요.\n\n[PC] 이동: ← → 또는 A D  /  상호작용: 스페이스바\n[모바일] 왼쪽 ◀ ▶ 버튼을 꾹 눌러 이동, 오른쪽 버튼으로 상호작용\n\n교실 뒷문 근처에서는 숨기(별관 1층은 위클래스·보건실), 계단·문 앞에서는 이동\n경비원: 시야에 들어오면 목숨 -1 (2번 걸리면 실패)\n당직 선생님: 시야에 들어오면 즉시 공격 장면!\n공격 장면: 경고가 4번 깜빡인 뒤 레이저 발사 — ← → / A D / 화면 좌우 터치로 칸을 옮겨 피하세요. 한 번이라도 맞으면 게임 오버.</p>')}
function rank(){const a=JSON.parse(ST('rank')||'[]');panel('<h2>탈출 시간 랭킹</h2><p>'+(a.length?a.slice(0,5).map((t,i)=>(i+1)+'위  '+t.toFixed(1)+'초').join('\n'):'아직 기록이 없어요.')+'</p>')}
async function story(L,pos){setS('story');ui.innerHTML='<div id="sx"></div>'+(pos?'<button class="sk '+pos+'" id="sk">건너뛰기</button>':'');let sk=0;if(pos)$('#sk').onclick=()=>sk=1;
 const t=$('#sx');for(const l of L){if(sk)break;t.textContent=l;await sl(80);t.style.opacity=1;await sl(3000,()=>sk);t.style.opacity=0;await sl(950,()=>sk)}}
async function run(rp){const pos=rp?'l':(ST('played')?'r':'');
 ui.style.opacity=0;await sl(700);ui.innerHTML='';ui.style.opacity=1;
 await story(L1,pos);ST('played','1');
 await fade(1);ui.innerHTML='';lives=2;inv=0;busy=0;ts0=0;hid=0;load(0);setS('play');await fade(0)}
function over(m){setS('over');ui.innerHTML='<div class="c"><h2>실패...</h2><p>'+m+'</p><button id="rt">다시 도전</button><button id="hm">시작 화면으로</button></div>';$('#rt').onclick=()=>run();$('#hm').onclick=menu}
async function win(){const t=(performance.now()-ts0)/1000;let a=JSON.parse(ST('rank')||'[]');a.push(+t.toFixed(1));a.sort((p,q)=>p-q);ST('rank',JSON.stringify(a.slice(0,10)));
 await story(E,'');ui.innerHTML='<div class="c"><h2>탈출 성공!</h2><p>탈출 시간 '+t.toFixed(1)+'초</p><button id="hm">시작 화면으로</button><button id="rp">리플레이</button></div>';
 setS('end');$('#hm').onclick=menu;$('#rp').onclick=()=>run(1)}

/* ---------- 게임 로직 ---------- */
function load(i){si=i;seg=SG[i];px=seg.sp;hid=0;en=[];const n=seg.g||0,m=seg.t||0;
 const ty=[...Array(n).fill(1),...Array(m).fill(0)].sort(()=>Math.random()-.5);
 ty.forEach((g,j)=>{const ex=700+(seg.w-1100)*(j+.5)/ty.length;en.push({g,x:ex,tx:ex,d:-1,sp:g?110:90,p:Math.random()})})}
async function next(){if(busy)return;busy=1;if(si===0)ts0=performance.now();
 await fade(1);if(si>=4){setS('end');await fade(0);win();return}
 load(si+1);await fade(0);busy=0}
const dl=d=>(seg.lbs&&seg.lbs[d])||seg.lb;
function act(){if(busy)return;if(hid){hid=0;return}
 const d=(seg.doors||[]).find(d=>Math.abs(d-px)<45);if(d!=null){hid=1;px=d;return}
 if(seg.end&&Math.abs(seg.end[0]-px)<55)next()}
function upd(dt){if(busy)return;
 if(seg.k&&px>seg.zone[0]&&px<seg.zone[1]){next();return}
 const d=hid?0:(keys.arrowleft||keys.a||touch.l?-1:0)+(keys.arrowright||keys.d||touch.r?1:0);
 if(d){px=Math.max(30,Math.min(seg.w-30,px+d*230*dt));face=d}
 inv=Math.max(0,inv-dt);
 for(const e of en){if(e.p>0){e.p-=dt;continue}
  if(Math.abs(e.x-e.tx)<4){e.p=1+Math.random()*1.5;e.tx=500+Math.random()*(seg.w-800);continue}
  e.d=Math.sign(e.tx-e.x);e.x+=e.d*e.sp*dt;
  const dx=(px-e.x)*e.d;
  if(!hid&&inv<=0&&dx>0&&dx<(e.g?200:230)){
   if(e.g){lives--;inv=2.5;e.p=1.5;if(lives<=0){over('경비원에게 두 번 걸렸다...');return}}
   else{startAtk(e);return}}}}

/* ---------- 당직 선생님 공격 장면 ---------- */
const RD=1.85;
function startAtk(e){atk={e,l:1,t:-.8,R:[]};for(let i=0;i<6;i++){const a=[Math.random()*3|0];if(i>2){let b;do b=Math.random()*3|0;while(b===a[0]);a.push(b)}atk.R.push(a)}setS('atk')}
const mv=d=>{if(atk)atk.l=Math.max(0,Math.min(2,atk.l+d))};
function atkU(dt){atk.t+=dt;const i=Math.floor(atk.t/RD);
 if(i>=6){en=en.filter(e=>e!==atk.e);inv=2.5;setS('play');return}
 if(i>=0){const u=atk.t-i*RD;if(u>=1&&u<1.35&&atk.R[i].includes(atk.l))over('당직 선생님의 공격을 맞았다...')}}
function ppl(cx,fy,c,s,t){x.fillStyle=c;x.fillRect(cx-14*s,fy-70*s,28*s,70*s);x.beginPath();x.arc(cx,fy-84*s,13*s,0,7);
 if(t&&FACE.complete&&FACE.naturalWidth){x.save();x.clip();x.drawImage(FACE,cx-13*s,fy-97*s,26*s,26*s);x.restore()}else{x.fillStyle='#e6c9a8';x.fill()}}
function atkD(){x.fillStyle='#14080a';x.fillRect(0,0,W,H);
 const i=Math.floor(atk.t/RD),u=atk.t-i*RD;
 for(let l=0;l<3;l++){const cx=W/2+(l-1)*250;x.fillStyle=l===atk.l?'rgba(255,255,255,.08)':'rgba(255,255,255,.03)';x.fillRect(cx-115,0,230,H);
  if(i>=0&&i<6&&atk.R[i].includes(l)){
   if(u<1){if(Math.floor(u/.125)%2===0){x.fillStyle='rgba(210,73,63,.55)';x.fillRect(cx-115,H-130,230,130);x.fillStyle='#fff';x.font='bold 70px '+FT;x.textAlign='center';x.fillText('!',cx,H-48)}}
   else if(u<1.35){x.fillStyle='#ff5a4a';x.fillRect(cx-115,0,230,H);x.fillStyle='#fff';x.fillRect(cx-28,0,56,H)}}}
 ppl(W/2,150,'#8a2f3b',1.8,1);
 ppl(W/2+(atk.l-1)*250,420,'#d9d4c3',1.4);
 x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--ac');x.fillRect(0,0,W*Math.max(0,atk.t)/(6*RD),6);
 x.fillStyle='#bbb';x.font='20px '+FT;x.textAlign='center';x.fillText('← → / A D / 화면 좌우 터치로 칸 이동',W/2,H-12)}

/* ---------- 그리기 ---------- */
function drw(){const cam=Math.max(0,Math.min(seg.w-W,px-W/2)),o=seg.out,k=seg.k;
 const g=x.createLinearGradient(0,0,0,H);
 if(o){g.addColorStop(0,'#070b1c');g.addColorStop(1,'#16223a')}else if(k){g.addColorStop(0,'#2b2118');g.addColorStop(1,'#1a140e')}else{g.addColorStop(0,'#242a3b');g.addColorStop(1,'#171b27')}
 x.fillStyle=g;x.fillRect(0,0,W,H);
 if(o){x.fillStyle='#e9e6c8';x.beginPath();x.arc(780,90,34,0,7);x.fill()}
 else if(!k)for(let i=150;i<seg.w;i+=340){x.fillStyle='#35507e';x.fillRect(i-cam,110,140,130);x.fillStyle='#0c1424';x.fillRect(i-cam+68,110,4,130)}
 x.fillStyle=o?'#1b2b1d':'#0f1119';x.fillRect(0,FL,W,H-FL);
 x.textAlign='center';x.font='20px '+FT;
 if(k){x.fillStyle='#3a2c1f';for(const i of[220,420,620])x.fillRect(i-60,FL-50,120,50);
  x.fillStyle='rgba(255,255,255,.88)';x.fillRect(seg.zone[0]-cam,FL-70,seg.zone[1]-seg.zone[0],70);x.fillStyle='#fff';x.fillText('고사본부에서 나가기',(seg.zone[0]+seg.zone[1])/2-cam,FL-84)}
 for(const d of seg.doors||[]){x.fillStyle=o?'#0e2a14':'#4a3322';x.fillRect(d-30-cam,FL-120,60,120);x.fillStyle='#9a9484';x.fillText(dl(d),d-cam,FL-132)}
 x.fillStyle='#cfc9b0';for(const[sx,t]of seg.sign||[])x.fillText(t,sx-cam,200);
 if(seg.end){const ex=seg.end[0]-cam;x.fillStyle='#bdb7a0';x.fillRect(ex-26,FL-130,52,130);x.fillStyle='#000';x.fillText(si===4?'후문':'출구',ex,FL-60)}
 for(const e of en){const ex=e.x-cam,r=e.g?200:230;
  x.fillStyle=e.g?'rgba(232,197,71,.22)':'rgba(210,73,63,.28)';x.fillRect(e.d>0?ex:ex-r,FL-130,r,130);
  ppl(ex,FL,e.g?'#2f4f8f':'#8a2f3b',1,!e.g);x.fillStyle='#ddd';x.font='16px '+FT;x.fillText(e.g?'경비':'당직',ex,FL-112)}
 if(!hid&&!(inv>0&&Math.floor(inv*10)%2)){ppl(px-cam,FL,'#d9d4c3',1);x.fillStyle='#fff';x.fillRect(px-cam+face*12-5,FL-52,10,14)}
 let pr='';if(hid)pr='나오기';else{const d=(seg.doors||[]).find(d=>Math.abs(d-px)<45);if(d!=null)pr=dl(d)+' 숨기';else if(seg.end&&Math.abs(seg.end[0]-px)<55)pr=seg.end[1]}
 if(pr){x.font='bold 20px '+FT;x.fillStyle='#e8c547';x.fillText((isT?'':'[Space] ')+pr,Math.max(110,Math.min(W-110,px-cam)),FL-150)}
 x.textAlign='left';x.font='bold 26px '+FT;x.fillStyle='#d2493f';x.fillText('♥'.repeat(Math.max(0,lives))+'♡'.repeat(Math.max(0,2-lives)),20,38);
 x.font='18px '+FT;x.fillStyle='#ccc';x.fillText(seg.n,20,64);
 x.textAlign='right';x.font='bold 22px '+FT;x.fillStyle='#fff';x.fillText(ts0?((performance.now()-ts0)/1000).toFixed(1)+'초':'0.0초',W-20,36)}

function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(S==='play'){upd(dt);if(S==='play')drw()}
 else if(S==='atk'){atkU(dt);if(S==='atk')atkD()}
 else{x.fillStyle='#000';x.fillRect(0,0,W,H)}
 requestAnimationFrame(loop)}

/* ---------- 입력 ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if([' ','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;
 if(S==='play'&&(k===' '||k==='e'))act();
 if(S==='atk'){if(k==='arrowleft'||k==='a')mv(-1);if(k==='arrowright'||k==='d')mv(1)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
addEventListener('blur',()=>{keys={};touch.l=touch.r=0});
$('#g').addEventListener('pointerdown',e=>{if(S==='atk'){const r=$('#g').getBoundingClientRect();mv(e.clientX<r.left+r.width/2?-1:1)}});
for(const[id,k]of[['bl','l'],['br','r']]){const b=$('#'+id);b.onpointerdown=e=>{e.preventDefault();touch[k]=1};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,()=>touch[k]=0))}
$('#ba').onpointerdown=e=>{e.preventDefault();act()};
menu();requestAnimationFrame(loop);
