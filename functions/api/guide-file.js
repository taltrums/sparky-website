import {authError,current,fields,json,publicGuide,resolve,save,slugPattern,validate} from './guides.js';

const MAX=15*1024*1024;
async function upload(request,env) {
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data')) return json({error:'Choose a PDF file.'},400);
  if (Number(request.headers.get('Content-Length'))>MAX+524288) return json({error:'PDF must be 15 MiB or smaller.'},413);
  let form; try {form=await request.formData();} catch {return json({error:'Could not read the upload.'},400);}
  const file=form.get('file');
  if (!(file instanceof File) || !file.size || file.size>MAX || !/\.pdf$/i.test(file.name)) return json({error:'Choose a PDF file of 15 MiB or smaller.'},400);
  const signature=new TextDecoder().decode(await file.slice(0,8).arrayBuffer());
  if (!/^%PDF-[12]\.\d$/.test(signature)) return json({error:'The file is not a valid PDF.'},400);
  const name=file.name.split(/[\\/]/).pop().replace(/[\x00-\x1f\x7f]/g,'').slice(0,180);
  const input=validate(Object.fromEntries(form));
  if (input.error) return json({error:input.error},400);
  const previous=await current(env.DB,input.guide.slug);
  const resolved=resolve(input,previous,true);
  if (resolved.error) return json({error:resolved.error},resolved.status);
  const key=`guides/${input.guide.slug}/${crypto.randomUUID()}.pdf`;
  const stored=await env.GUIDE_FILES.put(key,file,{httpMetadata:{contentType:'application/pdf'}});
  if (!stored) return json({error:'Could not store the PDF.'},503);
  let saved;
  try {saved=await save(env.DB,resolved.guide,previous,{file_key:key,file_name:name,file_size:file.size});}
  catch(error) {await env.GUIDE_FILES.delete(key);throw error;}
  if (!saved) {await env.GUIDE_FILES.delete(key);return json({error:'This guide changed. Refresh before saving.'},409);}
  if (previous?.file_key) await env.GUIDE_FILES.delete(previous.file_key);
  return json({guide:publicGuide(saved)});
}
async function remove(request,env) {
  const params=new URL(request.url).searchParams;
  const slug=params.get('slug');
  if (!slug || !slugPattern.test(slug) || slug.length>80) return json({error:'Invalid guide slug.'},400);
  const previous=await current(env.DB,slug);
  if (!previous) return json({error:'Guide not found.'},404);
  if (params.get('updated_at')!==previous.updated_at) return json({error:'This guide changed. Refresh before saving.'},409);
  if (!previous.file_key) return json({guide:publicGuide(previous)});
  if (!previous.body.trim()) return json({error:'Save guide text before removing the only PDF.'},409);
  const now=new Date(Math.max(Date.now(),Date.parse(previous.updated_at)+1)).toISOString();
  const saved=await env.DB.prepare(`UPDATE guides SET file_key=NULL,file_name=NULL,file_size=NULL,updated_at=? WHERE slug=? AND updated_at=? RETURNING ${fields}`).bind(now,slug,previous.updated_at).first();
  if (!saved) return json({error:'This guide changed. Refresh before saving.'},409);
  await env.GUIDE_FILES.delete(previous.file_key);
  return json({guide:publicGuide(saved)});
}
export async function onRequest({request,env}) {
  if (!['POST','DELETE'].includes(request.method)) return json({error:'Method not allowed.'},405);
  const auth=await authError(request,env); if (auth) return auth;
  if (!env.GUIDE_FILES) return json({error:'PDF storage is not configured.'},503);
  try {return request.method==='POST' ? await upload(request,env) : await remove(request,env);}
  catch(error) {console.error('Guide file failed',error);return json({error:'Could not save the PDF.'},503);}
}
