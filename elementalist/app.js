/* ============ 10 种官方形态 ============ */
const FORMS = [
  {id:'light', name:'光',   en:'LIGHT',   img:'forms/light.webp',
   title:'一切的开始，<em>本源之光</em>。',
   desc:'出生时的初始形态。纯净的白金之光，是所有元素演化的起点。',
   combo:'本源 · 无', color:'#e8d9a0'},
  {id:'fire',  name:'火',   en:'FIRE',    img:'forms/fire.webp',
   title:'让符文<em>燃烧</em>起来。',
   desc:'第一次进化的选择之一。炽烈的橙红烈焰，技能附带爆裂的火焰特效。',
   combo:'进化 · 一次', color:'#f0793f'},
  {id:'water', name:'水',   en:'WATER',   img:'forms/water.webp',
   title:'以<em>水流</em>回应万物。',
   desc:'第一次进化的选择之一。深邃的蓝绿潮汐，命中时水花四溅。',
   combo:'进化 · 一次', color:'#4fc3d8'},
  {id:'wind',  name:'风',   en:'AIR',     img:'forms/wind.webp',
   title:'乘<em>气流</em>而行。',
   desc:'第一次进化的选择之一。轻盈的浅蓝气旋，动作迅捷如风。',
   combo:'进化 · 一次', color:'#bcd8e8'},
  {id:'nature',name:'自然', en:'NATURE',  img:'forms/nature.webp',
   title:'让<em>生命</em>缠绕符文。',
   desc:'第一次进化的选择之一。苍翠的藤蔓与叶片，充满生机的绿色形态。',
   combo:'进化 · 一次', color:'#9ed45f'},
  {id:'storm', name:'风暴', en:'STORM',   img:'forms/storm.webp',
   title:'<em>雷暴</em>在指尖汇聚。',
   desc:'火 + 风。金色闪电交织的未来科技感，技能伴随电光划过。',
   combo:'火 + 风', color:'#e8cf78'},
  {id:'ice',   name:'冰',   en:'ICE',     img:'forms/ice.webp',
   title:'将战场<em>冻结</em>。',
   desc:'水 + 风。藏蓝与雾蓝的冰晶菱柱，技能落下时有雪花飘散。',
   combo:'水 + 风', color:'#8fdcf0'},
  {id:'magma', name:'熔岩', en:'MAGMA',   img:'forms/magma.webp',
   title:'从地心涌出的<em>岩浆</em>。',
   desc:'火 + 自然。暗红与黑的高阶形态，烈焰与岩晶融为一体。',
   combo:'火 + 自然', color:'#ef5a3c'},
  {id:'mystic',name:'神秘', en:'MYSTIC',  img:'forms/mystic.webp',
   title:'<em>秘术</em>如蝶舞纷飞。',
   desc:'水 + 自然。樱粉与紫罗兰的梦幻形态，技能化作蝴蝶翩翩。',
   combo:'水 + 自然', color:'#e59ad8'},
  {id:'dark',  name:'暗',   en:'DARK',    img:'forms/dark.webp',
   title:'拥抱<em>黑暗</em>的力量。',
   desc:'水 + 火 或 自然 + 风。暗夜紫的终极形态，虚空能量在法杖中流转。',
   combo:'水 + 火 / 自然 + 风', color:'#a683d8'}
];

/* ============ 注入 10 个形态屏 ============ */
const scrolly=document.getElementById('scrolly');
let screensHTML='';
FORMS.forEach((f,i)=>{
  screensHTML+=`
  <section class="form-screen" id="s${i}" data-i="${i}">
    <div class="form-inner">
      <div class="form-copy">
        <div class="form-idx">FORM ${String(i+1).padStart(2,'0')} / 10</div>
        <div class="form-name">${[...f.name].map(c=>`<span class="ch">${c}</span>`).join('')}<span class="en">${f.en}</span></div>
        <div class="form-title">${f.title}</div>
        <div class="form-desc">${f.desc}</div>
        <div class="form-meta"><span><b>${f.combo}</b>元素来源</span><span><b>${f.en}</b>形态代号</span></div>
      </div>
      <div class="figure-holder">
        <div class="figure-aurora"></div><div class="figure-halo"></div><div class="figure-ring"></div>
        <img class="form-figure" src="${f.img}" alt="大元素使 ${f.name} 形态" draggable="false">
      </div>
    </div>
    ${i===0?'<div class="scroll-hint"><span>SCROLL TO TRANSFORM</span><i></i></div>':''}
  </section>`;
});
scrolly.insertAdjacentHTML('afterbegin',screensHTML);

