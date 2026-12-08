import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOPICS_PATH = path.join(ROOT, 'seo', 'topics.json');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');

const LANGS = ['de', 'en', 'es', 'fr', 'it'];
const HOME_LABELS = {
  de: 'Alle Decks ansehen',
  en: 'Browse all decks',
  es: 'Ver todos los mazos',
  fr: 'Voir tous les decks',
  it: 'Vedi tutti i deck',
};
const FOOTER_NOTE = {
  de: 'Kostenlos · Kein Login · Direkt im Browser',
  en: 'Free · No sign-up · Works right in your browser',
  es: 'Gratis · Sin registro · Directo en tu navegador',
  fr: 'Gratuit · Sans inscription · Directement dans le navigateur',
  it: 'Gratis · Nessun account · Direttamente nel browser',
};

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtml(topic, lang) {
  const loc = topic.locales[lang];
  const canonical = `https://agreesy.com/${loc.slug}`;
  const hreflangs = LANGS.map(
    (l) => `    <link rel="alternate" hreflang="${l}" href="https://agreesy.com/${topic.locales[l].slug}">`
  ).join('\n');
  const xDefault = `    <link rel="alternate" hreflang="x-default" href="https://agreesy.com/${topic.locales.en.slug}">`;

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Agreesy',
    url: canonical,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any (Web Browser / PWA)',
    inLanguage: lang,
    description: loc.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const comparisonHtml = loc.comparison
    ? `
      <section class="card">
        <h2>${escHtml(loc.comparison.title)}</h2>
        <div class="table-wrap">
          <table class="cmp-table">
            <thead>
              <tr>${(loc.comparison.headers || []).map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${(loc.comparison.rows || [])
                .map((row) => `<tr>${row.map((cell, idx) => `<td${idx === 0 ? ' class="cmp-k"' : ''}>${escHtml(cell)}</td>`).join('')}</tr>`)
                .join('')}
            </tbody>
          </table>
        </div>
      </section>`
    : '';

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (loc.faqs || []).map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const tipsHtml = (loc.tips || [])
    .map(
      (tip, idx) => `
        <li class="tip-item">
          <span class="tip-num">${idx + 1}</span>
          <span>${escHtml(tip)}</span>
        </li>`
    )
    .join('');

  const faqsHtml = (loc.faqs || [])
    .map(
      (f) => `
        <details class="faq-item">
          <summary>${escHtml(f.q)}</summary>
          <p>${escHtml(f.a)}</p>
        </details>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escHtml(loc.title)}</title>
    <meta name="description" content="${escHtml(loc.description)}">
    <link rel="canonical" href="${canonical}">
${hreflangs}
${xDefault}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Agreesy">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${escHtml(loc.title)}">
    <meta property="og:description" content="${escHtml(loc.description)}">
    <meta property="og:image" content="https://agreesy.com/og-image.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escHtml(loc.title)}">
    <meta name="twitter:description" content="${escHtml(loc.description)}">
    <meta name="twitter:image" content="https://agreesy.com/og-image.png">
    <link rel="icon" type="image/svg+xml" href="icon.svg?v=4">
    <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png?v=4">
    <link rel="stylesheet" href="/css/fonts.css">
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(appSchema)}</script>
    <script>
      window.umamiBeforeSend = function (type, payload) {
        if (navigator.webdriver) return false;
        return payload;
      };
    </script>
    <script defer src="https://cloud.umami.is/script.js" data-website-id="b65b286f-6ff8-4653-b4ae-5e22dcd069d9" data-before-send="umamiBeforeSend"></script>
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        background: #FAF6F0;
        color: #2A211C;
        line-height: 1.6;
        min-height: 100vh;
        padding: 24px 16px 56px;
        background-image:
          radial-gradient(circle at 10% 8%, rgba(224,90,58,0.10), transparent 40%),
          radial-gradient(circle at 90% 85%, rgba(45,106,79,0.09), transparent 42%);
      }
      .wrap { max-width: 680px; margin: 0 auto; }
      header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
      .brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #2A211C; font-weight: 800; font-size: 19px; letter-spacing: -0.02em; }
      .brand img { width: 32px; height: 32px; border-radius: 8px; }
      .lang-nav { display: flex; gap: 6px; flex-wrap: wrap; }
      .lang-nav a { text-decoration: none; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(42,33,28,0.12); color: #5E5048; background: #FFFFFF; }
      .lang-nav a.active { background: #2A211C; color: #FAF6F0; border-color: #2A211C; }
      .hero { background: #FFFFFF; border: 1px solid rgba(42,33,28,0.09); border-radius: 28px; padding: 32px 26px; box-shadow: 0 18px 42px rgba(42,33,28,0.07); margin-bottom: 20px; }
      .hero-top { display: flex; align-items: center; gap: 18px; margin-bottom: 16px; }
      .hero-art { width: 84px; height: 84px; border-radius: 22px; background: #FAF6F0; border: 1px solid rgba(42,33,28,0.08); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .hero-art img { width: 64px; height: 64px; object-fit: contain; }
      .eyebrow { display: inline-block; font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #E05A3A; margin-bottom: 6px; }
      h1 { font-family: 'Fraunces', Georgia, serif; font-weight: 800; font-size: clamp(27px, 5vw, 36px); line-height: 1.12; letter-spacing: -0.02em; color: #2A211C; }
      .lead { font-size: 15.5px; color: #5E5048; margin: 14px 0 22px; }
      .cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
      .cta-btn { display: inline-flex; align-items: center; justify-content: center; background: #E05A3A; color: #FFFFFF; text-decoration: none; font-weight: 800; font-size: 15px; padding: 14px 24px; border-radius: 999px; box-shadow: 0 10px 24px rgba(224,90,58,0.28); }
      .cta-sec { display: inline-flex; align-items: center; color: #5E5048; text-decoration: none; font-weight: 700; font-size: 13.5px; padding: 10px 14px; }
      .note { font-size: 12px; color: #7C6E65; margin-top: 12px; font-weight: 600; }
      .card { background: #FFFFFF; border: 1px solid rgba(42,33,28,0.09); border-radius: 24px; padding: 24px; margin-bottom: 18px; }
      h2 { font-family: 'Fraunces', Georgia, serif; font-size: 21px; font-weight: 700; margin-bottom: 14px; }
      .tips { list-style: none; display: flex; flex-direction: column; gap: 12px; }
      .tip-item { display: flex; gap: 12px; align-items: flex-start; font-size: 14.5px; color: #3D322C; }
      .tip-num { width: 24px; height: 24px; border-radius: 999px; background: rgba(45,106,79,0.12); color: #2D6A4F; font-weight: 800; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
      .faq-item { border-top: 1px solid rgba(42,33,28,0.08); padding: 13px 0; }
      .faq-item:first-of-type { border-top: 0; padding-top: 0; }
      .faq-item summary { cursor: pointer; font-weight: 700; font-size: 14.5px; color: #2A211C; }
      .faq-item p { margin-top: 8px; font-size: 14px; color: #5E5048; }
      .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
      .cmp-table { width: 100%; border-collapse: collapse; font-size: 13.5px; text-align: left; }
      .cmp-table th, .cmp-table td { padding: 10px 10px; border-bottom: 1px solid rgba(42,33,28,0.08); vertical-align: top; }
      .cmp-table th { font-weight: 800; color: #2A211C; background: rgba(42,33,28,0.03); }
      .cmp-table td.cmp-k { font-weight: 700; color: #2A211C; }
      footer { text-align: center; margin-top: 28px; font-size: 12.5px; color: #7C6E65; }
      footer a { color: #5E5048; text-decoration: none; font-weight: 600; }
    </style>
</head>
<body>
  <div class="wrap">
    <header>
      <a class="brand" href="https://agreesy.com/?lang=${lang}">
        <img src="icon-64.webp" alt="Agreesy" width="32" height="32">
        <span>Agreesy</span>
      </a>
      <nav class="lang-nav" aria-label="Language">
        ${LANGS.map((l) => `<a href="/${topic.locales[l].slug}" class="${l === lang ? 'active' : ''}">${l.toUpperCase()}</a>`).join('')}
      </nav>
    </header>

    <main>
      <section class="hero">
        <div class="hero-top">
          <div class="hero-art">
            <img src="${topic.gouacheImg}" alt="${escHtml(loc.eyebrow)}" width="64" height="64">
          </div>
          <div>
            <span class="eyebrow">${escHtml(loc.eyebrow)}</span>
            <h1>${escHtml(loc.h1)}</h1>
          </div>
        </div>
        <p class="lead">${escHtml(loc.lead)}</p>
        <div class="cta-row">
          <a class="cta-btn" href="/?deck=${topic.deckId}&amp;lang=${lang}">${escHtml(loc.cta)}</a>
          <a class="cta-sec" href="/?lang=${lang}">${escHtml(HOME_LABELS[lang])}</a>
        </div>
        <div class="note">${escHtml(FOOTER_NOTE[lang])}</div>
      </section>

      <section class="card">
        <h2>${escHtml(loc.tipsTitle)}</h2>
        <ul class="tips">${tipsHtml}
        </ul>
      </section>
${comparisonHtml}
      <section class="card">
        <h2>FAQ</h2>
        ${faqsHtml}
      </section>
    </main>

    <footer>
      <a href="/?lang=${lang}">Agreesy</a> · <a href="/guides">Guides</a> · <a href="/#impressum">Legal</a> · <a href="/#datenschutz">Privacy</a>
    </footer>
  </div>
</body>
</html>
`;
}

const topics = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf8'));
let sitemap = fs.readFileSync(SITEMAP_PATH, 'utf8');
let generatedCount = 0;
let addedToSitemap = 0;

for (const topic of topics) {
  const alternates = LANGS.map(
    (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="https://agreesy.com/${topic.locales[l].slug}"/>`
  ).join('\n');

  for (const lang of LANGS) {
    const slug = topic.locales[lang].slug;
    const outPath = path.join(ROOT, `${slug}.html`);
    fs.writeFileSync(outPath, buildHtml(topic, lang), 'utf8');
    generatedCount++;

    const urlLoc = `https://agreesy.com/${slug}`;
    if (!sitemap.includes(`<loc>${urlLoc}</loc>`)) {
      const block = `  <url>\n    <loc>${urlLoc}</loc>\n    <lastmod>${topic.lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n${alternates}\n  </url>\n`;
      sitemap = sitemap.replace('</urlset>', `${block}</urlset>`);
      addedToSitemap++;
    }
  }
}

fs.writeFileSync(SITEMAP_PATH, sitemap, 'utf8');
console.log(`SEO_BUILD_OK generated=${generatedCount} sitemap_added=${addedToSitemap}`);
