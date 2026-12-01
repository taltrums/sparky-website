export const fields = 'slug,title,summary,body,status,created_at,updated_at,published_at,file_name,file_size';
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});

async function tokenMatches(request, expected) {
  const token = /^Bearer (\S+)$/i.exec(request.headers.get('Authorization') || '')?.[1];
  if (!token || token.length > 512) return false;
  const hashes = await Promise.all([token,expected].map((item) => crypto.subtle.digest('SHA-256',new TextEncoder().encode(item))));
  const [a,b] = hashes.map((value) => new Uint8Array(value));
  let mismatch = 0;
  for (let i=0;i<a.length;i++) mismatch |= a[i]^b[i];
  return mismatch===0;
}
export async function authError(request,env) {
  if (!env.DB || !env.ADMIN_TOKEN) return json({error:'Guide publishing is not configured.'},503);
  if (!await tokenMatches(request,env.ADMIN_TOKEN)) return json({error:'Invalid admin token.'},401);
  return null;
}
export function validate(payload) {
  if (!payload || typeof payload!=='object') return {error:'Send guide details.'};
  const guide={};
  for (const [key,max] of Object.entries({slug:80,title:120,summary:220})) {
    if (typeof payload[key]!=='string' || !payload[key].trim() || payload[key].trim().length>max) return {error:`Enter a valid ${key} (${max} characters maximum).`};
    guide[key]=payload[key].trim();
  }
  if (!slugPattern.test(guide.slug)) return {error:'Slug must use lowercase letters, numbers, and single hyphens.'};
  if (payload.body!=null && (typeof payload.body!=='string' || payload.body.length>30000)) return {error:'Guide text must be under 30,000 characters.'};
  guide.body=(payload.body || '').trim();
  if (!['draft','published'].includes(payload.status)) return {error:'Choose draft or published visibility.'};
  guide.status=payload.status;
  return {guide,createOnly:payload.createOnly===true || payload.createOnly==='true',revision:payload.updated_at || null};
}
export function publicGuide(guide) {
  return {...guide,file_url:guide.file_name ? `/api/guide-download?slug=${encodeURIComponent(guide.slug)}` : null};
}
export async function current(db,slug) { return db.prepare(`SELECT ${fields},file_key FROM guides WHERE slug=?`).bind(slug).first(); }
export function resolve(input,previous,hasFile) {
  if (input.createOnly && previous) return {error:'That URL slug already exists.',status:409};
  if (input.revision && input.revision!==previous?.updated_at) return {error:'This guide changed. Refresh before saving.',status:409};
  if (!input.guide.body && !hasFile) return {error:'Add guide text or attach a PDF.',status:400};
  return {guide:input.guide};
}
export async function save(db,guide,previous,file=previous) {
  const now=new Date(Math.max(Date.now(),(Date.parse(previous?.updated_at)||0)+1)).toISOString();
  const publishedAt=guide.status==='published' ? previous?.published_at || now : null;
  return db.prepare(`INSERT INTO guides(slug,title,summary,body,status,created_at,updated_at,published_at,file_key,file_name,file_size)
    VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET
    title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,
    updated_at=excluded.updated_at,published_at=excluded.published_at,
    file_key=excluded.file_key,file_name=excluded.file_name,file_size=excluded.file_size
    WHERE guides.updated_at=? RETURNING ${fields}`)
    .bind(guide.slug,guide.title,guide.summary,guide.body,guide.status,now,now,publishedAt,
      file?.file_key || null,file?.file_name || null,file?.file_size || null,previous?.updated_at || null).first();
}

export async function onRequest({request,env}) {
  if (!['GET','POST'].includes(request.method)) return json({error:'Method not allowed.'},405);
  const auth=await authError(request,env); if (auth) return auth;
  try {
    if (request.method==='GET') {
      const {results}=await env.DB.prepare(`SELECT ${fields} FROM guides ORDER BY updated_at DESC`).all();
      return json({guides:results.map(publicGuide)});
    }
    let payload; try {payload=await request.json();} catch {return json({error:'Send JSON guide details.'},400);}
    const input=validate(payload); if (input.error) return json({error:input.error},400);
    const previous=await current(env.DB,input.guide.slug);
    const resolved=resolve(input,previous,Boolean(previous?.file_key));
    if (resolved.error) return json({error:resolved.error},resolved.status);
    const saved=await save(env.DB,resolved.guide,previous);
    if (!saved) return json({error:'This guide changed. Refresh before saving.'},409);
    return json({guide:publicGuide(saved)});
  } catch(error) {console.error('Guide request failed',error);return json({error:'Guide storage is unavailable.'},503);}
}
