// =====================================================================
//  TOP MARKETING - publish-time build (runs on Netlify: `node build.js`)
//  Reads /content/*.json and writes the finished website to /dist:
//    - index.html with all projects/contact details written into the HTML
//    - /projects/<name>/ page for every project
//    - sitemap.xml, robots.txt, 404.html
//  No packages needed. You don't need to edit this file.
// =====================================================================
const fs = require("fs");
const path = require("path");
const R = require("./render.js");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const S = JSON.parse(read("content/settings.json"));
const P = JSON.parse(read("content/projects.json"));
const D = R.prepare(S, P);
const C = D.C;
const SITE = String(S.site_url || "https://topmarketingpk.com").replace(/\/+$/, "");
const BRAND = "Top Real Estate & Marketing";
const esc = R.esc;
const today = new Date().toISOString().slice(0, 10);
const year = new Date().getFullYear();

// ---------- helpers ----------
function fillId(html, id, inner) {
  const re = new RegExp(`(<(\\w+)[^>]*\\bid="${id}"[^>]*>)([\\s\\S]*?)(</\\2>)`);
  if (!re.test(html)) throw new Error(`Placeholder #${id} not found in index.html`);
  return html.replace(re, (_, open, tag, oldInner, close) => open + inner + close);
}
function between(html, start, end) {
  const a = html.indexOf(start), b = html.indexOf(end);
  if (a < 0 || b < 0) throw new Error(`Markers ${start} / ${end} not found`);
  return html.slice(a + start.length, b);
}
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}
const jsonLd = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": SITE + "/#organization",
  name: BRAND,
  alternateName: "Top Marketing",
  url: SITE + "/",
  logo: SITE + "/images/logo.png",
  image: SITE + "/images/logo.png",
  telephone: D.callIntl,
  email: C.email || undefined,
  address: { "@type": "PostalAddress", streetAddress: C.address || "", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" },
  areaServed: [...new Set(["Lahore", ...D.projects.map(p => p.city)])].filter(c => c && c !== "Other"),
  sameAs: [C.facebook, C.youtube].filter(Boolean),
};

function seoBlock({ url, title, description, extraSchema = [] }) {
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:site_name" content="${esc(BRAND)}">`,
    `<meta property="og:image" content="${SITE}/images/logo.png">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="theme-color" content="#9B111E">`,
    jsonLd(orgSchema),
    ...extraSchema.map(jsonLd),
  ].join("\n  ");
}
function setHead(html, { title, description, ogTitle, ogDescription, seo }) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(ogTitle || title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(ogDescription || description)}">`)
    .replace("<!--@seo-->", seo);
}

// ---------- homepage ----------
let html = read("index.html");

// contact details / hero text
const binds = { phone: C.phone, phone_international: C.phone_international, email: C.email, address: C.address,
  hero_kicker: S.hero && S.hero.kicker, hero_subtitle: S.hero && S.hero.subtitle };
html = html.replace(/(data-bind="(\w+)"[^>]*>)([^<]*)(<)/g, (m, open, key, txt, lt) => binds[key] ? open + esc(binds[key]) + lt : m);
if (S.hero && S.hero.title) html = fillId(html, "heroTitle", esc(S.hero.title).replace(/\n/g, "<br>"));
html = html.replace(/href="tel:[^"]*"/g, `href="tel:${D.callIntl}"`);
if (C.email) html = html.replace(/href="mailto:[^"]*"/g, `href="mailto:${esc(C.email)}"`);
if (D.whatsapp) html = html.replace(/wa\.me\/\d+/g, "wa.me/" + D.whatsapp);
html = html.replace(/href="[^"]*"(\s+data-link="(\w+)")/g, (m, rest, key) =>
  C[key] ? `href="${esc(C[key])}"${rest}` : `href="#"${rest} hidden`);

