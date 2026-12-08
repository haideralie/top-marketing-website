// =====================================================================
//  TOP MARKETING - SITE SCRIPT
//  All content (projects, contact details, banner photos, numbers, team,
//  ticker) lives in the /content folder and is edited from /admin.
//  You don't need to edit this file.
// =====================================================================

(async function () {
  let S, P;
  try {
    [S, P] = await Promise.all([
      fetch("content/settings.json", { cache: "no-cache" }).then(r => r.json()),
      fetch("content/projects.json", { cache: "no-cache" }).then(r => r.json()),
    ]);
  } catch (err) {
    console.error("Could not load website content. Open the site through a web server (Netlify, or VS Code Live Server), not by double-clicking index.html.", err);
    return;
  }

  const C = S.contact || {};
  const WHATSAPP = String(C.whatsapp || "").replace(/\D/g, "");
  const HERO_IMAGES = ((S.hero && S.hero.images) || []).map(x => (typeof x === "string" ? x : x.image)).filter(Boolean);
  const esc0 = t => String(t ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const PROJECTS = (P.projects || []).filter(p => p.show !== false && p.name).map(p => ({
    ...p, name: esc0(p.name), city: esc0(p.city || "Other"), location: esc0(p.location), price: esc0(p.price),
    tag: esc0(p.tag), logo: esc0(p.logo), keywords: (p.keywords || []).map(esc0) }));
  const STATS = S.stats || [];
  const TEAM = S.team || [];
  const TICKER = (S.ticker || []).map(esc0);

  // ---- Contact details & hero text everywhere on the page
  const esc = t => String(t ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const binds = { phone: C.phone, phone_international: C.phone_international, email: C.email, address: C.address,
                  hero_kicker: S.hero && S.hero.kicker, hero_subtitle: S.hero && S.hero.subtitle };
  document.querySelectorAll("[data-bind]").forEach(el => { const v = binds[el.dataset.bind]; if (v) el.textContent = v; });
  if (S.hero && S.hero.title) document.getElementById("heroTitle").innerHTML = esc(S.hero.title).replace(/\n/g, "<br>");
  const telNum = "+" + WHATSAPP;
  const callNum = C.phone_international ? "+" + String(C.phone_international).replace(/\D/g, "") : telNum;
  document.querySelectorAll('a[href^="tel:"]').forEach(a => a.href = "tel:" + callNum);
  if (C.email) document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.href = "mailto:" + C.email);
  if (WHATSAPP) document.querySelectorAll('a[href*="wa.me/"]').forEach(a => a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + WHATSAPP));
  document.querySelectorAll("[data-link]").forEach(a => { const v = C[a.dataset.link]; if (v) a.href = v; else a.style.display = "none"; });

  const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const ICONS = {
    building: '<path d="M3 21V3h12v6h6v12h-8v-4h-2v4zm3-15v2h2V6zm4 0v2h2V6zM6 10v2h2v-2zm4 0v2h2v-2zm6 2v2h2v-2zm0 4v2h2v-2zM6 14v2h2v-2zm4 0v2h2v-2z"/>',
    home: '<path d="M3 21V9l9-6 9 6v12h-6v-7H9v7H3z"/>',
    users: '<path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm8 2c-2.7 0-8 1.3-8 4v3h16v-3c0-2.7-5.3-4-8-4zm-8 0c-.3 0-.7 0-1.1.1A4.6 4.6 0 0 1 9 17v3H1v-3c0-2.2 4.3-4 7-4z"/>',
    map: '<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/>',
    chart: '<path d="M3 17l6-6 4 4 8-8v6h2V3h-10v2h6l-6 6-4-4-8 8z"/>',
  };

  // Hero slider
  (function hero() {
    const wrap = document.getElementById("heroSlides");
    const dots = document.getElementById("heroDots");
    const slides = HERO_IMAGES.length ? HERO_IMAGES : [null];
    slides.forEach((src, i) => {
      const s = document.createElement("div");
      s.className = "hero-slide" + (src ? "" : " placeholder") + (i === 0 ? " active" : "");
      if (src) s.style.backgroundImage = `url('${src}')`;
      wrap.appendChild(s);
      if (slides.length > 1) {
        const d = document.createElement("button");
        d.setAttribute("aria-label", `Slide ${i + 1}`);
        if (i === 0) d.className = "active";
        d.onclick = () => go(i);
        dots.appendChild(d);
      }
    });
    if (slides.length < 2) return;
    let cur = 0;
    function go(n) {
      wrap.children[cur].classList.remove("active"); dots.children[cur].classList.remove("active");
      cur = n;
      wrap.children[cur].classList.add("active"); dots.children[cur].classList.add("active");
    }
    setInterval(() => go((cur + 1) % slides.length), 6000);
  })();

  // Projects
  const pg = document.getElementById("projectGrid");
  const fp = document.getElementById("footerProjects");
  const sel = document.getElementById("f-project");
  sel.innerHTML = `<option>Any project</option>`;
  PROJECTS.forEach(p => {
    const el = document.createElement("article");
    el.className = "project reveal";
    el.innerHTML = `
      <div class="project-img ${p.logoBg === "dark" ? "dark" : ""}">
        ${p.logo ? `<img src="${p.logo}" alt="${p.name} logo" loading="lazy">` : `<span class="ph">${p.name}</span>`}
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
      </div>
      <div class="project-body">
        <h3 class="project-name">${p.name}</h3>
        <p class="project-loc">${p.location}</p>
        <h6 class="project-price">${p.price ? `Starting From <strong>${p.price}</strong> only` : `<span class="ask">Latest prices &amp; payment plans</span>`}</h6>
        ${p.keywords && p.keywords.length ? `<ul class="keywords">${p.keywords.map(k => `<li>${k}</li>`).join("")}</ul>` : `<div class="divider"></div>`}
        <a class="view" target="_blank" rel="noopener" href="${wa(`Assalam o Alaikum, please share the latest price and payment plan of ${p.name}.`)}">View Price and Plan</a>
      </div>`;
    pg.appendChild(el);
    fp.insertAdjacentHTML("beforeend", `<a href="#projects">${p.name}</a>`);
    sel.insertAdjacentHTML("beforeend", `<option>${p.name}</option>`);
  });

  // Logo strip (repeated for a seamless loop)
  const logoItems = PROJECTS.filter(p => p.logo).map(p =>
    `<a href="#projects" class="logo-chip ${p.logoBg === "dark" ? "dark" : ""}" title="${p.name}"><img src="${p.logo}" alt="${p.name}"></a>`).join("");
  document.getElementById("logoTrack").innerHTML = logoItems.repeat(4);

  // Locations (grouped from PROJECTS)
  const sg = document.getElementById("societyGrid");
  const cities = {};
  PROJECTS.forEach(p => (cities[p.city] = cities[p.city] || []).push(p));
  Object.entries(cities).forEach(([city, list]) => {
    sg.insertAdjacentHTML("beforeend", `
      <div class="city reveal">
        <div class="city-head"><h3>${city}</h3><span>${list.length} project${list.length > 1 ? "s" : ""}</span></div>
        <ul>${list.map(p => `<li><a target="_blank" rel="noopener" href="${wa(`Assalam o Alaikum, I want details about ${p.name}.`)}">
          <span class="mini ${p.logoBg === "dark" ? "dark" : ""}"><img src="${p.logo}" alt=""></span>${p.name}<b>›</b></a></li>`).join("")}</ul>
      </div>`);
  });

  // Stats
  const statsSection = document.getElementById("stats");
  if (!STATS.length) statsSection.hidden = true;
  else {
    const g = document.getElementById("statsGrid");
    STATS.forEach(s => g.insertAdjacentHTML("beforeend", `
      <div class="stat reveal"><svg viewBox="0 0 24 24">${ICONS[s.icon] || ICONS.building}</svg>
        <div class="num"><b data-to="${s.value}">0</b><span>${s.suffix || ""}</span></div>
        <div class="lbl">${s.label}</div></div>`));
    const counters = g.querySelectorAll("[data-to]");
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.to, t0 = performance.now();
      const step = t => { const k = Math.min((t - t0) / 1500, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); co.unobserve(el);
    }), { threshold: .5 });
    counters.forEach(c => co.observe(c));
  }

  // Team
  if (TEAM.length) {
    document.getElementById("leadership").hidden = false;
    const tg = document.getElementById("teamGrid");
    TEAM.forEach(m => tg.insertAdjacentHTML("beforeend", `
      <div class="member reveal"><div class="member-photo" ${m.image ? `style="background-image:url('${m.image}')"` : ""}>${m.image ? "" : m.name.charAt(0)}</div>
      <h3>${m.name}</h3><h6>${m.role}</h6></div>`));
  }

  // Ticker (duplicated for a seamless loop)
  const tt = document.getElementById("tickerTrack");
  const items = [...TICKER, ...TICKER, ...TICKER, ...TICKER];
  tt.innerHTML = [...items, ...items].map(t => `<span>${t}</span>`).join("");

  // Lead form -> WhatsApp
  document.getElementById("leadForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const msg = `Assalam o Alaikum, I filled the form on your website.\n\nName: ${f.name.value}\nPhone: ${f.phone.value}\nProject: ${f.project.value}\nInterested in: ${f.interest.value}`;
    window.open(wa(msg), "_blank");
  });

  // Mobile menu
  const toggle = document.getElementById("menuToggle");
  const links = document.getElementById("navLinks");
  toggle.addEventListener("click", () => { toggle.classList.toggle("open", links.classList.toggle("open")); });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); toggle.classList.remove("open"); }));

  // Reveal on scroll
  document.querySelectorAll(".process-card, .contact-box, .about-grid > *, .lead-form").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  document.getElementById("year").textContent = new Date().getFullYear();
})();
