const DAY = 86400000;
const EVENTS = ['view', 'gumroad_click', 'guide_complete', 'pdf_click'];
const DEVICES = ['desktop', 'mobile', 'tablet', 'unknown'];
const counts = `COUNT(*) AS visits, COALESCE(SUM(guide_started),0) AS guideStarts,
  COALESCE(SUM(guide_completed),0) AS guideCompletions, COALESCE(SUM(pdf_clicked),0) AS pdfClicks,
  COUNT(gumroad_sequence) AS gumroadClicks`;
const legacyCounts = `COALESCE(SUM(CASE WHEN event='view' THEN count ELSE 0 END),0) AS views,
  COALESCE(SUM(CASE WHEN event='gumroad_click' THEN count ELSE 0 END),0) AS gumroadClicks`;
const empty = { visits: 0, guideStarts: 0, guideCompletions: 0, pdfClicks: 0, gumroadClicks: 0 };
const date = (time) => new Date(time).toISOString().slice(0, 10);
const isLabel = (value) => typeof value === 'string' && /^[a-z0-9_-]{1,60}$/.test(value);
const isPage = (value) => typeof value === 'string' && (value === '/' || value === '/Volume-1/' || value === '/Volume-1/results' || /^\/Volume-1\/chapter-(?:[2-9]|1[0-2])$/.test(value) || value === '/guides' || /^\/guides\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value));
const isGuide = (page) => page === '/Volume-1/' || page.startsWith('/Volume-1/chapter-') || /^\/guides\/[a-z0-9-]+$/.test(page);
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

async function tokenMatches(request, expected) {
  const token = /^Bearer (\S+)$/i.exec(request.headers.get('Authorization') || '')?.[1];
  if (!token || token.length > 512) return false;
  const hashes = await Promise.all([token, expected].map((item) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(item))));
  const [a, b] = hashes.map((hash) => new Uint8Array(hash));
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

async function record(request, env) {
  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'Origin not allowed.' }, 403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Send JSON.' }, 415);
  if (Number(request.headers.get('Content-Length')) > 1024) return json({ error: 'Event is too large.' }, 413);
  let data;
  try { data = await request.json(); } catch { return json({ error: 'Invalid event.' }, 400); }
  if (!EVENTS.includes(data?.event) || !isPage(data.page) || !isLabel(data.source) || !isLabel(data.campaign)) return json({ error: 'Invalid event.' }, 400);
  const { event, page, source, campaign, session } = data;
  if ((event === 'guide_complete' && !page.startsWith('/Volume-1/')) ||
      (event === 'pdf_click' && !/^\/guides\/[a-z0-9-]+$/.test(page))) return json({ error: 'Invalid event page.' }, 400);
  if (session && (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(session.id) ||
      !Number.isSafeInteger(session.sequence) || session.sequence < 1 || session.sequence > 1000000 ||
      !DEVICES.includes(session.device) || (session.previousPage != null && (!isPage(session.previousPage) || event !== 'view' || session.previousPage === page)))) return json({ error: 'Invalid session.' }, 400);
  if (!session && (event === 'guide_complete' || event === 'pdf_click')) return json({ error: 'Session required.' }, 400);
  const today = date(Date.now());
  const statements = [];
  if (event === 'view' || event === 'gumroad_click') statements.push(env.DB.prepare(`INSERT INTO insights_daily(day,event,page,source,campaign,count) VALUES (?,?,?,?,?,1) ON CONFLICT(day,event,page,source,campaign) DO UPDATE SET count=count+1`).bind(today,event,page,source,campaign));
  if (session) {
    statements.push(env.DB.prepare('DELETE FROM insight_sessions WHERE day < ?').bind(date(Date.now() - 89 * DAY)));
    const started = Number(isGuide(page));
    const completed = Number(event === 'guide_complete');
    const pdf = Number(event === 'pdf_click');
    const engagedSequence = completed || pdf ? session.sequence : null;
    const gumroadSequence = event === 'gumroad_click' ? session.sequence : null;
    statements.push(env.DB.prepare(`INSERT INTO insight_sessions(id,day,source,campaign,device,entry_page,entry_sequence,exit_page,exit_sequence,guide_started,guide_completed,pdf_clicked,engaged_sequence,gumroad_sequence)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
      entry_page=CASE WHEN excluded.entry_sequence < entry_sequence THEN excluded.entry_page ELSE entry_page END,
      entry_sequence=MIN(entry_sequence,excluded.entry_sequence),
      exit_page=CASE WHEN excluded.exit_sequence > exit_sequence THEN excluded.exit_page ELSE exit_page END,
      exit_sequence=MAX(exit_sequence,excluded.exit_sequence),
      guide_started=MAX(guide_started,excluded.guide_started),
      guide_completed=MAX(guide_completed,excluded.guide_completed),
      pdf_clicked=MAX(pdf_clicked,excluded.pdf_clicked),
      engaged_sequence=COALESCE(MIN(engaged_sequence,excluded.engaged_sequence),engaged_sequence,excluded.engaged_sequence),
      gumroad_sequence=COALESCE(MAX(gumroad_sequence,excluded.gumroad_sequence),gumroad_sequence,excluded.gumroad_sequence)`)
      .bind(session.id,today,source,campaign,session.device,page,session.sequence,page,session.sequence,started,completed,pdf,engagedSequence,gumroadSequence));
    statements.push(env.DB.prepare('INSERT OR IGNORE INTO insight_session_pages(session_id,page) VALUES(?,?)').bind(session.id,page));
    if (session.previousPage) statements.push(env.DB.prepare('INSERT OR IGNORE INTO insight_session_steps(session_id,from_page,to_page) VALUES(?,?,?)').bind(session.id,session.previousPage,page));
  }
  await env.DB.batch(statements);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