/* ============ 进度点 ============ */
const progress=document.getElementById('progress');
FORMS.forEach((f,i)=>{
  const d=document.createElement('div');
  d.className='pdot'+(i===0?' active':'');
  d.dataset.name=f.name; d.title=f.name+' 形态';
  d.addEventListener('click',()=>document.getElementById('s'+i).scrollIntoView({behavior:'smooth'}));
  progress.appendChild(d);
});
const pdots=[...progress.children];
const footEl=document.getElementById('footEl');

/* ============ 滚动切换主题 ============ */
let activeForm=-1;
const horizon=document.getElementById('horizon');
function sweepHorizon(){
  horizon.classList.remove('sweep');void horizon.offsetWidth;horizon.classList.add('sweep');
}
function setForm(i){
  if(i===activeForm)return;
  const first=activeForm===-1;
  activeForm=i;
  const f=FORMS[i];
  document.body.className='el-'+f.id;
  pdots.forEach((d,k)=>d.classList.toggle('active',k===i));
  footEl.textContent=f.name;
  burst(f.color);
  if(!first)sweepHorizon();
}
const screens=[...document.querySelectorAll('.form-screen')];

// 入场动画 observer（只管 .in，不管主题）
const inIo=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting && e.intersectionRatio>0.15) e.target.classList.add('in'); });
},{threshold:[0.15,0.5]});
screens.forEach(s=>inIo.observe(s));

// 主题切换：按视口中心最近的屏决定，最稳定
let ticking=false;
function onScroll(){
  if(ticking)return; ticking=true;
  requestAnimationFrame(()=>{
    const center=innerHeight/2;
    let best=0,bestDist=Infinity;
    screens.forEach((s,i)=>{
      const r=s.getBoundingClientRect();
      const d=Math.abs((r.top+r.bottom)/2-center);
      if(d<bestDist){bestDist=d;best=i;}
    });
    // 判断是否在尾部区域（finale/qr）
    const feat=document.getElementById('features').getBoundingClientRect();
    if(feat.top<center){
      pdots.forEach(d=>d.classList.remove('active'));
      footEl.textContent='十形态';
      if(activeForm!==-2){ activeForm=-2; document.body.className='el-mystic'; }
    }else{
      setForm(best);
    }
    ticking=false;
  });
}
addEventListener('scroll',onScroll,{passive:true});

/* ============ 光标 ============ */
const cursor=document.getElementById('cursor');
const mouse={x:-999,y:-999};
const trails=[];
addEventListener('mousemove',e=>{
  cursor.style.left=e.clientX+'px'; cursor.style.top=e.clientY+'px';
  mouse.x=e.clientX; mouse.y=e.clientY;
  trails.push({x:e.clientX,y:e.clientY,life:1});
  if(trails.length>26)trails.shift();
});
document.querySelectorAll('a,.pdot').forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor.classList.add('big'));
  el.addEventListener('mouseleave',()=>cursor.classList.remove('big'));
});
addEventListener('mousemove',e=>{
  const nx=(e.clientX/innerWidth-.5),ny=(e.clientY/innerHeight-.5);
  screens.forEach(s=>{
    if(s.classList.contains('in')){
      const img=s.querySelector('.form-figure');
      if(img){ img.style.setProperty('--px',(nx*20)+'px'); img.style.setProperty('--py',(ny*12)+'px'); }
    }
  });
});

