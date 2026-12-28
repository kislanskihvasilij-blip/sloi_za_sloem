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