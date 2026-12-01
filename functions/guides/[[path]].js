const origin='https://sparkysguide.co.uk';
const safe=(value)=>String(value).replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function onRequestGet({request,env}) {
  const url=new URL(request.url);
  if (url.pathname==='/guides' || url.pathname==='/guides/') return env.ASSETS.fetch(new Request(new URL('/guides/index.html',url),request));
  const slug=url.pathname.replace(/^\/guides\//,'').replace(/\/$/,'');
  if (!slug || slug.length>80 || !slugPattern.test(slug)) return new Response('Guide not found.',{status:404});
  if (url.pathname!==`/guides/${slug}`) return Response.redirect(new URL(`/guides/${slug}`,url),301);
  if (!env.DB) return new Response('Guide library is temporarily unavailable.',{status:503});
  let guide;
  try {guide=await env.DB.prepare("SELECT slug,title,summary,body,file_name,file_size,published_at FROM guides WHERE slug=? AND status='published'").bind(slug).first();}
  catch(error) {console.error('Guide page failed',error);return new Response('Guide library is temporarily unavailable.',{status:503});}
  if (!guide) return new Response('Guide not found.',{status:404});
  const shellResponse=await env.ASSETS.fetch(new Request(new URL('/app-shell',url),request));
  if (!shellResponse.ok) return new Response('Guide page is temporarily unavailable.',{status:503});
  let shell=await shellResponse.text();
  const title=safe(`${guide.title} | Sparky's Foundation`);
  const description=safe(guide.summary);
  const canonical=`${origin}/guides/${slug}`;
  const body=guide.body.split(/\n\s*\n/).filter(Boolean).map((paragraph)=>`<p>${safe(paragraph).replace(/\n/g,'<br>')}</p>`).join('');
  const pdf=guide.file_name ? `<a class="button button-primary" href="/api/guide-download?slug=${slug}">Download PDF</a>` : '';
  const article=`<header class="site-header"><div class="container nav-row"><a class="brand" href="/">SPARKY'S FOUNDATION</a><nav><a href="/Volume-1/">Free guide</a><a href="/guides">All guides</a></nav></div></header><main class="published-guide container"><a class="back-link" href="/guides">← Guide library</a><p class="eyebrow">SPARKY'S FOUNDATION / GUIDE</p><h1>${safe(guide.title)}</h1><p class="published-intro">${description}</p>${pdf}<div class="published-body">${body}</div></main>`;
  const staticGuide=JSON.stringify({...guide,file_url:guide.file_name ? `/api/guide-download?slug=${slug}` : null}).replace(/</g,'\\u003c');
  shell=shell.replace(/<title>[^<]*<\/title>/,`<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/,`<meta name="description" content="${description}" />`)
    .replace('</head>',`<link rel="canonical" href="${canonical}" /><meta property="og:title" content="${title}" /><meta property="og:description" content="${description}" /><meta property="og:url" content="${canonical}" /><script>window.__STATIC_GUIDE__=${staticGuide}</script></head>`)
    .replace('<div id="root"></div>',`<div id="root">${article}</div>`);
  return new Response(shell,{headers:{'Content-Type':'text/html; charset=UTF-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