async function report(request, env) {
  if (!env.ADMIN_TOKEN) return json({ error: 'Admin access is not configured.' }, 503);
  if (!await tokenMatches(request, env.ADMIN_TOKEN)) return json({ error: 'Invalid admin token.' }, 401);
  const params = new URL(request.url).searchParams;
  const days = Number(params.get('days') || '30');
  const source = params.get('source'); const campaign = params.get('campaign');
  if (![7,30,90].includes(days) || (source !== null && !isLabel(source)) || (campaign !== null && !isLabel(campaign))) return json({ error: 'Invalid filters.' }, 400);
  const through = date(Date.now()); const from = date(Date.now() - (days - 1) * DAY);
  const legacyWhere = ['day BETWEEN ? AND ?']; const args = [from,through];
  const sessionWhere = ['s.day BETWEEN ? AND ?']; const sessionArgs = [from,through];
  if (source !== null) { legacyWhere.push('source=?'); sessionWhere.push('s.source=?'); args.push(source); sessionArgs.push(source); }
  if (campaign !== null) { legacyWhere.push('campaign=?'); sessionWhere.push('s.campaign=?'); args.push(campaign); sessionArgs.push(campaign); }
  const lw = 'WHERE ' + legacyWhere.join(' AND '), sw = 'WHERE ' + sessionWhere.join(' AND ');
  const queries = [
    env.DB.prepare(`SELECT ${legacyCounts} FROM insights_daily ${lw}`).bind(...args),
    env.DB.prepare(`SELECT source,campaign,${legacyCounts} FROM insights_daily WHERE day BETWEEN ? AND ? GROUP BY source,campaign ORDER BY views DESC LIMIT 200`).bind(from,through),
    env.DB.prepare(`SELECT page,${legacyCounts} FROM insights_daily ${lw} GROUP BY page ORDER BY views DESC LIMIT 200`).bind(...args),
    env.DB.prepare(`SELECT day,${legacyCounts} FROM insights_daily ${lw} GROUP BY day`).bind(...args),
    env.DB.prepare('SELECT MIN(day) AS coverageFrom FROM insight_sessions'),
    env.DB.prepare(`SELECT ${counts},
      COALESCE(SUM(CASE WHEN engaged_sequence IS NOT NULL THEN 1 ELSE 0 END),0) AS engaged,
      COALESCE(SUM(CASE WHEN engaged_sequence IS NOT NULL AND gumroad_sequence > engaged_sequence THEN 1 ELSE 0 END),0) AS gumroadAfterEngagement,
      COALESCE(SUM(CASE WHEN entry_page='/' THEN 1 ELSE 0 END),0) AS homeEntries,
      COALESCE(SUM(CASE WHEN entry_page='/' AND gumroad_sequence IS NULL AND NOT EXISTS(SELECT 1 FROM insight_session_pages p WHERE p.session_id=s.id AND p.page<>'/') THEN 1 ELSE 0 END),0) AS homeOnly,
      COALESCE(SUM(CASE WHEN entry_page='/' AND guide_started=1 THEN 1 ELSE 0 END),0) AS homeToGuide,
      COALESCE(SUM(CASE WHEN entry_page='/' AND gumroad_sequence IS NOT NULL THEN 1 ELSE 0 END),0) AS homeToGumroad
      FROM insight_sessions s ${sw}`).bind(...sessionArgs),
    env.DB.prepare(`SELECT s.day,${counts} FROM insight_sessions s ${sw} GROUP BY s.day`).bind(...sessionArgs),
    env.DB.prepare(`SELECT s.entry_page AS page,COUNT(*) AS visits FROM insight_sessions s ${sw} GROUP BY s.entry_page ORDER BY visits DESC LIMIT 100`).bind(...sessionArgs),
    env.DB.prepare(`SELECT s.exit_page AS page,COUNT(*) AS visits FROM insight_sessions s ${sw} GROUP BY s.exit_page ORDER BY visits DESC LIMIT 100`).bind(...sessionArgs),
    env.DB.prepare(`SELECT s.device,${counts} FROM insight_sessions s ${sw} GROUP BY s.device ORDER BY visits DESC`).bind(...sessionArgs),
    env.DB.prepare(`SELECT t.from_page AS fromPage,t.to_page AS toPage,COUNT(*) AS visits FROM insight_session_steps t JOIN insight_sessions s ON s.id=t.session_id ${sw} GROUP BY t.from_page,t.to_page ORDER BY visits DESC LIMIT 200`).bind(...sessionArgs)
  ];
  const [total, sources, pages, daily, coverage, sessionTotal, sessionDaily, entries, exits, devices, steps] = await env.DB.batch(queries);
  const map = new Map(daily.results.map((row) => [row.day,row]));
  const sessionMap = new Map(sessionDaily.results.map((row) => [row.day,row]));
  const row = sessionTotal.results[0] || {};
  const range = Array.from({ length: days }, (_, i) => date(Date.parse(from) + i * DAY));
  return json({ days,from,through,filters:{source,campaign},totals:total.results[0] || {views:0,gumroadClicks:0},sources:sources.results,pages:pages.results,
    daily:range.map((day) => map.get(day) || { day,views:0,gumroadClicks:0 }),
    sessions:{ coverageFrom:coverage.results[0]?.coverageFrom || null,
      totals:Object.fromEntries(Object.keys(empty).map((key) => [key,row[key] || 0])),
      funnel:{guideStarts:row.guideStarts || 0,engaged:row.engaged || 0,gumroadAfterEngagement:row.gumroadAfterEngagement || 0},
      homepage:{entries:row.homeEntries || 0,homeOnly:row.homeOnly || 0,toGuide:row.homeToGuide || 0,toGumroad:row.homeToGumroad || 0},
      daily:range.map((day) => sessionMap.get(day) || {day,...empty}),entries:entries.results,exits:exits.results,devices:devices.results,steps:steps.results }
  });
}

export async function onRequest({request,env}) {
  if (!env.DB) return json({ error: 'Insights storage is not configured.' }, 503);
  try {
    if (request.method === 'GET') return await report(request,env);
    if (request.method === 'POST') return await record(request,env);
    return json({ error: 'Method not allowed.' }, 405);
  } catch (error) { console.error('Insights request failed',error); return json({ error: 'Insights storage is unavailable.' }, 503); }
}
