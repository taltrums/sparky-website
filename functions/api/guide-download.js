import {json,slugPattern} from './guides.js';

export async function onRequest({request,env}) {
  if (!['GET','HEAD'].includes(request.method)) return json({error:'Method not allowed.'},405);
  const slug=new URL(request.url).searchParams.get('slug');
  if (!slug || slug.length>80 || !slugPattern.test(slug)) return json({error:'Guide not found.'},404);
  if (!env.DB || !env.GUIDE_FILES) return json({error:'Download is unavailable.'},503);
  try {
    const guide=await env.DB.prepare("SELECT file_key,file_name FROM guides WHERE slug=? AND status='published' AND file_key IS NOT NULL").bind(slug).first();
    if (!guide) return json({error:'Guide not found.'},404);
    const object=request.method==='HEAD' ? await env.GUIDE_FILES.head(guide.file_key) : await env.GUIDE_FILES.get(guide.file_key);
    if (!object) return json({error:'Guide not found.'},404);
    const encoded=encodeURIComponent(guide.file_name).replace(/['()*]/g,(char)=>`%${char.charCodeAt(0).toString(16)}`);
    return new Response(request.method==='HEAD' ? null : object.body,{headers:{
      'Content-Type':'application/pdf','Content-Length':String(object.size),
      'Content-Disposition':`attachment; filename="${slug}.pdf"; filename*=UTF-8''${encoded}`,
      'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'
    }});
  } catch(error) {console.error('Download request failed',error);return json({error:'Download is unavailable.'},503);}
}
