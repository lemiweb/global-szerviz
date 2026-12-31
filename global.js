const menu=document.querySelector('#menu'), toggle=document.querySelector('#toggle');
function showMenu(open){
 menu.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Menü bezárása':'Menü megnyitása');
 toggle.querySelector('path').setAttribute('d',open?'M4 4L20 20M20 4L4 20':'M2 5h20M2 12h20M2 19h20');
}
toggle.addEventListener('click',()=>showMenu(!menu.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){showMenu(false);toggle.focus()}});
const photo=document.querySelector('.photo'), motion=document.querySelector('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const slides=[...photo.querySelectorAll('img')],pickers=[...photo.querySelectorAll('[aria-pressed]')];
let index=0,stopped=reduced.matches,timer,startX;
function schedule(){
 clearTimeout(timer);
 const paused=stopped||document.hidden;
 photo.classList.toggle('paused',paused);
 if(!paused)timer=setTimeout(()=>showSlide(index+1),5000);
 motion.querySelector('path').setAttribute('d',stopped?'M6 3L21 12L6 21Z':'M6 4h4v16H6zM14 4h4v16h-4z');
 motion.title=stopped?'Diavetítés indítása':'Diavetítés szüneteltetése';
 motion.setAttribute('aria-label',motion.title);
}
function showSlide(n){
 const previous=index;
 index=(n+slides.length)%slides.length;
 if(index!==previous)slides.forEach((img,i)=>{
  img.classList.toggle('previous',i===previous);
  img.classList.toggle('current',i===index);
  img.setAttribute('aria-hidden',String(i!==index));
  pickers[i].setAttribute('aria-pressed',String(i===index));
 });
 schedule();
}
motion.onclick=()=>{stopped=!stopped;schedule()};
pickers.forEach((button,i)=>button.onclick=()=>showSlide(i));
photo.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();showSlide(index+(e.key==='ArrowRight'?1:-1));pickers[index].focus({preventScroll:true});
};
photo.onpointerdown=e=>{
 if(e.target.closest('button')||!e.isPrimary)return;
 startX=e.clientX;photo.setPointerCapture(e.pointerId);
};
photo.onpointercancel=()=>{startX=undefined};
photo.onpointerup=e=>{
 if(startX===undefined||!e.isPrimary)return;
 const dx=e.clientX-startX;startX=undefined;
 if(Math.abs(dx)>45)showSlide(index+(dx<0?1:-1));
};
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{stopped=reduced.matches;schedule()});
photo.querySelector('.slideControls').hidden=false;
schedule();

function openLinkedService(){
 const section=document.getElementById(location.hash.slice(1));
 if(section?.matches('.services details')) section.open=true;
}
window.addEventListener('hashchange',openLinkedService);
openLinkedService();