/* ============ 粒子 ============ */
const canvas=document.getElementById('particles');
const ctx=canvas.getContext('2d');
let W,H,parts=[],bursts=[];
function resize(){ W=canvas.width=innerWidth*devicePixelRatio; H=canvas.height=innerHeight*devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); }
function initParts(){
  const n=Math.min(80,Math.floor(innerWidth/18));
  parts=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.5+.4,
    vy:-(Math.random()*.32+.1),vx:(Math.random()-.5)*.16,a:Math.random()*.5+.2,phase:Math.random()*6.28,sp:Math.random()*.02+.008}));
}
function hexToRgb(hex){const h=hex.replace('#','');return `${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)}`;}
let curColor='232,217,160';
function drawParts(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  parts.forEach(p=>{
    p.y+=p.vy;p.x+=p.vx;p.phase+=p.sp;
    if(p.y<-10){p.y=innerHeight+10;p.x=Math.random()*innerWidth;}
    const tw=.55+.45*Math.sin(p.phase);
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.28);
    ctx.fillStyle=`rgba(${curColor},${p.a*tw})`;ctx.fill();
  });
  bursts.forEach(b=>{
    b.x+=b.vx;b.y+=b.vy;b.vx*=.96;b.vy*=.96;b.life-=.018;
    if(b.life<=0)return;
    ctx.beginPath();ctx.arc(b.x,b.y,Math.max(.01,b.r*b.life),0,6.28);
    ctx.fillStyle=`rgba(${b.rgb},${b.life*.8})`;ctx.fill();
  });
  bursts=bursts.filter(b=>b.life>0);
  // 光标拖尾（灵感：premotio Trails）
  trails.forEach(t=>{
    t.life-=.045;
    if(t.life<=0)return;
    ctx.beginPath();ctx.arc(t.x,t.y,2.2*t.life,0,6.28);
    ctx.fillStyle=`rgba(${curColor},${t.life*.5})`;ctx.fill();
  });
  for(let i=trails.length-1;i>=0;i--) if(trails[i].life<=0) trails.splice(i,1);
}

/* ============ 点阵流场背景（灵感：dotforge 波干涉/同心脉冲） ============ */
const dotCanvas=document.getElementById('dotfield');
const dctx=dotCanvas.getContext('2d');
function dresize(){dotCanvas.width=innerWidth*devicePixelRatio;dotCanvas.height=innerHeight*devicePixelRatio;
  dctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
function drawDots(t){
  dctx.clearRect(0,0,innerWidth,innerHeight);
  const sp=30, cx=innerWidth*.66, cy=innerHeight*.48, ph=scrollY*.002;
  for(let x=sp/2;x<innerWidth;x+=sp){
    for(let y=sp/2;y<innerHeight;y+=sp){
      const wave=Math.sin(x*.008+t*.7+ph)+Math.cos(y*.009-t*.5);
      const d=Math.hypot(x-cx,y-cy);
      const pulse=Math.sin(d*.014-t*1.6)*Math.exp(-d/(innerWidth*.42));
      let a=.028+wave*.02+pulse*.14;
      const dm=Math.hypot(x-mouse.x,y-mouse.y);
      if(dm<160) a+=.28*(1-dm/160);
      if(a<=.045) continue;
      if(a>.5)a=.5;
      dctx.fillStyle=`rgba(${curColor},${a.toFixed(3)})`;
      dctx.fillRect(x-1,y-1,2,2);
    }
  }
}
function frame(ts){
  const t=ts/1000;
  drawParts();
  drawDots(t);
  requestAnimationFrame(frame);
}
function burst(color){
  curColor=hexToRgb(color);
  const rgb=curColor,x=innerWidth*.66,y=innerHeight*.5;
  for(let i=0;i<30;i++){
    const a=Math.random()*6.28,s=Math.random()*4+1.5;
    bursts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,rgb,r:Math.random()*2+.8});
  }
}
resize();dresize();initParts();requestAnimationFrame(frame);
addEventListener('resize',()=>{resize();dresize();initParts()});

/* 初始化 */
screens[0].classList.add('in');
onScroll();
