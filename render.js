// =====================================================================
//  TOP MARKETING - shared HTML builders
//  Used at publish time by build.js (so Google sees full HTML) and in the
//  browser by script.js (as a fallback when previewing without a build).
//  You don't need to edit this file.
// =====================================================================
(function (root) {
  const esc = t => String(t ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const slugify = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
  const digits = s => String(s || "").replace(/\D/g, "");

  const ICONS = {
    building: '<path d="M3 21V3h12v6h6v12h-8v-4h-2v4zm3-15v2h2V6zm4 0v2h2V6zM6 10v2h2v-2zm4 0v2h2v-2zm6 2v2h2v-2zm0 4v2h2v-2zM6 14v2h2v-2zm4 0v2h2v-2z"/>',
    home: '<path d="M3 21V9l9-6 9 6v12h-6v-7H9v7H3z"/>',
    users: '<path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm8 2c-2.7 0-8 1.3-8 4v3h16v-3c0-2.7-5.3-4-8-4zm-8 0c-.3 0-.7 0-1.1.1A4.6 4.6 0 0 1 9 17v3H1v-3c0-2.2 4.3-4 7-4z"/>',
    map: '<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/>',
    chart: '<path d="M3 17l6-6 4 4 8-8v6h2V3h-10v2h6l-6 6-4-4-8 8z"/>',
  };

  // Normalise raw content files into one data object
  function prepare(S, P) {
    S = S || {}; P = P || {};
    const C = S.contact || {};
    const whatsapp = digits(C.whatsapp);
    const callIntl = C.phone_international ? "+" + digits(C.phone_international) : "+" + whatsapp;
    const projects = (P.projects || []).filter(p => p && p.show !== false && p.name).map(p => ({
      ...p,
      slug: slugify(p.slug || p.name),
      city: p.city || "Other",
      keywords: p.keywords || [], features: p.features || [], plot_sizes: p.plot_sizes || [],
      tour_url: /^https?:\/\//.test(p.virtual_tour || "") ? p.virtual_tour : "",
      map_image: p.map_image || "", map_title: p.map_title || "",
      gallery: (p.gallery || []).map(g => (typeof g === "string" ? g : g && g.image)).filter(Boolean),
      map_links: (p.map_links || []).filter(l => l && /^https?:\/\//.test(l.url || "")),
    })).map(p => ({
      ...p,
      phases: (p.phases || []).filter(ph => ph && ph.show !== false && ph.name).map(ph => ({
        ...ph,
        slug: slugify(ph.slug || ph.name),
        parent: { name: p.name, slug: p.slug },
        city: p.city, location: ph.location || p.location,
        logo: ph.logo || p.logo, logoBg: ph.logoBg || p.logoBg,
        keywords: ph.keywords || [], features: ph.features || [], plot_sizes: ph.plot_sizes || [],
        tour_url: /^https?:\/\//.test(ph.virtual_tour || "") ? ph.virtual_tour : "",
        map_image: ph.map_image || "", map_title: ph.map_title || "",
        gallery: (ph.gallery || []).map(g => (typeof g === "string" ? g : g && g.image)).filter(Boolean),
        map_links: (ph.map_links || []).filter(l => l && /^https?:\/\//.test(l.url || "")),
        map_query: ph.map_query || `${ph.name}, Lahore`,
      })),
    }));
    return {
      S, C, projects, whatsapp, callIntl,
      heroImages: ((S.hero && S.hero.images) || []).map(x => (typeof x === "string" ? x : x && x.image)).filter(Boolean),
      wa: text => `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`,
    };
  }

  const projectUrl = p => p.parent ? `/projects/${p.parent.slug}/${p.slug}/` : `/projects/${p.slug}/`;

  function priceLine(p) {
    return p.price
      ? `Starting From <strong>${esc(p.price)}</strong> only`
      : `<span class="ask">Latest prices &amp; payment plans</span>`;
  }

  function projectCards(D) {
    return D.projects.map(p => `
      <article class="project reveal">
        <a class="project-img ${p.logoBg === "dark" ? "dark" : ""}" href="${projectUrl(p)}" aria-label="${esc(p.name)} details">
          ${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.name)} logo" loading="lazy">` : `<span class="ph">${esc(p.name)}</span>`}
          ${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}
        </a>
        <div class="project-body">
          <h3 class="project-name"><a href="${projectUrl(p)}">${esc(p.name)}</a></h3>
          <p class="project-loc">${esc(p.location)}</p>
          <h6 class="project-price">${priceLine(p)}</h6>
          ${p.keywords.length ? `<ul class="keywords">${p.keywords.map(k => `<li>${esc(k)}</li>`).join("")}</ul>` : `<div class="divider"></div>`}
          <div class="card-links">
            <a class="view" href="${projectUrl(p)}">View Details</a>
            <a class="view wa-link" target="_blank" rel="noopener" href="${esc(D.wa(`Assalam o Alaikum, please share the latest price and payment plan of ${p.name}.`))}">Price &amp; Plan</a>
          </div>
        </div>
      </article>`).join("");
  }

  function logoStrip(D) {
    const items = D.projects.filter(p => p.logo).map(p =>
      `<a href="${projectUrl(p)}" class="logo-chip ${p.logoBg === "dark" ? "dark" : ""}" title="${esc(p.name)}"><img src="${esc(p.logo)}" alt="${esc(p.name)}"></a>`).join("");
    return items.repeat(4);
  }

  function cityGroups(D) {
    const cities = {};
    D.projects.forEach(p => (cities[p.city] = cities[p.city] || []).push(p));
    return Object.entries(cities).map(([city, list]) => `
      <div class="city reveal">
        <div class="city-head"><h3>${esc(city)}</h3><span>${list.length} project${list.length > 1 ? "s" : ""}</span></div>
        <ul>${list.map(p => `<li><a href="${projectUrl(p)}">
          <span class="mini ${p.logoBg === "dark" ? "dark" : ""}">${p.logo ? `<img src="${esc(p.logo)}" alt="">` : ""}</span>${esc(p.name)}<b>›</b></a></li>`).join("")}</ul>
      </div>`).join("");
  }

  const footerProjects = D => D.projects.map(p => `<a href="${projectUrl(p)}">${esc(p.name)}</a>`).join("");
  const projectOptions = (D, selected) => `<option>Any project</option>` +
    D.projects.map(p => `<option${p.name === selected ? " selected" : ""}>${esc(p.name)}</option>`).join("");

  function ticker(D) {
    const t = (D.S.ticker || []).map(esc);
    const items = [...t, ...t, ...t, ...t];
    return [...items, ...items].map(x => `<span>${x}</span>`).join("");
  }

  function stats(D) {
    return (D.S.stats || []).map(s => `
      <div class="stat reveal"><svg viewBox="0 0 24 24">${ICONS[s.icon] || ICONS.building}</svg>
        <div class="num"><b data-to="${Number(s.value) || 0}">${Number(s.value) || 0}</b><span>${esc(s.suffix || "")}</span></div>
        <div class="lbl">${esc(s.label)}</div></div>`).join("");
  }

  function team(D) {
    return (D.S.team || []).map(m => `
      <div class="member reveal"><div class="member-photo" ${m.image ? `style="background-image:url('${esc(m.image)}')"` : ""}>${m.image ? "" : esc(String(m.name || "").charAt(0))}</div>
      <h3>${esc(m.name)}</h3><h6>${esc(m.role)}</h6></div>`).join("");
  }

  function heroSlides(D) {
    const slides = D.heroImages.length ? D.heroImages : [null];
    return {
      slides: slides.map((src, i) => `<div class="hero-slide${src ? "" : " placeholder"}${i === 0 ? " active" : ""}"${src ? ` style="background-image:url('${esc(src)}')"` : ""}></div>`).join(""),
      dots: slides.length > 1 ? slides.map((_, i) => `<button aria-label="Slide ${i + 1}"${i === 0 ? ' class="active"' : ""}></button>`).join("") : "",
    };
  }

  // Simple text -> paragraphs (blank line = new paragraph)
  // Blocks: "## Heading", "- list item" lines, "| a | b |" table lines (first row = header), else paragraph.
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const cells = l => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
  const paragraphs = t => {
    const kind = l => /^##\s+/.test(l) ? "h" : l.startsWith("|") ? "t" : /^[-•]\s+/.test(l) ? "l" : "p";
    const out = [];
    String(t || "").trim().split(/\n\s*\n/).filter(Boolean).forEach(block => {
      const groups = [];
      block.split("\n").map(l => l.trim()).filter(Boolean).forEach(l => {
        const k = kind(l), g = groups[groups.length - 1];
        if (g && g.k === k && k !== "h") g.lines.push(l); else groups.push({ k, lines: [l] });
      });
      groups.forEach(({ k, lines }) => {
        if (k === "h") out.push(`<h3 class="pp-h3">${inline(lines[0].replace(/^##\s+/, ""))}</h3>`);
        else if (k === "t") {
          const [head, ...body] = lines.filter(l => !/^\|[\s\-:|]+\|?$/.test(l)).map(cells);
          out.push(`<div class="table-wrap"><table class="plan-table"><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead>` +
            `<tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        } else if (k === "l") out.push(`<ul class="about-list dark">${lines.map(l => `<li>${inline(l.replace(/^[-•]\s+/, ""))}</li>`).join("")}</ul>`);
        else out.push(`<p>${lines.map(inline).join("<br>")}</p>`);
      });
    });
    return out.join("");
  };

  // Default wording for a project page when no description has been written yet
  function defaultDescription(p) {
    return `Looking to buy a plot or file in ${p.name}? Top Real Estate & Marketing helps you with the latest prices, payment plans, available plot sizes and booking in ${p.name}, ${p.location}.\n\n` +
      `Our team guides you from your first enquiry to site visit, booking and documentation, so your investment is safe and simple. Contact us for a free consultation and the latest updates on ${p.name}.`;
  }

  function projectFaqs(p, D) {
    const C = (D && D.C) || {};
    const phone = C.phone || "0303-5001006";
    const addr = C.address || "246-C, 3rd Floor, Commercial Broadway, DHA Phase 8, Lahore";
    const faqs = [
      [`How can I get the latest price and payment plan of ${p.name}?`,
       `Message Top Real Estate & Marketing on WhatsApp or call ${phone}, and our team will share the latest prices, payment plan and available options in ${p.name}.`],
      [`How do I contact a ${p.name} dealer?`,
       `Top Real Estate & Marketing deals in ${p.name}. Call or WhatsApp us on ${phone}, or visit our office at ${addr}. We arrange site visits and handle booking and documentation.`],
      [`Where is the ${p.name} office?`,
       `Official matters such as transfers and approvals are handled at the developer's own site office. For buying or selling in ${p.name}, you can visit our office at ${addr} or call ${phone} – we will guide you through every step.`],
      [`Can I book in ${p.name} through Top Real Estate & Marketing?`,
       `Yes. Our team helps you choose the right plot or unit, arranges a site visit and guides you through booking and documentation in ${p.name}.`],
    ];
    (p.faqs || []).forEach(f => { if (f && f.q && f.a) faqs.push([f.q, f.a]); });
    return faqs;
  }

  // Inner <main> content of a project page
  function projectPageBody(D, p) {
    const others = p.parent ? ((D.projects.find(o => o.slug === p.parent.slug) || {}).phases || []).filter(o => o.slug !== p.slug) : D.projects.filter(o => o.slug !== p.slug);
    const waMsg = D.wa(`Assalam o Alaikum, please share the latest price and payment plan of ${p.name}.`);
    const map = p.map_query || `${p.name}, ${p.location || p.city}`;
    const faqs = projectFaqs(p, D);
    return `
  <section class="pp-hero">
    <div class="container pp-hero-inner">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>›</span> <a href="/#projects">Projects</a> <span>›</span> ${p.parent ? `<a href="/projects/${esc(p.parent.slug)}/">${esc(p.parent.name)}</a> <span>›</span> ` : ""}<span>${esc(p.name)}</span></nav>
      <div class="pp-head">
        <div class="pp-logo ${p.logoBg === "dark" ? "dark" : ""}">${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.name)} logo">` : `<span>${esc(p.name)}</span>`}</div>
        <div>
          ${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}
          <h1>${esc(p.name)}</h1>
          <p class="pp-loc">${esc(p.location || p.city)}</p>
          <p class="pp-price">${priceLine(p)}</p>
          <div class="hero-btns">
            <a href="${esc(waMsg)}" target="_blank" rel="noopener" class="btn btn-red">Get Price &amp; Payment Plan</a>
            <a href="tel:${esc(D.callIntl)}" class="btn btn-white">Call Now</a>${p.tour_url ? `<a href="${esc(p.tour_url)}" target="_blank" rel="noopener" class="btn btn-white">360° Virtual Tour</a>` : ""}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container pp-grid">
      <article class="pp-main">
        <h3 class="label left">Overview</h3>
        <h2>About ${esc(p.name)}</h2>
        <div class="pp-text">${paragraphs(p.description || defaultDescription(p))}</div>

        ${p.features.length ? `<h2 class="pp-sub">Key Features</h2><ul class="about-list dark">${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
        ${p.plot_sizes.length ? `<h2 class="pp-sub">Available Plot Sizes</h2><div class="chips">${p.plot_sizes.map(s => `<span>${esc(s)}</span>`).join("")}</div>` : ""}
        ${p.payment_plan ? `<h2 class="pp-sub">Payment Plan</h2><div class="pp-text">${paragraphs(p.payment_plan)}</div>` : ""}
        ${(p.phases || []).length ? `<h2 class="pp-sub">${esc(p.name)} Maps – All Phases</h2><div class="table-wrap"><table class="plan-table compare"><thead><tr><th>Phase</th><th>Official Maps</th><th></th></tr></thead><tbody>${p.phases.map(ph => `<tr><td><a href="${projectUrl(ph)}"><strong>${esc(ph.name)}</strong></a></td><td>${esc(ph.offer_type || "")}</td><td><a href="${projectUrl(ph)}">${ph.map_links.length ? "View map ›" : "View details ›"}</a></td></tr>`).join("")}</tbody></table></div>` : ""}
        ${p.map_links.length ? `<h2 class="pp-sub">Official ${esc(p.name)} Map${p.map_links.length > 1 ? "s" : ""}</h2><div class="map-links">${p.map_links.map(l => `<a class="btn btn-red" href="${esc(l.url)}" target="_blank" rel="noopener">View / Download ${esc(l.label || "Official Map")} (PDF)</a>`).join("")}</div><p class="pp-text"><small>Official map${p.map_links.length > 1 ? "s" : ""} published by ${esc((p.parent || p).name.split(" ")[0])}. Opens in a new tab – tap the download icon in the PDF viewer to save it to your phone or computer.</small></p>` : ""}
        ${p.keywords.length ? `<div class="chips">${p.keywords.map(k => `<span>${esc(k)}</span>`).join("")}</div>` : ""}
        ${p.map_image ? (() => { const t = p.map_title || `${p.name} Map`; const prev = p.map_image.replace(/(\.[a-z]+)$/i, "-preview$1"); return `<h2 class="pp-sub">${esc(t)}</h2><a class="pp-map" href="${esc(p.map_image)}" target="_blank" rel="noopener"><img src="${esc(prev)}" onerror="this.onerror=null;this.src='${esc(p.map_image)}'" alt="${esc(t)}" loading="lazy"><span>Tap to open the full-size map</span></a>`; })() : ""}
        ${p.tour_url ? `<h2 class="pp-sub">Explore ${esc(p.name)} in 360°</h2><a class="pp-tour" href="${esc(p.tour_url)}" target="_blank" rel="noopener"><span class="pp-tour-icon">360°</span><span><strong>Take a virtual tour of ${esc(p.name)}</strong><small>Walk through the society online before your site visit. Opens in a new tab.</small></span><span class="btn btn-red">Open Virtual Tour</span></a>` : ""}
        ${p.gallery.length ? `<h2 class="pp-sub">Gallery</h2><div class="gallery">${p.gallery.map(g => `<a href="${esc(g)}" target="_blank" rel="noopener"><img src="${esc(g)}" alt="${esc(p.name)} payment plan and prices" loading="lazy"></a>`).join("")}</div>` : ""}

        <div class="pp-cta"><div><strong>Have a question about ${esc(p.name)}?</strong><small>Call us or get prices and available options on WhatsApp.</small></div><a href="tel:${esc(D.callIntl)}" class="btn btn-white">Call Now</a><a href="${esc(waMsg)}" target="_blank" rel="noopener" class="btn btn-red">Get Prices on WhatsApp</a></div>

        <h2 class="pp-sub">Location</h2>
        <div class="map"><iframe title="${esc(p.name)} location" src="https://www.google.com/maps?q=${encodeURIComponent(map)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>

        <h2 class="pp-sub">Frequently Asked Questions</h2>
        <div class="faq">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
      </article>

      ${sideForm(D, `Get ${p.name} Details`, p.parent ? p.parent.name : p.name)}
    </div>
  </section>

  ${others.length ? `
  <section class="section bg-light">
    <div class="container">
      <div class="section-head"><h3 class="label">${p.parent ? esc(p.parent.name) : "More Projects"}</h3><h2>${p.parent ? `Other ${esc(p.parent.name)} Phases` : "Other Societies We Deal In"}</h2></div>
      <div class="project-grid">${projectCards({ ...D, projects: others })}</div>
    </div>
  </section>` : ""}`;
  }


  function sideForm(D, title, selected) {
    return `
      <aside class="pp-side">
        <form class="lead-form side" id="leadForm" name="lead" method="POST" data-netlify="true" netlify-honeypot="bot-field">
          <input type="hidden" name="form-name" value="lead"><input type="hidden" name="page" value=""><p hidden><label>Leave empty: <input name="bot-field"></label></p>
          <h3>${esc(title)}</h3>
          <p class="form-note">Our consultant will reply on WhatsApp.</p>
          <div class="field"><label for="f-name">Name *</label><input id="f-name" name="name" type="text" placeholder="Your name" required></div>
          <div class="field"><label for="f-phone">Phone *</label><input id="f-phone" name="phone" type="tel" placeholder="03xx-xxxxxxx" required></div>
          <div class="field"><label for="f-project">Project</label><select id="f-project" name="project">${projectOptions(D, selected)}</select></div>
          <div class="field"><label for="f-interest">I'm interested in</label>
            <select id="f-interest" name="interest">
              <option>Price and payment plan</option>
              <option>Information about the project</option>
              <option>A property consultant to contact me</option>
              <option>Selling my plot / file</option>
            </select>
          </div>
          <button type="submit" class="btn btn-red btn-wide">SUBMIT NOW</button>
        </form>
      </aside>`;
  }

  // Landing page: "plots / houses on installments in Lahore"
  function installmentsPageBody(D, { h1, intro, cityFilter, faqs }) {
    const list = D.projects.filter(p => !cityFilter || p.city === cityFilter);
    const rows = list.map(p => `<tr><td><a href="${projectUrl(p)}"><strong>${esc(p.name)}</strong></a></td><td>${esc(p.offer_type || (p.plot_sizes || []).join(", ") || "Plots")}</td>` +
      `<td>${p.price ? esc(p.price) : "Ask for price"}</td><td>${esc(p.plan_summary || "Contact us")}</td><td><a href="${projectUrl(p)}">View plan ›</a></td></tr>`).join("");
    return `
  <section class="pp-hero">
    <div class="container pp-hero-inner">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>›</span> <span>${esc(h1)}</span></nav>
      <div class="pp-head"><div>
        <span class="tag">Updated ${new Date().getFullYear()}</span>
        <h1>${esc(h1)}</h1>
        <p class="pp-loc">Latest prices &amp; payment plans from ${list.length} societies</p>
        <div class="hero-btns">
          <a href="${esc(D.wa("Assalam o Alaikum, I am looking for a plot / house on installments in Lahore. Please share the options."))}" target="_blank" rel="noopener" class="btn btn-red">Get Options on WhatsApp</a>
          <a href="tel:${esc(D.callIntl)}" class="btn btn-white">Call Now</a>
        </div>
      </div></div>
    </div>
  </section>

  <section class="section">
    <div class="container pp-grid">
      <article class="pp-main">
        <h3 class="label left">Compare</h3>
        <h2>${esc(h1)}</h2>
        <div class="pp-text">${paragraphs(intro)}</div>
        <h2 class="pp-sub">Price &amp; Payment Plan Comparison</h2>
        <div class="table-wrap"><table class="plan-table compare"><thead><tr><th>Society</th><th>Available</th><th>Starting From</th><th>Payment Plan</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="pp-text"><small>Prices are as shared by the developers and are subject to change. Contact us for the latest rates.</small></p>
        <h2 class="pp-sub">How to Book with Top Real Estate &amp; Marketing</h2>
        <ul class="about-list dark"><li>Tell us your budget and preferred plot size</li><li>We share the latest payment plans and available plots</li><li>Free site visit with our consultant</li><li>Booking, documentation and installment guidance</li></ul>
        <h2 class="pp-sub">Frequently Asked Questions</h2>
        <div class="faq">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
      </article>
${sideForm(D, "Find a Plot on Installments", "")}
    </div>
  </section>

  <section class="section bg-light">
    <div class="container">
      <div class="section-head"><h3 class="label">Societies</h3><h2>Societies Offering Installment Plans</h2></div>
      <div class="project-grid">${projectCards({ ...D, projects: list })}</div>
    </div>
  </section>`;
  }

  const api = { esc, slugify, digits, ICONS, prepare, projectUrl, projectCards, logoStrip, cityGroups, footerProjects,
    projectOptions, ticker, stats, team, heroSlides, paragraphs, defaultDescription, projectFaqs, projectPageBody, sideForm, installmentsPageBody };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TMRender = api;
})(typeof window !== "undefined" ? window : this);