// sections
const hs = R.heroSlides(D);
html = fillId(html, "heroSlides", hs.slides);
html = fillId(html, "heroDots", hs.dots);
html = fillId(html, "projectGrid", R.projectCards(D));
html = fillId(html, "logoTrack", R.logoStrip(D));
html = fillId(html, "societyGrid", R.cityGroups(D));
html = fillId(html, "footerProjects", R.footerProjects(D));
html = fillId(html, "f-project", R.projectOptions(D));
html = fillId(html, "tickerTrack", R.ticker(D));
html = fillId(html, "statsGrid", R.stats(D));
html = fillId(html, "teamGrid", R.team(D));
html = fillId(html, "year", String(year));
if (!(S.stats || []).length) html = html.replace('<section class="section" id="stats">', '<section class="section" id="stats" hidden>');
if ((S.team || []).length) html = html.replace('<section class="section" id="leadership" hidden>', '<section class="section" id="leadership">');
html = html.replace(/<body data-wa="[^"]*">/, `<body data-wa="${D.whatsapp}" data-prerendered="1">`);

const projectNames = D.projects.map(p => p.name);
const homeTitle = (S.seo && S.seo.title) || `${BRAND} | Real Estate Marketing Company in Lahore`;
const homeDesc = (S.seo && S.seo.description) ||
  `${BRAND} (Top Marketing) markets and sells housing society projects in Lahore, Islamabad and Rawalpindi` +
  (projectNames.length ? `, including ${projectNames.slice(0, 4).join(", ")}` : "") +
  `. Latest prices, payment plans and free consultation.`;

