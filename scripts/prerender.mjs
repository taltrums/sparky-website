import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { App } from '../.ssr/App.js';
import { chapters } from '../src/data/chapters.js';

const origin = 'https://sparkysguide.co.uk';
const html = readFileSync('dist/index.html', 'utf8');
writeFileSync('dist/app-shell.html', html);
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const routes = [
  { path: '/', title: 'Sparky’s Foundation | Electrical guides that make sense', description: 'Plain-English electrical guides for new apprentices. Start with the free 12-chapter Volume 1 guide and follow electricity from power station to your home.' },
  ...chapters.map((chapter) => ({
    path: chapter.id === 1 ? '/Volume-1/' : `/Volume-1/chapter-${chapter.id}/`,
    title: `${chapter.title} | Free Volume 1 | Sparky’s Foundation`,
    description: chapter.lesson.intro
  })),
  { path: '/Volume-1/results', title: 'Volume 1 results | Sparky’s Foundation', description: 'Review your answers and continue learning.', noindex: true },
  { path: '/guides/', title: 'Electrical guide library | Sparky’s Foundation', description: 'Explore plain-English electrical guides for new apprentices and curious beginners.' },
  { path: '/admin/', title: 'Insights dashboard | Sparky’s Foundation', description: 'Private Sparky’s Foundation dashboard.', noindex: true }
];

for (const route of routes) {
  const markup = renderToString(React.createElement(App, { initialPath: route.path }));
  const description = escape(route.description.slice(0, 155));
  const title = escape(route.title);
  const canonical = origin + route.path;
  const metadata = `\n    ${route.noindex ? '<meta name="robots" content="noindex,nofollow" />' : `<link rel="canonical" href="${canonical}" />`}\n    <meta property="og:type" content="website" />\n    <meta property="og:site_name" content="Sparky's Foundation" />\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${description}" />\n    <meta property="og:image" content="${origin}/images/volume-1.jpg" />\n    <meta property="og:url" content="${canonical}" />\n`;
  const page = html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
    .replace('</head>', `${metadata}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  const file = route.path === '/' ? 'dist/index.html' : join('dist', route.path.replace(/^\/+|\/+$/g, ''), 'index.html');
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, page);
}
const sitePaths = routes.filter((route) => !route.noindex).map((route) => route.path);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitePaths.map((path) => `  <url><loc>${origin + path}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Pre-rendered ${routes.length} React pages.`);
