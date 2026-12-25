'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Player: o YouTube só carrega depois do toque, então a página abre leve */
const screen=$('.screen'),now=$('[data-now]'),latest=$('[data-latest]');
const UPLOADS='UUaThC5oHN4mG59Ya8WGQLmQ';
function play(src,title,id){
  const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+src;f.title=title;
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  screen.replaceChildren(f);now.textContent=title;
  $$('.queue [data-video]').forEach(b=>b.dataset.video===id?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  latest.setAttribute('aria-pressed',String(!id));
}
const video=(id,title)=>play(id+'?autoplay=1&rel=0',title,id);
$('[data-play]').addEventListener('click',()=>{const b=$('.queue [aria-current]');video(b.dataset.video,b.dataset.title)});
$$('.queue [data-video]').forEach(b=>b.addEventListener('click',()=>video(b.dataset.video,b.dataset.title)));
latest.addEventListener('click',()=>play('videoseries?list='+UPLOADS+'&autoplay=1&rel=0','Últimos vídeos do canal',''));

/* Vídeos: arrasta, filtra e abre no player de cima */
const reel=$('.reel');let down=null,moved=0,pause=0,pos=0;
reel.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return void(pause=1e15);down={x:e.clientX,s:reel.scrollLeft};moved=0});
addEventListener('pointermove',e=>{if(!down)return;moved=Math.max(moved,Math.abs(e.clientX-down.x));if(moved>6)reel.classList.add('drag');reel.scrollLeft=down.s+down.x-e.clientX});
addEventListener('pointerup',()=>{if(!down)return;down=null;pause=performance.now()+2500;setTimeout(()=>{reel.classList.remove('drag');moved=0},0)});
reel.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();if(moved>6)return;video(a.dataset.video,a.dataset.title);$('#assistir').scrollIntoView({block:'center',behavior:still?'auto':'smooth'})},true);
$$('[data-f]').forEach(b=>b.addEventListener('click',()=>{$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.reel li').forEach(l=>{l.hidden=!!b.dataset.f&&l.dataset.t!==b.dataset.f});reel.scrollLeft=0;pause=performance.now()+4000}));
/* capa que não carregar vira cor do canal, nunca imagem quebrada */
$$('.th img,.facade img').forEach(i=>{const bad=()=>{i.style.visibility='hidden'};if(i.complete&&!i.naturalWidth)bad();i.addEventListener('error',bad)});

/* Preenchimento entra por onde o mouse chegou */
$$('.btn,nav a').forEach(b=>['pointerenter','pointerleave'].forEach(n=>b.addEventListener(n,e=>{const r=b.getBoundingClientRect();b.style.setProperty('--px',e.clientX-r.left+'px');b.style.setProperty('--py',e.clientY-r.top+'px')})));
const h1=$('h1');addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=h1.getBoundingClientRect();if(r.bottom<0)return;h1.style.setProperty('--mx',e.clientX-r.left+'px');h1.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
if(still)return;

/* Palavra que troca */
const words=['formação','drible','contra-ataque','pack opening'],em=$('[data-swap]');let w=0;
setInterval(()=>{if(document.hidden)return;em.classList.add('out');setTimeout(()=>{em.textContent=words[w=(w+1)%words.length];em.classList.add('in');em.classList.remove('out');em.offsetWidth;em.classList.remove('in')},260)},2400);

/* Blocos surgem ao rolar; a jogada começa quando o quadro aparece */
const seen=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.spin,.bar,.reel,.ct,.nets a').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('rise');seen.observe(el)}});
new IntersectionObserver(l=>l.forEach(e=>e.target.classList.toggle('go',e.isIntersecting))).observe($('.pitch'));

/* Fundo: traços que apontam para o mouse, atrás de tudo */
const cv=$('.field'),c=cv.getContext('2d');let W=0,H=0,x=null,y=0,mx=0,my=0,at=-1e9,view=false,last=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY;at=performance.now()}},{passive:true});
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
new IntersectionObserver(l=>{view=l[0].isIntersecting}).observe(reel);let hover=false;reel.addEventListener('pointerenter',()=>hover=true);reel.addEventListener('pointerleave',()=>hover=false);
(function frame(t){requestAnimationFrame(frame);if(document.hidden)return;
  const dt=Math.min(50,t-last);last=t;
  if(view&&!down&&!hover&&t>pause){if(Math.abs(pos-reel.scrollLeft)>3)pos=reel.scrollLeft;pos+=dt*.035;if(pos>=reel.scrollWidth-reel.clientWidth-1)pos=0;reel.scrollLeft=pos}
  let tx=W*(.5+.4*Math.sin(t/2900)),ty=H*(.5+.34*Math.cos(t/2100));if(t-at<2500){tx=mx;ty=my}
  if(x===null){x=tx;y=ty}x+=(tx-x)*.07;y+=(ty-y)*.07;
  const gap=W<700?34:46,reach=W<700?220:420;c.clearRect(0,0,W,H);c.lineCap='round';c.lineWidth=2;
  for(let py=gap/2-scrollY%gap;py<H+gap;py+=gap)for(let px=gap/2;px<W;px+=gap){const dx=x-px,dy=y-py,d=Math.hypot(dx,dy)||1,n=Math.max(0,1-d/reach)**2,l=2+n*17;c.strokeStyle=n>.02?`rgba(255,${31+n*60|0},${58+n*40|0},${.3+n*.6})`:'rgba(255,120,130,.16)';c.beginPath();c.moveTo(px,py);c.lineTo(px+dx/d*l,py+dy/d*l);c.stroke()}
})(0);
})();
