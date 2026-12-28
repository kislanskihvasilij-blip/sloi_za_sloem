import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url), src=new URL('site/',root), dist=new URL('dist/',root);
const vercelProduction=process.env.VERCEL_ENV==='production';
const vercelDomain=process.env.VERCEL_PROJECT_PRODUCTION_URL||'sloizasloem.vercel.app';
const raw=process.env.SITE_URL || (process.env.CONTEXT==='production'?process.env.URL:'') || (vercelProduction?'https://'+vercelDomain:'') || '';
let base='';
if(raw){const parsed=new URL(raw);if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.search||parsed.hash)throw Error('Use an HTTPS site URL');base=parsed.href.endsWith('/')?parsed.href:parsed.href+'/';}
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
await fs.mkdir(dist,{recursive:true});
await fs.cp(src,dist,{recursive:true,force:true});
let html=await fs.readFile(new URL('index.html',dist),'utf8');
if(base){
  const graph={"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":base+"#brand","name":"Слой за слоем","url":base,"logo":new URL('assets/mark.svg',base).href,"telephone":"+79648943838","areaServed":{"@type":"City","name":"Краснодар"},"sameAs":["https://vk.ru/club244626015"]},{"@type":"Product","@id":base+"#ryad","name":"Ряд — органайзер для батареек 4 AA и 4 AAA","description":"Одноцветный проект органайзера 75,6 × 34,8 × 24 мм с восьмью ячейками. Изготовление по согласованию.","image":new URL('assets/filled.webp',base).href,"url":base+"#ryad","brand":{"@id":base+"#brand"}},{"@type":"Product","@id":base+"#orbita","name":"Орбита — подставка для Яндекс Станции Мини 3","description":"Проект одноцветной подставки под колонку диаметром 102 мм. Совместимость подтверждается перед заказом.","image":new URL('assets/orbita.webp',base).href,"url":base+"#orbita","brand":{"@id":base+"#brand"}}]};
  const json=JSON.stringify(graph).replace(/</g,'\\u003c');
  html=html.replace('</head>',`<link rel="canonical" href="${xml(base)}">\n<meta property="og:url" content="${xml(base)}">\n<script type="application/ld+json">${json}</script>\n</head>`);
  html=html.replace('content="assets/share.jpg"',`content="${xml(new URL('assets/share.jpg',base).href)}"`);
  await fs.writeFile(new URL('robots.txt',dist),`User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml',base).href}\n`);
  await fs.writeFile(new URL('sitemap.xml',dist),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${xml(base)}</loc></url></urlset>\n`);
}else{
  html=html.replace('content="index,follow"','content="noindex,nofollow"');
  await fs.writeFile(new URL('robots.txt',dist),'User-agent: *\nDisallow: /\n');
  await fs.rm(new URL('sitemap.xml',dist),{force:true});
}
await fs.writeFile(new URL('index.html',dist),html);
console.log(base?'Production metadata generated for '+base:'Preview generated (noindex).');