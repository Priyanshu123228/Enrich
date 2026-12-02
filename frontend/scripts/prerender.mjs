import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const SSR_OUT_DIR = path.join(FRONTEND_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');

const SITE_URL = 'https://www.enrichbeautysikar.in';
const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/dzahy6r3o/image/upload/f_auto,q_auto:good,w_1200,h_630,c_fill,g_face/v1792325848/enrich/direct_uploads/rwtxitnjispxjnyy2hqs.jpg';

function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectHeadMetadata(templateHtml, meta) {
  const canonicalUrl =
    meta.canonicalPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${meta.canonicalPath}`;
  const ogImage = meta.image || DEFAULT_OG_IMAGE;
  const robotsContent = meta.noIndex
    ? 'noindex, follow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  let html = templateHtml;

  // 1. Replace <title>
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );

  // 2. Replace <meta name="title">
  html = html.replace(
    /<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="title" content="${escapeHtmlAttr(meta.title)}" />`
  );

  // 3. Replace <meta name="description">
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  // 4. Replace <meta name="keywords">
  if (meta.keywords) {
    html = html.replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`
    );
  }

  // 5. Replace <meta name="robots">
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtmlAttr(robotsContent)}" />`
  );

  // 6. Replace Open Graph tags
  html = html
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
    );

  // 7. Replace Twitter tags
  html = html
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
    );

  // 8. Inject canonical link (omit on noindex/404 pages)
  html = html.replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');
  if (!meta.noIndex) {
    html = html.replace(
      '</head>',
      `    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />\n  </head>`
    );
  }

  // 9. Inject Service JSON-LD for individual service pages
  if (meta.service) {
    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: meta.service.name,
      description: meta.service.description,
      serviceType: meta.service.category,
      url: canonicalUrl,
      provider: {
        '@type': 'BeautySalon',
        name: 'Enrich Ladies Beauty Parlor & Cosmetic Clinic',
        telephone: '+919667900313',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'First Floor, Sharda Heights, Ramlila Maidan, Chandpol',
          addressLocality: 'Sikar',
          addressRegion: 'Rajasthan',
          postalCode: '332001',
          addressCountry: 'IN'
        }
      }
    };
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(serviceSchema)}</script>\n  </head>`
    );
  }

  return html;
}

function getOutputFilePath(routePath) {
  if (routePath === '/') {
    return path.join(DIST_DIR, 'index.html');
  }
  if (routePath === '/404') {
    return path.join(DIST_DIR, '404.html');
  }
  const trimmed = routePath.replace(/^\/+|\/+$/g, '');
  return path.join(DIST_DIR, `${trimmed}.html`);
}

function buildSitemapXml(routes) {
  const today = new Date().toISOString().split('T')[0];
  const entries = routes
    .filter((r) => !r.excludeFromSitemap && !r.noIndex)
    .map((r) => {
      const loc = r.canonicalPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.canonicalPath}`;
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${r.changefreq || 'weekly'}</changefreq>`,
        `    <priority>${r.priority || '0.8'}</priority>`,
        '  </url>'
      ].join('\n');
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n');
}

async function fetchLiveServicesSafe() {
  const apiUrl =
    process.env.VITE_API_BASE_URL || 'https://enrich-ffzg.onrender.com/api/v1';
  const cleanBase = apiUrl.replace(/\/+$/, '');
  const endpoint = cleanBase.endsWith('/api/v1')
    ? `${cleanBase}/services?limit=100`
    : `${cleanBase}/api/v1/services?limit=100`;

  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) return [];
    const json = await res.json();
    return json?.data?.services || [];
  } catch {
    return [];
  }
}

async function prerender() {
  console.log('[Prerender] Building SSR bundle...');
  await build({
    root: FRONTEND_DIR,
    logLevel: 'warn',
    build: {
      ssr: path.join(FRONTEND_DIR, 'src/entry-server.jsx'),
      outDir: SSR_OUT_DIR,
      emptyOutDir: true
    }
  });

  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const templateHtml = fs.readFileSync(templatePath, 'utf-8');

  // Preserve clean noindex SPA shell for dynamic/auth/admin routes
  const spaShellHtml = templateHtml
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="robots" content="noindex, nofollow" />'
    )
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');
  fs.writeFileSync(path.join(DIST_DIR, '_spa.html'), spaShellHtml, 'utf-8');

  // Locate compiled SSR entry
  const ssrFiles = fs.readdirSync(SSR_OUT_DIR);
  const entryFile = ssrFiles.find((f) => f.startsWith('entry-server') && /\.(js|mjs|cjs)$/.test(f));
  if (!entryFile) {
    throw new Error(`Could not locate compiled entry-server in ${SSR_OUT_DIR}`);
  }
  const { render } = await import(pathToFileURL(path.join(SSR_OUT_DIR, entryFile)).href);
  const { getAllPrerenderRoutes } = await import(
    pathToFileURL(path.join(FRONTEND_DIR, 'src/seo/routeMeta.js')).href
  );

  const liveServices = await fetchLiveServicesSafe();
  const routes = getAllPrerenderRoutes(liveServices);

  console.log(`[Prerender] Rendering ${routes.length} routes...`);

  for (const route of routes) {
    const appHtml = render(route.path);
    const withHead = injectHeadMetadata(templateHtml, route);
    const finalHtml = withHead.replace(
      /<div\s+id=["']root["']\s*><\/div>/i,
      `<div id="root">${appHtml}</div>`
    );

    const outFile = getOutputFilePath(route.path);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, finalHtml, 'utf-8');
  }

  // Generate updated sitemap.xml with individual service pages (preserve public/sitemap.xml if live API was unreachable)
  const sitemapXml = buildSitemapXml(routes);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  if (liveServices.length > 0) {
    fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  }

  // Cleanup temporary SSR build folder
  fs.rmSync(SSR_OUT_DIR, { recursive: true, force: true });

  console.log(
    `[Prerender] Done! Generated ${routes.length} static HTML pages and updated sitemap.xml.`
  );
}

prerender().catch((err) => {
  console.error('[Prerender] Failed:', err);
  process.exit(1);
});
