/* ================= 元素配置 ================= */
const ELEMENTS = [
  {id:'light', name:'光',  icon:'✦', rgb:'216,184,120', filter:'none',
   desc:'光 · 神秘形态', word:'配到位'},
  {id:'fire',  name:'火',  icon:'🔥', rgb:'236,107,69',  filter:'sepia(.55) saturate(1.7) hue-rotate(-32deg) brightness(1.05)', word:'燃到位'},
  {id:'water', name:'水',  icon:'💧', rgb:'74,168,224',   filter:'sepia(.5) saturate(1.8) hue-rotate(165deg) brightness(1.02)', word:'润到位'},
  {id:'ice',   name:'冰',  icon:'❄', rgb:'143,216,232',  filter:'sepia(.35) saturate(1.5) hue-rotate(150deg) brightness(1.12)', word:'冷到位'},
  {id:'wind',  name:'风',  icon:'🍃', rgb:'127,214,180',  filter:'sepia(.45) saturate(1.5) hue-rotate(95deg) brightness(1.05)', word:'快到位'},
  {id:'nat',   name:'自然',icon:'🌿', rgb:'143,201,106',  filter:'sepia(.55) saturate(1.6) hue-rotate(52deg) brightness(1.02)', word:'生到位'},
  {id:'dark',  name:'暗',  icon:'☾', rgb:'166,131,216',   filter:'sepia(.6) saturate(1.8) hue-rotate(235deg) brightness(.92)', word:'暗到位'},
  {id:'myst',  name:'神秘',icon:'✧', rgb:'224,122,184',   filter:'sepia(.5) saturate(1.7) hue-rotate(290deg) brightness(1.05)', word:'幻到位'}
];

/* ================= DOM ================= */
const body = document.body;
const row  = document.getElementById('switchRow');
const figureImg = document.getElementById('figureImg');
const curELabel = document.getElementById('curELabel');
const footEl = document.getElementById('footEl');
const heroWord = document.getElementById('heroWord');
let current = 0;

/* 生成元素按钮 */
ELEMENTS.forEach((el,i)=>{
  const b=document.createElement('button');
  b.className='el-btn'+(i===0?' active':'');
  b.style.setProperty('--btn-rgb',el.rgb);
  b.innerHTML=`<span>${el.icon}</span><small>${el.name}</small>`;
  b.title=el.desc;
  b.addEventListener('click',()=>setElement(i));
  row.appendChild(b);
});

function setElement(i){
  current=i;
  const el=ELEMENTS[i];
  body.className='el-'+el.id;
  figureImg.style.filter = `drop-shadow(0 30px 60px rgba(0,0,0,.6)) drop-shadow(0 0 40px rgba(${el.rgb},.22)) ${el.filter==='none'?'':el.filter}`;
  curELabel.textContent=el.name;
  footEl.textContent=el.name;
  // 标题文字切换（带小动画）
  heroWord.style.opacity=0; heroWord.style.transform='translateY(8px)';
  setTimeout(()=>{ heroWord.textContent=el.word; heroWord.style.opacity=1; heroWord.style.transform='none'; },180);
  // 按钮状态
  [...row.children].forEach((c,k)=>c.classList.toggle('active',k===i));
  // 切换时爆发一圈粒子
  burst(el.rgb);
}
heroWord.style.transition='opacity .2s,transform .3s cubic-bezier(.22,1,.36,1),color .8s';

/* ================= 自定义光标 ================= */
const cursor=document.getElementById('cursor');
let mouseX=innerWidth/2, mouseY=innerHeight/2, cx=mouseX, cy=mouseY;
addEventListener('mousemove',e=>{
  mouseX=e.clientX; mouseY=e.clientY;
  cursor.style.left=mouseX+'px'; cursor.style.top=mouseY+'px';
});
// hover 放大
document.querySelectorAll('a,button,.el-btn').forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor.classList.add('big'));
  el.addEventListener('mouseleave',()=>cursor.classList.remove('big'));
});

/* ================= 立绘视差 ================= */
const figure=document.getElementById('figure');
addEventListener('mousemove',e=>{
  const nx=(e.clientX/innerWidth-.5), ny=(e.clientY/innerHeight-.5);
  figureImg.style.setProperty('--px',(nx*22)+'px');
  figureImg.style.setProperty('--py',(ny*14)+'px');
});

/* ================= 粒子系统 ================= */
const canvas=document.getElementById('particles');
const ctx=canvas.getContext('2d');
let W,H,parts=[];
function resize(){
  W=canvas.width=innerWidth*devicePixelRatio;
  H=canvas.height=innerHeight*devicePixelRatio;
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}
function initParts(){
  const n=Math.min(90,Math.floor(innerWidth/16));
  parts=Array.from({length:n},()=>({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight,
    r:Math.random()*1.6+.4, vy:-(Math.random()*.35+.12),
    vx:(Math.random()-.5)*.18, a:Math.random()*.5+.2,
    phase:Math.random()*Math.PI*2, sp:Math.random()*.02+.008
  }));
}
function drawParts(t){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  const rgb=ELEMENTS[current].rgb;
  parts.forEach(p=>{
    p.y+=p.vy; p.x+=p.vx; p.phase+=p.sp;
    if(p.y<-10){p.y=innerHeight+10;p.x=Math.random()*innerWidth}
    const twinkle=.55+.45*Math.sin(p.phase);
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(${rgb},${p.a*twinkle})`;
    ctx.fill();
  });
  requestAnimationFrame(drawParts);
}
resize(); initParts(); requestAnimationFrame(drawParts);
addEventListener('resize',()=>{resize();initParts()});

/* 切换时的粒子爆发 */
let bursts=[];
function burst(rgb){
  const x=innerWidth*.62, y=innerHeight*.5;
  for(let i=0;i<36;i++){
    const a=Math.random()*Math.PI*2, s=Math.random()*4+1.5;
    bursts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,rgb,r:Math.random()*2+.8});
  }
}
/* 在粒子主循环里叠加爆发（用第二个 rAF） */
function drawBursts(){
  ctx.save();
  bursts.forEach(b=>{
    b.x+=b.vx; b.y+=b.vy; b.vx*=.96; b.vy*=.96; b.life-=.018;
    if(b.life<=0) return;
    ctx.beginPath(); ctx.arc(b.x,b.y,Math.max(0.01,b.r*b.life),0,Math.PI*2);
    ctx.fillStyle=`rgba(${b.rgb},${b.life*.8})`; ctx.fill();
  });
  bursts=bursts.filter(b=>b.life>0);
  ctx.restore();
  requestAnimationFrame(drawBursts);
}
requestAnimationFrame(drawBursts);

/* ================= 滚动渐显 ================= */
const io=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.style.opacity=1; e.target.style.transform='none'; } });
},{threshold:.12});
document.querySelectorAll('.feature-card,.manifesto-inner,.iface-copy,.phone-mock,.qr-section>.sec-tag,.qr-section h2,.qr-box').forEach((el,i)=>{
  el.style.opacity=0; el.style.transform='translateY(30px)';
  el.style.transition=`opacity .8s cubic-bezier(.22,1,.36,1) ${(i%3)*.08}s,transform .8s cubic-bezier(.22,1,.36,1) ${(i%3)*.08}s`;
  io.observe(el);
});

/* 初始化 */
setElement(0);
