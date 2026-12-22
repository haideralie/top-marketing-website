// =====================================================================
//  TOP MARKETING - SITE SCRIPT
//  Content (projects, contact details, banner photos, numbers, team,
//  ticker) lives in /content and is edited from /admin. When the site is
//  published, build.js writes that content into the HTML so search engines
//  can read it. This script adds the interactive parts.
//  You don't need to edit this file.
// =====================================================================

(async function () {
  const $ = id => document.getElementById(id);
  const R = window.TMRender;
  const prerendered = document.body.dataset.prerendered === "1";

  // ---- Fallback: build the page in the browser (local preview without build.js)
  if (!prerendered && R) {
    try {
      const [S, P] = await Promise.all([
        fetch("/content/settings.json", { cache: "no-cache" }).then(r => r.json()),
        fetch("/content/projects.json", { cache: "no-cache" }).then(r => r.json()),
      ]);
      const D = R.prepare(S, P);
      const C = D.C;
      document.body.dataset.wa = D.whatsapp;
      const binds = { phone: C.phone, phone_international: C.phone_international, email: C.email, address: C.address,
        hero_kicker: S.hero && S.hero.kicker, hero_subtitle: S.hero && S.hero.subtitle };
      document.querySelectorAll("[data-bind]").forEach(el => { const v = binds[el.dataset.bind]; if (v) el.textContent = v; });
      if (S.hero && S.hero.title && $("heroTitle")) $("heroTitle").innerHTML = R.esc(S.hero.title).replace(/\n/g, "<br>");
      document.querySelectorAll('a[href^="tel:"]').forEach(a => a.href = "tel:" + D.callIntl);
      if (C.email) document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.href = "mailto:" + C.email);
      if (D.whatsapp) document.querySelectorAll('a[href*="wa.me/"]').forEach(a => a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + D.whatsapp));
      document.querySelectorAll("[data-link]").forEach(a => { const v = C[a.dataset.link]; if (v) a.href = v; else a.style.display = "none"; });
      const fill = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
      const hs = R.heroSlides(D);
      fill("heroSlides", hs.slides); fill("heroDots", hs.dots);
      fill("projectGrid", R.projectCards(D));
      fill("logoTrack", R.logoStrip(D));
      fill("societyGrid", R.cityGroups(D));
      fill("footerProjects", R.footerProjects(D));
      if ($("f-project") && !$("f-project").options.length) fill("f-project", R.projectOptions(D));
      fill("tickerTrack", R.ticker(D));
      fill("statsGrid", R.stats(D));
      fill("teamGrid", R.team(D));
    } catch (err) {
      console.error("Could not load website content. Preview through a web server (e.g. VS Code Live Server), not by double-clicking index.html.", err);
    }
  }

  const WHATSAPP = document.body.dataset.wa || "";
  const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  // ---- Hero slider
  (function hero() {
    const wrap = $("heroSlides"), dots = $("heroDots");
    if (!wrap) return;
    const slides = wrap.children;
    if (slides.length < 2 || !dots) return;
    let cur = 0;
    function go(n) {
      slides[cur].classList.remove("active"); dots.children[cur] && dots.children[cur].classList.remove("active");
      cur = n;
      slides[cur].classList.add("active"); dots.children[cur] && dots.children[cur].classList.add("active");
    }
    [...dots.children].forEach((d, i) => d.addEventListener("click", () => go(i)));
    setInterval(() => go((cur + 1) % slides.length), 6000);
  })();

  // ---- Numbers (Execution) and Leadership sections
  const statsGrid = $("statsGrid");
  if (statsGrid) {
    if (!statsGrid.children.length) $("stats").hidden = true;
    else {
      const co = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, to = +el.dataset.to, t0 = performance.now();
        const step = t => { const k = Math.min((t - t0) / 1500, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step); co.unobserve(el);
      }), { threshold: .5 });
      statsGrid.querySelectorAll("[data-to]").forEach(c => { c.textContent = "0"; co.observe(c); });
    }
  }
  if ($("teamGrid") && $("teamGrid").children.length) $("leadership").hidden = false;

  // ---- Lead form -> WhatsApp
  const form = $("leadForm");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, v = n => (f.elements.namedItem(n) || {}).value || "";
    if (v("bot-field")) return;
    const page = f.elements.namedItem("page"); if (page) page.value = location.pathname;
    // 1) Save the lead in Netlify Forms (works even if the visitor never presses Send in WhatsApp)
    const body = new URLSearchParams(new FormData(f)).toString();
    try { fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, keepalive: true }).catch(() => {}); } catch (_) {}
    // 2) Open WhatsApp with the same details
    const msg = `Assalam o Alaikum, I filled the form on your website.\n\nName: ${v("name")}\nPhone: ${v("phone")}\nProject: ${v("project")}\nInterested in: ${v("interest")}`;
    window.open(wa(msg), "_blank");
    const btn = f.querySelector('button[type="submit"]');
    if (btn) { btn.textContent = "THANK YOU – WE WILL CONTACT YOU"; btn.disabled = true; }
  });

  // ---- Mobile menu
  const toggle = $("menuToggle"), links = $("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => { toggle.classList.toggle("open", links.classList.toggle("open")); });
    links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); toggle.classList.remove("open"); }));
  }

  // ---- Reveal on scroll
  document.querySelectorAll(".process-card, .contact-box, .about-grid > *, .lead-form").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  if ($("year")) $("year").textContent = new Date().getFullYear();
})();
