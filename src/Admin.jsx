import React, { useEffect, useState } from 'react';

const number = new Intl.NumberFormat('en-GB');
const emptyGuide = { title: '', slug: '', summary: '', body: '', status: 'draft' };

async function api(path, token, options = {}) {
  const headers = { Authorization: `Bearer ${token}` };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { ...options, headers, cache: 'no-store' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function Stat({ label, value, note, tone = '' }) {
  return <div className={'admin-stat ' + tone}><span>{label}</span><strong>{number.format(value || 0)}</strong><small>{note}</small></div>;
}

function Table({ title, description, headers, rows, empty = 'No data for this period.' }) {
  return <section className="admin-panel"><h3>{title}</h3>{description && <p>{description}</p>}<div className="admin-table-scroll"><table><thead><tr>{headers.map((head) => <th key={head}>{head}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={index}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>) : <tr><td colSpan={headers.length}>{empty}</td></tr>}</tbody></table></div></section>;
}

function Journey({ report }) {
  const sessions = report.sessions;
  if (!sessions) return null;
  const stages = [
    ['Visits', sessions.totals.visits], ['Opened a guide', sessions.funnel.guideStarts],
    ['Finished quiz or clicked PDF', sessions.funnel.engaged],
    ['Then clicked Gumroad', sessions.funnel.gumroadAfterEngagement]
  ];
  return <section className="admin-panel admin-journey"><div className="admin-panel-heading"><h3>Reader journey</h3><span>SESSION FUNNEL</span></div><p>See where interest drops before the Gumroad handoff. Stages are visits, not unique people.</p><div className="funnel-list">{stages.map(([label, value], index) => <div className="funnel-row" key={label}><div><span>{label}</span><strong>{number.format(value || 0)} <small>{sessions.totals.visits ? Math.round(value / sessions.totals.visits * 100) : 0}%</small></strong></div><div className="funnel-track"><span style={{ width: `${sessions.totals.visits ? Math.max(1, value / sessions.totals.visits * 100) : 0}%` }} /></div></div>)}</div></section>;
}

function HomeHandoff({ homepage }) {
  if (!homepage) return null;
  return <section className="admin-panel"><div className="admin-panel-heading"><h3>Homepage handoff</h3><span>STARTED AT HOME</span></div><p>Where a homepage visit led. A home-only visit may still be in progress.</p><div className="admin-mini-grid"><Stat label="Home entries" value={homepage.entries} /><Stat label="Reached a guide" value={homepage.toGuide} /><Stat label="Clicked Gumroad" value={homepage.toGumroad} /><Stat label="Only viewed home" value={homepage.homeOnly} tone="warn" /></div></section>;
}

function DailyChart({ rows, keyName = 'views' }) {
  const peak = Math.max(1, ...rows.map((row) => row[keyName] || 0));
  return <div className="daily-chart" role="img" aria-label={`Daily ${keyName} chart`}>{rows.map((row) => <div key={row.day} title={`${row.day}: ${row[keyName] || 0}`}><span style={{ height: `${Math.max(2, (row[keyName] || 0) / peak * 100)}%` }} /></div>)}</div>;
}

function downloadCsv(report) {
  const rows = [['section', 'day_or_page', 'source', 'campaign', 'metric', 'value']];
  const add = (section, dayOrPage, source, campaign, metrics) => Object.entries(metrics).forEach(([metric, value]) => rows.push([section, dayOrPage, source, campaign, metric, value ?? 0]));
  add('total', '', '', '', report.totals);
  if (report.sessions) {
    add('sessions', '', '', '', report.sessions.totals);
    add('funnel', '', '', '', report.sessions.funnel);
    add('homepage', '', '', '', report.sessions.homepage);
    report.sessions.entries.forEach((row) => add('entry', row.page, '', '', { visits: row.visits }));
    report.sessions.exits.forEach((row) => add('last_observed', row.page, '', '', { visits: row.visits }));
    report.sessions.devices.forEach((row) => add('device', row.device, '', '', { visits: row.visits, guideStarts: row.guideStarts, guideCompletions: row.guideCompletions, pdfClicks: row.pdfClicks, gumroadClicks: row.gumroadClicks }));
  }
  report.sources.forEach((row) => add('source', '', row.source, row.campaign, { views: row.views, gumroadClicks: row.gumroadClicks }));
  report.pages.forEach((row) => add('page', row.page, '', '', { views: row.views, gumroadClicks: row.gumroadClicks }));
  report.daily.forEach((row) => add('daily', row.day, '', '', { views: row.views, gumroadClicks: row.gumroadClicks }));
  const safe = (value) => { let v = String(value ?? ''); if (/^[\s\uFEFF]*[=+@-]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const blob = new Blob([rows.map((row) => row.map(safe).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = `sparky-insights-${report.from}-${report.through}.csv`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Admin({ go }) {
  const [token, setToken] = useState('');
  const [inputToken, setInputToken] = useState('');
  const [days, setDays] = useState('30');
  const [source, setSource] = useState('');
  const [campaign, setCampaign] = useState('');
  const [report, setReport] = useState(null);
  const [guides, setGuides] = useState([]);
  const [guide, setGuide] = useState(emptyGuide);
  const [pdf, setPdf] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState('insights');
  const load = async (adminToken, chosenDays = days, chosenSource = source, chosenCampaign = campaign) => {
    const params = new URLSearchParams({ days: chosenDays });
    if (chosenSource) params.set('source', chosenSource);
    if (chosenCampaign) params.set('campaign', chosenCampaign);
    const [insights, library] = await Promise.all([
      api('/api/insights?' + params, adminToken), api('/api/guides', adminToken)
    ]);
    setReport(insights); setGuides(library.guides || []);
  };
  const signIn = async (event) => {
    event.preventDefault(); setBusy(true); setMessage('Opening dashboard…');
    try { await load(inputToken); setToken(inputToken); setInputToken(''); setMessage(''); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  const refresh = async (nextDays = days, nextSource = source, nextCampaign = campaign) => {
    if (!token) return;
    setBusy(true); setMessage('Refreshing…');
    try { await load(token, nextDays, nextSource, nextCampaign); setMessage(''); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  const saveGuide = async (event) => {
    event.preventDefault(); setBusy(true); setMessage('Saving guide…');
    try {
      let result;
      if (pdf) {
        const form = new FormData();
        Object.entries(guide).forEach(([key, value]) => { if (value != null) form.set(key, value); });
        form.set('file', pdf); form.set('createOnly', String(!guide.updated_at));
        result = await api('/api/guide-file', token, { method: 'POST', body: form });
      } else {
        result = await api('/api/guides', token, { method: 'POST', body: JSON.stringify({ ...guide, createOnly: !guide.updated_at }) });
      }
      const updated = result.guide;
      setGuides((current) => [updated, ...current.filter((item) => item.slug !== updated.slug)]);
      setGuide(updated); setPdf(null); setMessage(updated.status === 'published' ? 'Guide published.' : 'Draft saved.');
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  const removePdf = async () => {
    if (!guide.file_name) return;
    setBusy(true);
    try { const query = new URLSearchParams({ slug: guide.slug, updated_at: guide.updated_at }); const result = await api('/api/guide-file?' + query, token, { method: 'DELETE' }); setGuide(result.guide); setGuides((current) => [result.guide, ...current.filter((item) => item.slug !== result.guide.slug)]); setMessage('PDF removed.'); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  const importText = async (file) => {
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name) || file.size > 120000) { setMessage('Choose a .txt or .md file under 120 KB.'); return; }
    const content = (await file.text()).trim();
    if (content.length > 30000) { setMessage('The imported guide text must be under 30,000 characters.'); return; }
    setGuide((current) => ({ ...current, body: content })); setMessage(`${file.name} imported.`);
  };

  if (!token) return <main className="admin-page"><div className="admin-login"><a href="/" onClick={(event) => { event.preventDefault(); go('/'); }} className="back-link">← Back to site</a><p className="eyebrow">PRIVATE WORKSPACE</p><h1>Your command centre.</h1><p>See what brings readers in, where they go next, and publish new guides.</p><form onSubmit={signIn}><label htmlFor="admin-token">Admin access token</label><input id="admin-token" type="password" value={inputToken} onChange={(event) => setInputToken(event.target.value)} required autoComplete="off" /><button className="button button-primary" disabled={busy}>Open dashboard</button></form><p role="status" className="admin-message">{message}</p></div></main>;

  const sessions = report?.sessions;
  const availableSources = Array.from(new Set(report?.sources.map((row) => row.source) || []));
  const availableCampaigns = Array.from(new Set((report?.sources || []).filter((row) => !source || row.source === source).map((row) => row.campaign)));
  return <div className="admin-page"><header className="admin-header"><div className="container"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); go('/'); }}><span className="brand-mark" aria-hidden="true">⚡</span><span>SPARKY'S <strong>FOUNDATION</strong></span></a><button type="button" className="admin-signout" onClick={() => { setToken(''); setReport(null); setGuides([]); }}>Sign out</button></div></header><main className="container admin-main"><div className="admin-heading"><div><p className="eyebrow">PRIVATE WORKSPACE</p><h1>Site dashboard.</h1><p>Read the signal. Keep the guides moving.</p></div><div className="admin-tabs"><button className={active === 'insights' ? 'active' : ''} onClick={() => setActive('insights')}>Insights</button><button className={active === 'guides' ? 'active' : ''} onClick={() => setActive('guides')}>Guide manager</button></div></div><p className="admin-message" role="status">{message}</p>
    {active === 'insights' && report && <section className="admin-content"><div className="admin-toolbar"><div><label>Date range<select value={days} onChange={(event) => { setDays(event.target.value); refresh(event.target.value); }}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></label><label>Source<select value={source} onChange={(event) => { setSource(event.target.value); setCampaign(''); refresh(days, event.target.value, ''); }}><option value="">All sources</option>{availableSources.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Campaign<select value={campaign} onChange={(event) => { setCampaign(event.target.value); refresh(days, source, event.target.value); }}><option value="">All campaigns</option>{availableCampaigns.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div><div><button disabled={busy} className="button button-ghost" onClick={() => refresh()}>Refresh</button><button className="button button-ghost" onClick={() => downloadCsv(report)}>Export CSV</button></div></div><p className="admin-period">{report.from} to {report.through} (UTC) · session data starts {sessions?.coverageFrom || 'with the first tracked visit'}</p><div className="admin-stat-grid"><Stat label="Visits" value={sessions?.totals.visits} note="Observed browser sessions" /><Stat label="Page views" value={report.totals.views} note="Includes repeat views" /><Stat label="Gumroad clicks" value={report.totals.gumroadClicks} note="Outbound clicks, not purchases" tone="orange" /><Stat label="PDF clicks" value={sessions?.totals.pdfClicks} note="Visits that clicked a PDF" tone="orange" /></div><div className="admin-two"><Journey report={report} /><section className="admin-panel"><div className="admin-panel-heading"><h3>Activity by day</h3><span>PAGE VIEWS</span></div><p>The shape of interest across the selected date range.</p><DailyChart rows={report.daily} /></section></div><HomeHandoff homepage={sessions?.homepage} /><div className="admin-two"><Table title="Sources and campaigns" description="Which tagged video or platform sent each visit." headers={['Source', 'Campaign', 'Views', 'Gumroad']} rows={report.sources.map((row) => [row.source, row.campaign, number.format(row.views), number.format(row.gumroadClicks)])} /><Table title="Page and chapter reach" description="Views include repeat visits to the same page." headers={['Page', 'Views', 'Gumroad']} rows={report.pages.map((row) => [row.page, number.format(row.views), number.format(row.gumroadClicks)])} /></div>{sessions && <div className="admin-two"><Table title="Entry pages" description="First page observed in a visit." headers={['Page', 'Visits']} rows={sessions.entries.map((row) => [row.page, number.format(row.visits)])} /><Table title="Last observed pages" description="Latest page seen; this may not be a final exit." headers={['Page', 'Visits']} rows={sessions.exits.map((row) => [row.page, number.format(row.visits)])} /><Table title="Devices" headers={['Device', 'Visits', 'Guide starts', 'PDF clicks']} rows={sessions.devices.map((row) => [row.device, number.format(row.visits), number.format(row.guideStarts), number.format(row.pdfClicks)])} /><Table title="Next page" description="Observed page-to-page steps." headers={['From', 'To', 'Visits']} rows={sessions.steps.map((row) => [row.fromPage, row.toPage, number.format(row.visits)])} /></div>}<p className="admin-caveat">Gumroad reports actual purchases and revenue. This dashboard records outbound clicks.</p></section>}
    {active === 'guides' && <section className="admin-content"><div className="admin-two guide-manager"><section className="admin-panel"><div className="admin-panel-heading"><h3>Your guides</h3><button className="button button-ghost" type="button" onClick={() => { setGuide(emptyGuide); setPdf(null); setMessage(''); }}>New guide</button></div><div className="admin-guide-list">{guides.length ? guides.map((item) => <button key={item.slug} className={guide.slug === item.slug ? 'selected' : ''} type="button" onClick={() => { setGuide(item); setPdf(null); }}><strong>{item.title}</strong><span>{item.status} · /guides/{item.slug}{item.file_name ? ' · PDF' : ''}</span></button>) : <p>No guides yet. Create a draft to begin.</p>}</div></section><section className="admin-panel"><h3>{guide.updated_at ? 'Edit guide' : 'New guide'}</h3><form className="admin-guide-form" onSubmit={saveGuide}><label>Title<input required maxLength={120} value={guide.title} onChange={(event) => setGuide({ ...guide, title: event.target.value, slug: guide.updated_at ? guide.slug : event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') })} /></label><label>URL slug<input required maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" readOnly={Boolean(guide.updated_at)} value={guide.slug} onChange={(event) => setGuide({ ...guide, slug: event.target.value })} /></label><label>Summary<textarea required maxLength={220} rows={2} value={guide.summary} onChange={(event) => setGuide({ ...guide, summary: event.target.value })} /></label><label>Import text or Markdown<input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={(event) => importText(event.target.files[0])} /></label><label>Guide text<textarea maxLength={30000} rows={9} value={guide.body} onChange={(event) => setGuide({ ...guide, body: event.target.value })} /></label><label>PDF attachment<input type="file" accept=".pdf,application/pdf" onChange={(event) => setPdf(event.target.files[0] || null)} /></label>{pdf && <p className="admin-file">Selected: {pdf.name} <button type="button" onClick={() => setPdf(null)}>Clear</button></p>}{guide.file_name && <p className="admin-file">Attached: {guide.file_name} <button type="button" disabled={!guide.body?.trim() || busy} onClick={removePdf}>Remove PDF</button></p>}<label>Visibility<select value={guide.status} onChange={(event) => setGuide({ ...guide, status: event.target.value })}><option value="draft">Draft</option><option value="published">Published</option></select></label><button className="button button-primary" type="submit" disabled={busy}>{guide.status === 'published' ? 'Publish guide' : 'Save draft'}</button></form></section></div></section>}
  </main></div>;
}
