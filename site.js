'use strict';
const find = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stars = find('#stars');
function drawSky() {
  const scale = Math.min(devicePixelRatio, 2);
  const w = stars.clientWidth, h = stars.clientHeight;
  const top = find('.frame').getBoundingClientRect().top - stars.getBoundingClientRect().top;
  find('.glow').style.top = (top + w * .025) + 'px';
  stars.width = w * scale; stars.height = h * scale;
  const g = stars.getContext('2d');
  g.scale(scale, scale);
  let seed = 43;
  const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  for (let i=0; i<w*h/2200; i++) {
    const x = random()*w, y = random()*h, r = .3 + random()**4;
    g.globalAlpha = (.2 + random()*.6) * (Math.abs(x/w-.5)<.29 ? .42 : 1);
    g.fillStyle = '#e0d9ff';
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  }
  g.globalAlpha = .9;
  for (const [px,py,r] of [[.11,.16,9],[.226,.23,5],[.17,.302,13],[.322,.114,4],[.88,.124,7],[.81,.20,13],[.93,.305,6],[.737,.292,6],[.054,.48,6],[.94,.52,8]]) {
    const x = w*px, y = h*py;
    g.save(); g.translate(x,y);
    const size = w<760 ? r*.5 : r;
    g.shadowColor='#cab6fa'; g.shadowBlur=10;
    g.fillStyle='#efeaff'; g.beginPath(); g.moveTo(0,-size);
    for(let i=0;i<4;i++){ g.quadraticCurveTo(0,0,size,0); g.rotate(Math.PI/2) }
    g.fill(); g.restore();
  }
}
new ResizeObserver(drawSky).observe(stars);
const shots = [['8','Сирень'],['7','Янтарь'],['9','Нефрит'],['10','Серебро'],['2','Сакура'],['luna','Луна'],['1','Затмение'],['3','Лепестки'],['4','Сумерки'],['6','Первый снег']];
const screenImage = find('#screen'), choices = find('.choices');
let index = 0;
function appear(element) {
  if(!reduced.matches)element.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'});
}
function selectShot(i) {
  index = (i+shots.length)%shots.length;
  const [id,name] = shots[index];
  screenImage.src = 'img/'+id+'.jpg';
  screenImage.alt = 'Новая вкладка Lume с обоями «'+name+'»';
  find('#wallname').textContent = name;
  Array.from(choices.children).forEach((el,n)=>el.setAttribute('aria-pressed',String(n===index)));
  appear(screenImage);
}
shots.forEach(([id,name],i)=>{
  const button = document.createElement('button');
  button.title=name;
  button.setAttribute('aria-label',name);
  button.setAttribute('aria-pressed',String(i===0));
  button.style.backgroundImage='url(img/'+id+'.jpg)';
  if(['7','9'].includes(id))button.style.backgroundPosition='right 32%';
  button.onclick=()=>selectShot(i);
  choices.append(button);
});
find('.prev').onclick=()=>selectShot(index-1);
find('.next').onclick=()=>selectShot(index+1);
find('#gallery').onkeydown=event=>{
  if(event.key==='ArrowRight')selectShot(index+1);
  if(event.key==='ArrowLeft')selectShot(index-1);
};
const features = document.querySelectorAll('.modes button');
const image = find('.featureImage img');
features.forEach(button=>{
  button.onclick=()=>{
    features.forEach(other=>other.setAttribute('aria-pressed',String(button===other)));
    image.src='img/'+button.dataset.image+'.jpg';
    image.alt=button.querySelector('span').textContent+' в Lume';
    appear(image);
  };
});
const zoom=find('dialog'), full=zoom.querySelector('img');
for(const button of document.querySelectorAll('.featureImage,.frame')){
  button.onclick=()=>{
    const source=button.querySelector('img');
    full.src=source.src;
    full.alt=source.alt;
    zoom.showModal();
  };
}
zoom.onclick=()=>zoom.close();
zoom.onclose=()=>full.removeAttribute('src');
