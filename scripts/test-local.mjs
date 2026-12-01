import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { chapters } from '../src/data/chapters.js';
import { onRequest as insights } from '../functions/api/insights.js';
import { onRequest as guides } from '../functions/api/guides.js';
import { onRequest as guideFile } from '../functions/api/guide-file.js';
import { onRequestGet as guidesPublic } from '../functions/api/guides-public.js';
import { onRequest as guideDownload } from '../functions/api/guide-download.js';
import { onRequestGet as dynamicGuide } from '../functions/guides/[[path]].js';

assert.equal(chapters.length,12);
assert.equal(chapters.reduce((count,chapter)=>count+1+chapter.lesson.learningQuiz.length,0),48);
for (const chapter of chapters) for (const quiz of [chapter.lesson.comprehensionQuiz,...chapter.lesson.learningQuiz]) assert.ok(quiz.options.includes(quiz.correctAnswer));

const sqlite=new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys=ON');
sqlite.exec(readFileSync(new URL('../migrations/0001_site.sql',import.meta.url),'utf8'));
const DB={
  prepare(sql){const bound=(values)=>({
    async first(){return sqlite.prepare(sql).get(...values)||null;},
    async all(){return {results:sqlite.prepare(sql).all(...values)};},
    execute(){return {results:sqlite.prepare(sql).all(...values)}}
  });return {...bound([]),bind(...values){return bound(values)}};},
  async batch(statements){sqlite.exec('BEGIN');try {const results=statements.map((item)=>item.execute());sqlite.exec('COMMIT');return results;}catch(error){sqlite.exec('ROLLBACK');throw error;}}
};
const objects=new Map();
const GUIDE_FILES={
  async put(key,file){objects.set(key,file);return {};},
  async get(key){const file=objects.get(key);return file?{body:file.stream(),size:file.size}:null;},
  async head(key){const file=objects.get(key);return file?{size:file.size}:null;},
  async delete(key){objects.delete(key);}
};
const env={DB,GUIDE_FILES,ADMIN_TOKEN:'test-token',ASSETS:{async fetch(){return new Response('<html><head><title>Old</title><meta name="description" content="old" /></head><body><div id="root"></div></body></html>');}}};
const origin='https://sparkysguide.co.uk';
const auth={Authorization:'Bearer test-token'};
function call(handler,path,method='GET',body,headers={}){return handler({request:new Request(origin+path,{method,body,headers}),env});}
async function event(name,page,sequence,previousPage=null,id='d654a7d0-fda6-42ac-b351-80a6ebcda922'){
  return call(insights,'/api/insights','POST',JSON.stringify({event:name,page,source:'tiktok',campaign:'meter-tails',session:{id,sequence,previousPage,device:'mobile'}}),{Origin:origin,'Content-Type':'application/json'});
}
assert.equal((await event('view','/',1)).status,204);
assert.equal((await event('view','/Volume-1/',2,'/')).status,204);
assert.equal((await event('view','/Volume-1/chapter-2',3,'/Volume-1/')).status,204);
assert.equal((await event('guide_complete','/Volume-1/chapter-2',4)).status,204);
assert.equal((await event('gumroad_click','/Volume-1/chapter-2',5)).status,204);
assert.equal((await event('view','/',1,null,'3b21f482-1650-49bf-92d1-97e6eb21fe48')).status,204);
assert.equal((await call(insights,'/api/insights')).status,401);
const reportResponse=await call(insights,'/api/insights?days=7&source=tiktok','GET',undefined,auth);
assert.equal(reportResponse.status,200);
const report=await reportResponse.json();
assert.equal(report.totals.views,4);
assert.equal(report.sessions.totals.visits,2);
assert.equal(report.sessions.funnel.gumroadAfterEngagement,1);
assert.deepEqual(report.sessions.homepage,{entries:2,homeOnly:1,toGuide:1,toGumroad:1});
assert.deepEqual(report.sessions.steps[0],{fromPage:'/',toPage:'/Volume-1/',visits:1});

function form(status,revision){const data=new FormData();for(const [key,value] of Object.entries({slug:'circuit-basics',title:'Circuit Basics',summary:'A short guide to circuits.',body:'',status,createOnly:String(!revision)}))data.set(key,value);if(revision)data.set('updated_at',revision);data.set('file',new File(['%PDF-1.7\nlocal test'],'circuits.pdf',{type:'application/pdf'}));return data;}
let response=await call(guideFile,'/api/guide-file','POST',form('draft'),auth);
assert.equal(response.status,200);
let guide=(await response.json()).guide;
assert.equal(guide.file_name,'circuits.pdf');
assert.equal((await call(guidesPublic,'/api/guides-public?slug=circuit-basics')).status,404);
assert.equal((await call(guideDownload,'/api/guide-download?slug=circuit-basics')).status,404);
response=await call(guides,'/api/guides','POST',JSON.stringify({slug:'circuit-basics',title:'Circuit Basics',summary:'A short guide to circuits.',body:'',status:'published',updated_at:guide.updated_at}),{...auth,'Content-Type':'application/json'});
assert.equal(response.status,200);
guide=(await response.json()).guide;
assert.equal((await call(guidesPublic,'/api/guides-public?slug=circuit-basics')).status,200);
response=await call(dynamicGuide,'/guides/circuit-basics');
assert.equal(response.status,200);
const publishedHtml=await response.text();
assert.match(publishedHtml,/<h1>Circuit Basics<\/h1>/);
assert.match(publishedHtml,/rel="canonical" href="https:\/\/sparkysguide.co.uk\/guides\/circuit-basics"/);
response=await call(guideDownload,'/api/guide-download?slug=circuit-basics');
assert.equal(response.status,200);
assert.match(await response.text(),/^%PDF-1\.7/);
assert.equal((await call(guideFile,'/api/guide-file?slug=circuit-basics&updated_at='+encodeURIComponent(guide.updated_at),'DELETE',undefined,auth)).status,409);
response=await call(guides,'/api/guides','POST',JSON.stringify({slug:'circuit-basics',title:'Circuit Basics',summary:'A short guide to circuits.',body:'A circuit needs a complete path.',status:'published',updated_at:guide.updated_at}),{...auth,'Content-Type':'application/json'});
assert.equal(response.status,200);
guide=(await response.json()).guide;
assert.equal((await call(guideFile,'/api/guide-file?slug=circuit-basics&updated_at='+encodeURIComponent(guide.updated_at),'DELETE',undefined,auth)).status,200);
assert.equal(objects.size,0);
console.log('12 chapters, 48 questions, insights, and guide upload checks passed.');
