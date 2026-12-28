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

// Manga opening: normal document scrolling, no wheel interception or external assets.
{
  const track=document.querySelector('#manga-track');
  const stage=track?.querySelector('.manga-stage');
  const frame=track?.querySelector('.manga-frame');
  const panels=[...document.querySelectorAll('[data-manga-panel]')];
  const controls=[...document.querySelectorAll('[data-manga-go]')];
  const counter=document.querySelector('#manga-counter');
  if(track && stage && frame && counter && panels.length===3){
    track.classList.add('manga-interactive');
    const chapter=track.querySelector('.manga-chapter .mono'); const noteIndex=track.querySelector('.manga-note .mono');
    let current=0,queued=false,lastAuto=-1;
    const show=(index)=>{
      if(index<0||index>=panels.length)return;
      current=index;
      panels.forEach((p,i)=>{p.classList.toggle('manga-panel-active',i===index);p.setAttribute('aria-hidden',String(i!==index))});
      controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      frame.dataset.frame=String(index);
      const n=String(index+1).padStart(2,'0');
      counter.textContent='КАДР '+n+' / 03';
      if(chapter)chapter.textContent='ГЛАВА '+n;
      if(noteIndex)noteIndex.textContent=n+' / 03';
    };
    show(0);
    controls.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
    function updateManga(){
      queued=false;
      if(reduced.matches||!matchMedia('(min-width:1000px) and (min-height:780px)').matches)return;
      const travel=track.offsetHeight-stage.offsetHeight;
      if(travel<=0)return;
      const p=Math.min(1,Math.max(0,(91-track.getBoundingClientRect().top)/travel));
      const next=p<.28?0:p<.65?1:2;
      if(next!==lastAuto){lastAuto=next;if(next!==current)show(next)}
    }
    function queueManga(){if(!queued){queued=true;requestAnimationFrame(updateManga)}}
    addEventListener('scroll',queueManga,{passive:true});
    addEventListener('resize',queueManga,{passive:true});
    updateManga();
  }
  // Each line is a physical stack of clipped text bands. They land bottom first.
  if(!reduced.matches && CSS.supports('clip-path','inset(0)')){
    const lines=[...document.querySelectorAll('.print-line')];
    const slices=14;
    lines.forEach((line,lineIndex)=>{
      const original=line.querySelector('.print-original');
      if(!original)return;
      const frag=document.createDocumentFragment();
      for(let i=0;i<slices;i++){
        const s=document.createElement('span');
        s.className='print-layer';s.setAttribute('aria-hidden','true');
        s.textContent=original.textContent;
        s.style.setProperty('--slice-top',(100*i/slices).toFixed(3)+'%');
        s.style.setProperty('--slice-bottom',(100*(slices-i-1)/slices).toFixed(3)+'%');
        s.style.setProperty('--slice-delay',(.04+lineIndex*.30+(slices-i-1)*.067).toFixed(3)+'s');
        frag.appendChild(s);
      }
      line.appendChild(frag);line.classList.add('printing');
      const finish=()=>{line.classList.remove('printing');line.querySelectorAll('.print-layer').forEach(el=>el.remove())};
      line.querySelector('.print-layer')?.addEventListener('animationend',finish,{once:true});
      setTimeout(finish,2300);
      reduced.addEventListener('change',()=>{if(reduced.matches)finish()});
    });
  }
}