const template = html; // with header/footer filled, before page-specific head
const homeHtml = setHead(template, {
  title: homeTitle, description: homeDesc,
  ogTitle: `${BRAND} | A Tradition of Trust`,
  seo: seoBlock({ url: SITE + "/", title: homeTitle, description: homeDesc, extraSchema: [{
    "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: BRAND, publisher: { "@id": SITE + "/#organization" } }] }),
});

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), homeHtml);

// ---------- project pages ----------
const headPart = template.slice(0, template.indexOf("<body"));
const header = between(template, "<!--SHARED:HEADER-->", "<!--/SHARED:HEADER-->");
const footer = between(template, "<!--SHARED:FOOTER-->", "<!--/SHARED:FOOTER-->");
const bodyOpen = `<body data-wa="${D.whatsapp}" data-prerendered="1" class="project-page">`;
const scripts = `<script src="/render.js"></script>\n  <script src="/script.js"></script>`;

function pageShell({ url, title, description, extraSchema, main }) {
  const head = setHead(headPart, { title, description, seo: seoBlock({ url, title, description, extraSchema }) });
  return `${head}${bodyOpen}\n${header}\n  <main>\n${main}\n  </main>\n${footer}\n  ${scripts}\n</body>\n</html>\n`;
}

const urls = [{ loc: SITE + "/", priority: "1.0" }];
for (const p of D.projects) {
  const url = `${SITE}${R.projectUrl(p)}`;
  const title = p.seo_title || `${p.name} Payment Plan & Prices ${year} | ${BRAND}`;
  const description = p.seo_description ||
    `${p.name} ${p.location ? p.location + " " : ""}latest payment plan, prices and plot sizes${p.price ? ` (starting from ${p.price})` : ""}. Book through ${BRAND}, DHA Phase 8 Lahore. Free consultation on WhatsApp.`;
  const extraSchema = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Projects", item: SITE + "/#projects" },
      { "@type": "ListItem", position: 3, name: p.name, item: url } ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: R.projectFaqs(p, D).map(([q, a]) => ({
      "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  const dir = path.join(OUT, "projects", p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), pageShell({ url, title, description, extraSchema, main: R.projectPageBody(D, p) }));
  urls.push({ loc: url, priority: "0.8" });
  for (const ph of p.phases || []) {
    const purl = `${SITE}${R.projectUrl(ph)}`;
    const ptitle = ph.seo_title || `${ph.name} File Rates, Map & Prices ${year} | ${BRAND}`;
    const pdesc = ph.seo_description || `${ph.name} latest file rates, plot prices and official map${ph.price ? ` (from ${ph.price})` : ""}. Buy or sell in ${ph.name} with ${BRAND}, DHA Phase 8 Lahore.`;
    const pschema = [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Projects", item: SITE + "/#projects" },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
        { "@type": "ListItem", position: 4, name: ph.name, item: purl } ] },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: R.projectFaqs(ph, D).map(([q, a]) => ({
        "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ];
    const pdir = path.join(OUT, "projects", p.slug, ph.slug);
    fs.mkdirSync(pdir, { recursive: true });
    fs.writeFileSync(path.join(pdir, "index.html"), pageShell({ url: purl, title: ptitle, description: pdesc, extraSchema: pschema, main: R.projectPageBody(D, ph) }));
    urls.push({ loc: purl, priority: "0.7" });
  }
}

// ---------- landing page: installments in Lahore ----------
{
  const url = `${SITE}/plots-on-installments-lahore/`;
  const title = `Plots & Houses on Installments in Lahore ${year} – Prices & Payment Plans | ${BRAND}`;
  const description = `Compare plots, villas and houses for sale in Lahore on installments: Lahore Smart City, Etihad Town, Lake City, Soul City and more. Latest ${year} prices, down payments and payment plans.`;
  const faqs = [
    ["Which societies offer plots on installments in Lahore?", `${D.projects.filter(p => p.city === "Lahore").map(p => p.name).join(", ")} currently offer plots, villas or houses with easy payment plans. Top Real Estate & Marketing can share the latest plan for each.`],
    ["How much down payment is needed for a plot on installments in Lahore?", "Most societies ask for about 20% down payment at booking, with the rest paid in monthly, quarterly or semi-annual installments over 1.5 to 3 years."],
    ["What is the cheapest 5 Marla plot on installments in Lahore?", "Pre-launch projects usually have the lowest prices. Check the comparison table above or message us on WhatsApp for the latest rates."],
    ["Can you help me book a plot on installments?", "Yes. Our team helps you choose the right society and plot, arranges a free site visit and guides you through booking and documentation."],
  ];
  const intro = `Looking for plots, villas or houses for sale in Lahore on installments? Below you can compare the latest prices and payment plans of the societies we deal in, from pre-launch plots with small monthly installments to ready villas on quarterly plans.\n\nTop Real Estate & Marketing, DHA Phase 8 Lahore, helps you choose the right option for your budget and handles booking from start to finish.`;
  const extraSchema = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Plots on Installments in Lahore", item: url } ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  const dir = path.join(OUT, "plots-on-installments-lahore");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), pageShell({ url, title, description, extraSchema,
    main: R.installmentsPageBody(D, { h1: "Plots & Houses for Sale in Lahore on Installments", intro, cityFilter: "Lahore", faqs }) }));
  urls.push({ loc: url, priority: "0.9" });
}

// ---------- 404 ----------
fs.writeFileSync(path.join(OUT, "404.html"), pageShell({
  url: SITE + "/404", title: `Page not found | ${BRAND}`, description: "This page could not be found.", extraSchema: [],
  main: `<section class="section"><div class="container section-head"><h3 class="label">404</h3><h2>Page not found</h2>
    <p>The page you are looking for doesn't exist. Explore our projects below.</p>
    <div class="hero-btns" style="justify-content:center"><a class="btn btn-red" href="/#projects">View Projects</a></div></div></section>`,
}).replace("<head>", '<head>\n  <meta name="robots" content="noindex">'));

// ---------- sitemap & robots ----------
fs.writeFileSync(path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join("\n") +
  `\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ---------- static files ----------
for (const f of ["style.css", "script.js", "render.js"]) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
for (const d of ["images", "admin", "content"]) copyDir(path.join(ROOT, d), path.join(OUT, d));
// any Google/Bing verification files placed in the repo root
for (const f of fs.readdirSync(ROOT)) if (/^(google[\w-]+\.html|BingSiteAuth\.xml)$/.test(f)) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));

console.log(`Built ${urls.length} pages: ${urls.map(u => u.loc.replace(SITE, "") || "/").join(", ")}`);
