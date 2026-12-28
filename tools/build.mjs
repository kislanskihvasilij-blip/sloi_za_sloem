import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url), src=new URL('site/',root), dist=new URL('dist/',root);
const raw=process.env.SITE_URL || (process.env.CONTEXT==='production'?process.env.URL:'') || '';
let base='';
if(raw){const parsed=new URL(raw);if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.search||parsed.hash)throw Error('Use an HTTPS site URL');base=parsed.href.endsWith('/')?parsed.href:parsed.href+'/';}
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
await fs.mkdir(dist,{recursive:true});
await fs.cp(src,dist,{recursive:true,force:true});
let html=await fs.readFile(new URL('index.html',dist),'utf8');
if(base){
  html=html.replace('</head>',`<link rel="canonical" href="${xml(base)}">\n<meta property="og:url" content="${xml(base)}">\n</head>`);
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