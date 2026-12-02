import React, { useEffect, useState } from 'react';
import { chapters } from './data/chapters.js';
import { getAttribution, gumroadLink, track } from './lib/track.js';
import { Admin } from './Admin.jsx';

const PRODUCTS = {
  volume2: 'https://sparkguide6.gumroad.com/l/tygmcp',
  volume3: 'https://sparkguide6.gumroad.com/l/blpfdj',
  bundle: 'https://sparkguide6.gumroad.com/l/mrpmk'
};
const TOTAL_QUESTIONS = chapters.reduce((count, chapter) => count + 1 + chapter.lesson.learningQuiz.length, 0);
const answerKey = (chapter, index) => `${chapter.id}:${index}`;
const routeFor = (id) => id === 1 ? '/Volume-1/' : `/Volume-1/chapter-${id}/`;
const canonicalPage = (pathname) => {
  if (/^\/Volume-1\/chapter-\d+\/?$/i.test(pathname)) return pathname.replace(/\/$/, '');
  if (/^\/Volume-1\/results\/?$/i.test(pathname)) return '/Volume-1/results';
  if (/^\/Volume-1\/?$/i.test(pathname) || /^\/free\//.test(pathname)) return '/Volume-1/';
  if (/^\/guides\/[a-z0-9-]+\/?$/.test(pathname)) return pathname.replace(/\/$/, '');
  if (/^\/guides\/?$/.test(pathname)) return '/guides';
  return '/';
};

function useRoute(initialPath = '/') {
  const [path, setPath] = useState(() => typeof window === 'undefined' ? initialPath : window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const go = (next) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== next) window.history.pushState({}, '', next);
    setPath(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  return [path, go];
}

function InternalLink({ href, go, children, className = '', ...props }) {
  return <a href={href} className={className} onClick={(event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(href);
  }} {...props}>{children}</a>;
}

function ProductLink({ href, spot, children, className = '' }) {
  const tag = (event) => { event.currentTarget.href = gumroadLink(href, spot); };
  return <a href={href} className={className} target="_blank" rel="noopener noreferrer"
    onPointerDown={tag} onFocus={tag} onContextMenu={tag}
    onClick={(event) => { tag(event); track('gumroad_click', canonicalPage(window.location.pathname)); }}
    onAuxClick={(event) => { if (event.button === 1) { tag(event); track('gumroad_click', canonicalPage(window.location.pathname)); } }}
  >{children}</a>;
}

function Brand({ go }) {
  return <InternalLink go={go} href="/" className="brand" aria-label="Sparky's Foundation home">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M18 2 7 18h8l-2 12 12-18h-8z" /></svg></span>
    <span>SPARKY'S <strong>FOUNDATION</strong></span>
  </InternalLink>;
}

function SiteHeader({ go, compact = false }) {
  return <header className={'site-header' + (compact ? ' compact' : '')}>
    <div className="container nav-row">
      <Brand go={go} />
      <nav aria-label="Main navigation">
        <InternalLink go={go} href="/Volume-1/">Free guide</InternalLink>
        <InternalLink go={go} href="/guides">All guides</InternalLink>
      </nav>
    </div>
  </header>;
}

function SiteFooter({ go }) {
  return <footer className="site-footer"><div className="container footer-grid">
    <div><Brand go={go} /><p>Plain-English guides for the next generation of electricians.</p></div>
    <div><p className="footer-label">Explore</p><InternalLink go={go} href="/Volume-1/">Start Volume 1</InternalLink><InternalLink go={go} href="/guides">Guide library</InternalLink></div>
    <p className="footer-note">Guides for learning, not a substitute for proper training or qualifications. We measure page views, guide use, and Gumroad clicks by referral source and anonymous browser session.</p>
  </div></footer>;
}

function Home({ go }) {
  return <>
    <SiteHeader go={go} />
    <main>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span className="live-dot" /> THE TRADE, EXPLAINED</p>
            <h1>Relearning electrics from the start? <em>So am I.</em></h1>
            <p className="hero-description">From power station to your front door, get the big picture before the complicated bits. Clear lessons. Real diagrams. Zero jargon walls.</p>
            <div className="hero-actions">
              <InternalLink go={go} href="/Volume-1/" className="button button-primary">Read Volume 1 <span aria-hidden="true">↗</span></InternalLink>
              <InternalLink go={go} href="/guides" className="button button-ghost">Explore guides</InternalLink>
            </div>
            <div className="hero-facts"><span><strong>12</strong> chapters</span><span><strong>48</strong> quick checks</span><span><strong>100%</strong> free to start</span></div>
          </div>
          <div className="hero-art" aria-label="Volume 1 guide cover">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-card"><img src="/images/volume-1.jpg" alt="Sparky's Foundation Volume 1 cover" width="1013" height="1350" fetchPriority="high" /></div>
            <div className="hero-stamp"><span>START HERE</span></div>
            <svg className="hero-wire" viewBox="0 0 380 280" fill="none" aria-hidden="true"><path d="M0 220h82l42-42h86l55-55h114" /><path d="M0 255h115l42-42h75l63-63h85" /><circle cx="210" cy="178" r="5" /><circle cx="295" cy="150" r="5" /></svg>
          </div>
        </div>
      </section>

      <section className="practice-section" id="practice" aria-labelledby="practice-heading"><div className="container practice-inner">
        <div className="practice-copy"><p className="eyebrow">KEEP PRACTISING</p><h2 id="practice-heading">Keep learning with me.</h2><p>Electrical practice tips and new guide updates, straight to your inbox.</p></div>
        <div className="practice-signup">
          {/* Replace this preview placeholder with the supplied Kit form embed. */}
          <form className="practice-form" aria-label="Email sign-up" aria-describedby="practice-status" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="practice-email">Your email address</label>
            <div className="practice-fields"><input id="practice-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" disabled /><button type="submit" className="button button-primary" disabled>Coming soon</button></div>
          </form>
          <p className="practice-status" id="practice-status">Email sign-up opens soon.</p>
        </div>
      </div></section>

      <section className="signal-section section-pad" id="how-it-works"><div className="container">
        <div className="section-heading"><p className="eyebrow">THE BIG PICTURE</p><h2>Follow the current.</h2><p>Volume 1 traces electricity across the whole journey. Every lesson builds on the last, so the terms finally connect.</p></div>
        <div className="signal-line"><div><span className="signal-node">01</span><strong>Generate</strong><p>Where electricity starts.</p></div><div><span className="signal-node">02</span><strong>Move</strong><p>Why the grid uses high voltage.</p></div><div><span className="signal-node">03</span><strong>Transform</strong><p>How it steps down near you.</p></div><div><span className="signal-node">04</span><strong>Arrive</strong><p>The final stretch to home.</p></div></div>
      </div></section>

      <section className="library-section section-pad" id="volumes"><div className="container">
        <div className="section-heading heading-split"><div><p className="eyebrow">THE GUIDE SERIES</p><h2>Pick your next step.</h2></div><p>Start with the free foundation. Carry on when you're ready.</p></div>
        <div className="volume-grid">
          <article className="volume-card featured"><div className="volume-image"><img src="/images/volume-1.jpg" alt="Volume 1 cover" loading="lazy" /></div><div className="volume-content"><div className="volume-meta"><span>THE FOUNDATION</span><strong>FREE</strong></div><h3>Volume 1</h3><p>Power station to your home. Twelve visual chapters and a check after every concept.</p><InternalLink go={go} href="/Volume-1/" className="text-link">Read the free guide <span aria-hidden="true">↗</span></InternalLink></div></article>
          <article className="volume-card"><div className="volume-image"><img src="/images/volume-2.jpg" alt="Volume 2 cover" loading="lazy" /></div><div className="volume-content"><div className="volume-meta"><span>THE NEXT STEP</span><strong>£10</strong></div><h3>Volume 2</h3><p>Inside the house: meter, fuse board, RCDs, and earthing.</p><ProductLink href={PRODUCTS.volume2} spot="home-volume-2" className="text-link">Get Volume 2 <span aria-hidden="true">↗</span></ProductLink></div></article>
          <article className="volume-card"><div className="volume-image"><img src="/images/volume-3.jpg" alt="Volume 3 cover" loading="lazy" /></div><div className="volume-content"><div className="volume-meta"><span>THE NEXT STEP</span><strong>£10</strong></div><h3>Volume 3</h3><p>What the fuse board powers: lights, sockets, cookers, showers, heat pumps, and car chargers.</p><ProductLink href={PRODUCTS.volume3} spot="home-volume-3" className="text-link">Get Volume 3 <span aria-hidden="true">↗</span></ProductLink></div></article>
        </div>
        <div className="bundle-banner"><div><p className="eyebrow">THE BUNDLE <span className="bundle-saving">Save £5</span></p><h3>Keep the momentum going.</h3><p>Volumes 2 and 3 together for £15.</p></div><ProductLink href={PRODUCTS.bundle} spot="home-bundle" className="button button-primary">Get both for £15 <span aria-hidden="true">↗</span></ProductLink></div>
      </div></section>
      <section className="closing-section section-pad"><div className="container closing-inner"><p className="eyebrow">START WITH A SINGLE QUESTION</p><h2>What is electricity, <em>really?</em></h2><p>Find out in the first chapter. Then follow the whole journey.</p><InternalLink go={go} href="/Volume-1/" className="button button-primary">Open the free guide <span aria-hidden="true">↗</span></InternalLink></div></section>
    </main>
    <SiteFooter go={go} />
  </>;
}

function RichText({ text }) {
  return <>{text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> :
      part.startsWith('*') && part.endsWith('*') ? <em key={index}>{part.slice(1, -1)}</em> : part
  )}</>;
}

function loadAnswers() {
  try {
    const stored = JSON.parse(localStorage.getItem('sf_volume1_answers') || '{}');
    if (!stored || typeof stored !== 'object') return {};
    const valid = {};
    for (const chapter of chapters) {
      [chapter.lesson.comprehensionQuiz, ...chapter.lesson.learningQuiz].forEach((quiz, index) => {
        const key = answerKey(chapter, index);
        if (quiz.options.includes(stored[key])) valid[key] = stored[key];
      });
    }
    return valid;
  } catch { return {}; }
}

function Guide({ path, go }) {
  const match = /chapter-(\d+)/.exec(path);
  const chapterNumber = match ? Math.min(12, Math.max(1, Number(match[1]))) : 1;
  const chapter = chapters[chapterNumber - 1];
  const [answers, setAnswers] = useState({});
  const [questionIndex, setQuestionIndex] = useState(0);
  useEffect(() => { setAnswers(loadAnswers()); }, []);
  useEffect(() => { setQuestionIndex(0); }, [chapterNumber]);
  const allQuestions = [chapter.lesson.comprehensionQuiz, ...chapter.lesson.learningQuiz];
  const question = allQuestions[questionIndex];
  const key = answerKey(chapter, questionIndex);
  const selected = answers[key];
  const answeredCount = Object.keys(answers).filter((item) => /^\d+:[0-3]$/.test(item)).length;
  const correctCount = chapters.reduce((count, item) => count + [item.lesson.comprehensionQuiz, ...item.lesson.learningQuiz]
    .filter((quiz, index) => answers[answerKey(item, index)] === quiz.correctAnswer).length, 0);
  const chapterAnswered = allQuestions.filter((_, index) => answers[answerKey(chapter, index)]).length;
  const choose = (option) => {
    if (selected) return;
    const next = { ...answers, [key]: option };
    setAnswers(next);
    try { localStorage.setItem('sf_volume1_answers', JSON.stringify(next)); } catch { /* reading still works */ }
    if (Object.keys(next).length === TOTAL_QUESTIONS) track('guide_complete', canonicalPage(path));
  };
  const nextQuestion = () => {
    if (questionIndex < allQuestions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else go(chapterNumber === 12 ? '/Volume-1/results' : routeFor(chapterNumber + 1));
  };
  return <><SiteHeader go={go} compact /><main className="reader-page">
    <div className="reader-progress" role="progressbar" aria-valuenow={answeredCount} aria-valuemin="0" aria-valuemax={TOTAL_QUESTIONS} aria-label="Volume 1 questions answered"><span style={{ width: `${answeredCount / TOTAL_QUESTIONS * 100}%` }} /></div>
    <div className="container reader-layout">
      <aside className="chapter-sidebar" aria-label="Volume 1 chapters"><p className="eyebrow">VOLUME 1 / THE JOURNEY</p><h2>Chapters</h2><div className="chapter-menu">{chapters.map((item) => <InternalLink go={go} key={item.id} href={routeFor(item.id)} className={'chapter-menu-item' + (item.id === chapterNumber ? ' active' : '')} aria-current={item.id === chapterNumber ? 'page' : undefined}><span>{String(item.id).padStart(2, '0')}</span><strong>{item.title}</strong></InternalLink>)}</div><div className="sidebar-score"><span>YOUR PROGRESS</span><strong>{answeredCount} / {TOTAL_QUESTIONS}</strong><small>{correctCount} correct so far</small></div></aside>
      <div className="reader-main">
        <div className="reader-topline"><InternalLink go={go} href="/" className="back-link">← All guides</InternalLink><span>CHAPTER {String(chapterNumber).padStart(2, '0')} OF 12</span></div>
        <div className="mobile-chapter-select"><label htmlFor="chapter-select">Jump to chapter</label><select id="chapter-select" value={chapterNumber} onChange={(e) => go(routeFor(Number(e.target.value)))}>{chapters.map((item) => <option key={item.id} value={item.id}>{String(item.id).padStart(2, '0')} — {item.title}</option>)}</select></div>
        <div className="reader-title"><span className="chapter-kicker">{chapter.icon} THE FOUNDATION / {String(chapterNumber).padStart(2, '0')}</span><h1>{chapter.title}</h1><p>{chapter.lesson.intro}</p></div>
        <figure className="lesson-figure"><img src={chapter.image} alt={`Diagram for chapter ${chapterNumber}: ${chapter.title}`} /><figcaption>CHAPTER {String(chapterNumber).padStart(2, '0')} / VISUAL GUIDE</figcaption></figure>
        <section className="lesson-copy" aria-label="Lesson">{chapter.lesson.content.map((paragraph, index) => <p key={index}><RichText text={paragraph} /></p>)}</section>
        <section className="quiz-panel" id="quiz" aria-labelledby="quiz-heading">
          <div className="quiz-topline"><span className="eyebrow">CHECK YOUR UNDERSTANDING</span><span>{questionIndex + 1} / {allQuestions.length}</span></div>
          <h2 id="quiz-heading">{question.question}</h2>
          <div className="quiz-options">{question.options.map((option) => <button type="button" key={option} disabled={Boolean(selected)} className={'quiz-option' + (selected === option ? ' selected' : '') + (selected && option === question.correctAnswer ? ' correct' : '') + (selected === option && option !== question.correctAnswer ? ' incorrect' : '')} onClick={() => choose(option)}><span>{option}</span>{selected && option === question.correctAnswer && <span aria-label="Correct">✓</span>}{selected === option && option !== question.correctAnswer && <span aria-label="Incorrect">×</span>}</button>)}</div>
          {selected && <div className="quiz-feedback" role="status"><strong>{selected === question.correctAnswer ? 'Exactly right.' : 'Here’s the idea.'}</strong><p>{question.explanation}</p><button type="button" className="button button-primary" onClick={nextQuestion}>{questionIndex === allQuestions.length - 1 ? chapterNumber === 12 ? 'See your results' : 'Next chapter' : 'Next question'} <span aria-hidden="true">↗</span></button></div>}
          <div className="quiz-dots" aria-label={`${chapterAnswered} of ${allQuestions.length} chapter questions answered`}>{allQuestions.map((_, index) => <button type="button" key={index} className={index === questionIndex ? 'current' : answers[answerKey(chapter, index)] ? 'done' : ''} onClick={() => setQuestionIndex(index)} aria-label={`Question ${index + 1}`} aria-current={index === questionIndex ? 'step' : undefined} />)}</div>
        </section>
        <div className="reader-bottom-nav">{chapterNumber > 1 ? <InternalLink go={go} href={routeFor(chapterNumber - 1)} className="button button-ghost">Previous chapter</InternalLink> : <span />}{chapterNumber < 12 ? <InternalLink go={go} href={routeFor(chapterNumber + 1)} className="button button-ghost">Next chapter</InternalLink> : <InternalLink go={go} href="/Volume-1/results" className="button button-ghost">View results</InternalLink>}</div>
      </div>
    </div>
  </main><SiteFooter go={go} /></>;
}

function Results({ go }) {
  const [answers, setAnswers] = useState({});
  useEffect(() => setAnswers(loadAnswers()), []);
  const answered = Object.keys(answers).length;
  const correct = chapters.reduce((count, chapter) => count + [chapter.lesson.comprehensionQuiz, ...chapter.lesson.learningQuiz]
    .filter((quiz, index) => answers[answerKey(chapter, index)] === quiz.correctAnswer).length, 0);
  return <><SiteHeader go={go} compact /><main className="results-page"><div className="container results-inner"><p className="eyebrow">VOLUME 1 / YOUR RESULTS</p><h1>{answered === TOTAL_QUESTIONS ? 'You completed the journey.' : 'Your journey so far.'}</h1><p className="results-lead">The story of electricity is starting to connect. Keep the momentum going.</p><div className="results-score"><strong>{correct}<span> / {answered}</span></strong><p>questions correct · {TOTAL_QUESTIONS - answered} still to answer</p></div><div className="results-actions"><InternalLink go={go} href="/Volume-1/" className="button button-ghost">Review Volume 1</InternalLink><ProductLink href={PRODUCTS.volume2} spot="results-volume-2" className="button button-primary">Continue to Volume 2 <span aria-hidden="true">↗</span></ProductLink></div><div className="results-chapters">{chapters.map((chapter) => { const done = [chapter.lesson.comprehensionQuiz, ...chapter.lesson.learningQuiz].filter((_, index) => answers[answerKey(chapter, index)]).length; return <InternalLink go={go} key={chapter.id} href={routeFor(chapter.id)}><span>{String(chapter.id).padStart(2, '0')}</span><strong>{chapter.title}</strong><small>{done} / 4 answered</small></InternalLink>; })}</div><div className="bundle-banner"><div><p className="eyebrow">MORE TO EXPLORE <span className="bundle-saving">Save £5</span></p><h3>Get Volumes 2 + 3 together.</h3><p>Keep the full series close for £15.</p></div><ProductLink href={PRODUCTS.bundle} spot="results-bundle" className="button button-primary">Get the bundle <span aria-hidden="true">↗</span></ProductLink></div></div></main><SiteFooter go={go} /></>;
}

function Library({ go }) {
  const [guides, setGuides] = useState([]);
  useEffect(() => { fetch('/api/guides-public').then((response) => response.ok ? response.json() : { guides: [] }).then((data) => setGuides(data.guides || [])).catch(() => {}); }, []);
  return <><SiteHeader go={go} compact /><main className="library-page container"><p className="eyebrow">THE LIBRARY</p><h1>Guides that connect the dots.</h1><p className="library-intro">Start free, then follow your curiosity.</p><div className="library-list"><article className="library-item"><img src="/images/volume-1.jpg" alt="Volume 1 cover" /><div><span className="eyebrow">FREE / 12 CHAPTERS</span><h2>Volume 1: Power Station to Your Home</h2><p>Follow electricity across the grid, with diagrams and 48 questions to check what sticks.</p><InternalLink go={go} href="/Volume-1/" className="button button-primary">Read Volume 1</InternalLink></div></article>{guides.map((guide) => <article className="library-item" key={guide.slug}><div className="library-icon" aria-hidden="true">⚡</div><div><span className="eyebrow">FREE GUIDE</span><h2>{guide.title}</h2><p>{guide.summary}</p><InternalLink go={go} href={'/guides/' + guide.slug} className="button button-ghost">Open guide</InternalLink></div></article>)}</div></main><SiteFooter go={go} /></>;
}

function PublishedGuide({ slug, go }) {
  const [guide, setGuide] = useState(() => typeof window !== 'undefined' ? window.__STATIC_GUIDE__ || null : null);
  useEffect(() => { fetch('/api/guides-public?slug=' + encodeURIComponent(slug)).then((response) => response.ok ? response.json() : null).then((data) => setGuide(data?.guide || null)).catch(() => {}); }, [slug]);
  useEffect(() => {
    if (!guide) return;
    document.title = `${guide.title} | Sparky's Foundation`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', guide.summary);
  }, [guide]);
  return <><SiteHeader go={go} compact /><main className="published-guide container"><InternalLink go={go} href="/guides" className="back-link">← Guide library</InternalLink>{guide ? <><p className="eyebrow">SPARKY'S FOUNDATION / GUIDE</p><h1>{guide.title}</h1><p className="published-intro">{guide.summary}</p>{guide.file_url && <a href={guide.file_url} className="button button-primary" onClick={() => track('pdf_click', '/guides/' + slug)}>Download PDF</a>}{guide.body && <div className="published-body">{guide.body.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}</> : <p>Loading guide…</p>}</main><SiteFooter go={go} /></>;
}

export function App({ initialPath = '/' }) {
  const [path, go] = useRoute(initialPath);
  useEffect(() => {
    if (!path.startsWith('/admin')) {
      getAttribution();
      track('view', canonicalPage(path));
    }
  }, [path]);
  useEffect(() => {
    const match = /chapter-(\d+)/.exec(path);
    const chapter = match ? chapters[Number(match[1]) - 1] : (path.startsWith('/Volume-1/') || path.startsWith('/free/')) ? chapters[0] : null;
    const result = /^\/Volume-1\/results\/?$/.test(path);
    const admin = path.startsWith('/admin');
    document.title = admin ? 'Insights dashboard | Sparky’s Foundation' : result ? 'Volume 1 results | Sparky’s Foundation' :
      chapter ? `${chapter.title} | Free Volume 1 | Sparky’s Foundation` :
      path.startsWith('/guides') ? 'Electrical guide library | Sparky’s Foundation' :
      'Sparky’s Foundation | Electrical guides that make sense';
    const description = result ? 'Review your Volume 1 answers and continue learning.' :
      chapter ? chapter.lesson.intro : path.startsWith('/guides') ?
      'Explore plain-English electrical guides for new apprentices.' :
      'Plain-English electrical guides for new apprentices and curious beginners.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (admin || result) canonical?.remove();
    else {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
      canonical.href = `https://sparkysguide.co.uk${path.startsWith('/free/') ? '/Volume-1/' : path}`;
    }
    let robots = document.querySelector('meta[name="robots"]');
    if (admin || result) {
      if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.append(robots); }
      robots.content = 'noindex,nofollow';
    } else robots?.remove();
  }, [path]);
  useEffect(() => { document.documentElement.classList.add('js-ready'); }, []);
  if (path.startsWith('/admin')) return <Admin go={go} />;
  if (/^\/guides\/[a-z0-9-]+\/?$/.test(path)) return <PublishedGuide slug={path.split('/')[2]} go={go} />;
  if (/^\/guides\/?$/.test(path)) return <Library go={go} />;
  if (/^\/Volume-1\/results\/?$/i.test(path)) return <Results go={go} />;
  if (/^\/Volume-1(?:\/|$)/i.test(path) || /^\/free\//.test(path)) return <Guide path={path} go={go} />;
  return <Home go={go} />;
}
