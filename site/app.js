'use strict';
const form=document.querySelector('#request-form');
const product=document.querySelector('#product');
const result=document.querySelector('#result');
const output=document.querySelector('#message');
const status=document.querySelector('#copy-status');
document.querySelectorAll('.product-select').forEach(link=>link.addEventListener('click',()=>{product.value=link.dataset.product;result.hidden=true;}));
form.addEventListener('input',()=>{if(!result.hidden){result.hidden=true;status.textContent='';}});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  const quantity=Number(document.querySelector('#quantity').value);
  if(!Number.isInteger(quantity)||quantity<1||quantity>1000)return;
  const color=document.querySelector('#color').value;
  const extra=document.querySelector('#extra').value.trim().slice(0,400);
  output.value=['Здравствуйте! Пишу по сайту «Слой за слоем».','Изделие: '+product.value,'Количество: '+quantity+' шт.','Цвет: '+color,extra?'Детали: '+extra:'','Подскажите, пожалуйста, стоимость, срок и способ получения.'].filter(Boolean).join('\n');
  result.hidden=false;status.textContent='';output.focus();
});
document.querySelector('#copy').addEventListener('click',async()=>{
  try{
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(output.value);status.textContent='Текст скопирован. Откройте MAX или ВК и вставьте его.'}
    else{output.focus();output.select();status.textContent='Текст выделен. Нажмите Ctrl+C или «Копировать». '}
  }catch{output.focus();output.select();status.textContent='Выделили текст. Скопируйте его вручную.'}
});
// Progressive motion: content remains readable without JS and when motion is reduced.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches && 'IntersectionObserver' in window){
  const reveals=[...document.querySelectorAll('.reveal')];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}}
  },{rootMargin:'0px 0px -3% 0px',threshold:.04});
  for(const el of reveals){if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in-view');else observer.observe(el)}
  document.documentElement.classList.add('js-motion');
  const beats=[...document.querySelectorAll('[data-beat]')],scenes=[...document.querySelectorAll('[data-scene]')];
  const counter=document.querySelector('#chapter-counter');
  let active=-1,queued=false;
  function updateChapter(){
    queued=false;
    const midpoint=innerHeight*.53;
    let closest=0,dist=Infinity;
    beats.forEach((beat,i)=>{const r=beat.getBoundingClientRect();const d=Math.abs((r.top+r.bottom)/2-midpoint);if(d<dist){dist=d;closest=i}});
    if(closest===active)return;
    active=closest;
    beats.forEach((el,i)=>el.classList.toggle('active',i===active));
    scenes.forEach((el,i)=>el.classList.toggle('active',i===active));
    counter.textContent=String(active+1).padStart(2,'0')+' / 03';
  }
  function queueChapter(){if(!queued){queued=true;requestAnimationFrame(updateChapter)}}
  addEventListener('scroll',queueChapter,{passive:true});
  addEventListener('resize',queueChapter,{passive:true});
  updateChapter();
  reduced.addEventListener('change',()=>{if(reduced.matches){document.documentElement.classList.remove('js-motion');observer.disconnect()}});
}
