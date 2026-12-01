import {fields,json,publicGuide,slugPattern} from './guides.js';

export async function onRequestGet({request,env}) {
  if (!env.DB) return json({error:'Guide library is unavailable.'},503);
  const slug=new URL(request.url).searchParams.get('slug');
  try {
    if (slug) {
      if (slug.length>80 || !slugPattern.test(slug)) return json({error:'Guide not found.'},404);
      const guide=await env.DB.prepare(`SELECT ${fields} FROM guides WHERE slug=? AND status='published'`).bind(slug).first();
      return guide ? json({guide:publicGuide(guide)}) : json({error:'Guide not found.'},404);
    }
    const {results}=await env.DB.prepare(`SELECT ${fields} FROM guides WHERE status='published' ORDER BY published_at DESC,slug`).all();
    return json({guides:results.map(publicGuide)});
  } catch(error) {console.error('Public guide request failed',error);return json({error:'Guide library is unavailable.'},503);}
}
