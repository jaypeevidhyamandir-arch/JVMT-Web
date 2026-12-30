/* =====================================================================
   Jaypee Vidya Mandir, Tomri — site behaviour
   Content comes from the admin panel (data/content.json), or from js/config.js
   when that is not available.
   ===================================================================== */
(function () {
"use strict";
const saved = typeof SCHOOL !== "undefined" ? SCHOOL : {};
if (typeof LIVE_CONTENT === "undefined" || !LIVE_CONTENT) return start(saved);
LIVE_CONTENT.then(live => {
  start(live || saved);
  // The sections were filled in late, so go to the linked one again.
  const at = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (at) at.scrollIntoView();
});

function start(S) {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^(https?:|mailto:|tel:|#|assets\/|uploads\/|\.\/|\/)/i.test(String(u || "").trim()) ? String(u).trim() : "";
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parseDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const fmtDate = d => { const x = parseDate(d); return x ? `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}` : esc(d); };

  /* ---------- Fill simple text fields ---------- */
  $$("[data-s]").forEach(el => {
    const key = el.dataset.s;
    if (!(key in S)) return;
    const value = S[key] || "";
    el.textContent = value;
    if (el.dataset.href === "tel") el.href = "tel:" + value.replace(/[^\d+]/g, "");
    if (el.dataset.href === "mailto") el.href = "mailto:" + value;
  });
  // Hide blocks whose field is empty
  $$("[data-show]").forEach(el => { if (!S[el.dataset.show]) el.hidden = true; });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Image fallbacks (until real photos are added) ---------- */
  function placeholder(label, icon = "fa-image") {
    const div = document.createElement("div");
    div.className = "img-placeholder";
    div.innerHTML = `<i class="fa-solid ${icon}"></i><span>${esc(label)}</span>`;
    return div;
  }
  $$("img[data-fallback]").forEach(img => {
    const swap = () => img.replaceWith(placeholder(img.dataset.fallback, img.id === "principalPhoto" ? "fa-user-tie" : "fa-school"));
    if (!img.getAttribute("src")) return;
    img.addEventListener("error", swap, { once: true });
    if (img.complete && img.naturalWidth === 0) swap();
  });

  /* ---------- Hero cover photos (crossfade slideshow) ---------- */
  const heroPics = (S.heroImages || (S.heroImage ? [S.heroImage] : [])).filter(safeUrl);
  if (heroPics.length) {
    const bg = $("#heroBg");
    bg.classList.add("has-photo");
    $("#home").classList.add("photo-hero");
    const slides = heroPics.map((src, i) => {
      const s = document.createElement("div");
      s.className = "hero-slide" + (i === 0 ? " active" : "");
      s.style.backgroundImage = `url("${encodeURI(src)}")`;
      bg.appendChild(s);
      return s;
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (slides.length > 1 && !still) {
      let cur = 0;
      const ms = Math.max(2, +S.heroInterval || 3) * 1000;
      setInterval(() => {
        if (document.hidden) return;
        slides[cur].classList.remove("active");
        cur = (cur + 1) % slides.length;
        slides[cur].classList.add("active");
      }, ms);
    }
  }

  /* ---------- About photo slideshow ---------- */
  const aboutPics = (S.aboutImages || []).filter(safeUrl);
  const aboutFrame = $(".about-frame");
  if (aboutFrame && aboutPics.length) {
    aboutFrame.innerHTML = aboutPics.map((src, i) =>
      `<img class="about-slide${i === 0 ? " active" : ""}" src="${esc(src)}" alt="Jaypee Vidya Mandir, Tomri campus"${i ? ' loading="lazy"' : ""}>`).join("");
    const slides = $$(".about-slide", aboutFrame);
    if (slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let cur = 0;
      setInterval(() => {
        if (document.hidden) return;
        slides[cur].classList.remove("active");
        cur = (cur + 1) % slides.length;
        slides[cur].classList.add("active");
      }, Math.max(2, +S.heroInterval || 5) * 1000);
    }
  }

  /* ---------- Social icons ---------- */
  const socialIcons = { facebook: "fa-facebook-f", instagram: "fa-instagram", youtube: "fa-youtube" };
  const socialHtml = Object.entries(S.social || {})
    .filter(([, url]) => safeUrl(url))
    .map(([k, url]) => `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener" aria-label="${k}"><i class="fa-brands ${socialIcons[k] || "fa-link"}"></i></a>`)
    .join("");
  ["#topSocial", "#footerSocial"].forEach(id => { const el = $(id); if (el) { el.innerHTML = socialHtml; if (!socialHtml) el.hidden = true; } });

  /* ---------- Stats ---------- */
  const stats = (S.stats || []).filter(s => String(s.value || "").trim());
  if (stats.length) {
    $("#statsGrid").innerHTML = stats.map(s => `
      <div class="stat reveal"><i class="fa-solid ${esc(s.icon)}"></i><strong data-count="${esc(s.value)}">${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("");
    $("#stats").hidden = false;
  }

  /* ---------- Principal ---------- */
  const P = S.principal || {};
  $("#principalName").textContent = P.name || "Principal";
  $("#principalMessage").innerHTML = (P.message || []).map(p => `<p>${esc(p)}</p>`).join("");
  const pImg = $("#principalPhoto");
  if (pImg) {
    pImg.alt = P.name ? `${P.name}, Principal` : "Principal";
    const noPhoto = () => pImg.replaceWith(placeholder("Principal's photo", "fa-user-tie"));
    if (P.photo) { pImg.addEventListener("error", noPhoto, { once: true }); pImg.src = P.photo; } else noPhoto();
  }

  /* ---------- Teachers: swipeable cards ---------- */
  const teachers = (S.teachers || []).filter(t => t.name);
  if (teachers.length) {
    const stage = $("#tStage"), count = $("#tCount"), n = teachers.length;
    $("#teachers").hidden = false;
    const person = '<svg viewBox="0 0 210 220" aria-hidden="true"><circle cx="105" cy="82" r="44"/><path d="M14 220c4-58 42-84 91-84s87 26 91 84z"/></svg>';
    stage.innerHTML = teachers.map(t => `
      <article class="t-card">
        <div class="t-photo">${safeUrl(t.photo) ? `<img src="${esc(safeUrl(t.photo))}" alt="${esc(t.name)}" loading="lazy" draggable="false">` : person}</div>
        <div class="t-info"><h3>${esc(t.name)}</h3><p class="t-role">${esc(t.role)}</p><p class="t-qual">${esc(t.qualification)}</p></div>
      </article>`).join("");
    const cards = $$(".t-card", stage);
    $$("img", stage).forEach(img => img.addEventListener("error", () => { img.parentElement.innerHTML = person; }, { once: true }));
    let pos = 0;                                   // fractional while dragging
    const mod = v => ((v % n) + n) % n;
    const gap = () => Math.min(330, Math.max(150, stage.clientWidth * .26));
    function render() {
      const g = gap(), cur = mod(Math.round(pos));
      cards.forEach((c, i) => {
        let d = mod(i - pos); if (d > n / 2) d -= n;   // shortest way round, so the row loops
        const a = Math.abs(d);
        c.style.transform = `translateX(${d * g}px) translateZ(${-a * 130}px) rotateY(${Math.max(-1, Math.min(1, d)) * -24}deg) scale(${1 - Math.min(a, 3) * .07})`;
        c.style.opacity = a > 2.5 ? 0 : 1 - a * .22;
        c.style.filter = a < .05 ? "none" : `blur(${Math.min(a, 2) * 1.8}px)`;
        c.style.zIndex = 100 - Math.round(a * 10);
        c.style.pointerEvents = a > 2.5 ? "none" : "";
        c.classList.toggle("active", i === cur);
        c.setAttribute("aria-hidden", i !== cur);
      });
      const label = `${cur + 1} / ${n}`;
      if (count.textContent !== label) count.textContent = label;
    }
    const go = d => { pos = Math.round(pos) + d; render(); };
    $("#tPrev").addEventListener("click", () => go(-1));
    $("#tNext").addEventListener("click", () => go(1));
    stage.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1); }
    });
    let drag = null, moved = false;
    stage.addEventListener("pointerdown", e => {
      if (e.button) return;
      moved = false; drag = { id: e.pointerId, x: e.clientX, start: Math.round(pos), lx: e.clientX, lt: e.timeStamp, v: 0 };
    });
    stage.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!moved) { if (Math.abs(dx) < 6) return; moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add("dragging"); }
      const dt = e.timeStamp - drag.lt; if (dt > 0) drag.v = (e.clientX - drag.lx) / dt;
      drag.lx = e.clientX; drag.lt = e.timeStamp;
      pos = drag.start - dx / gap(); render();
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (moved) {
        stage.classList.remove("dragging"); void stage.offsetWidth;
        let to = Math.round(pos);
        if (to === drag.start && Math.abs(drag.v) > .35) to -= Math.sign(drag.v);   // quick flick
        pos = to; render();
      }
      drag = null;
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("click", e => {          // tap a side card to bring it forward
      if (moved) { moved = false; return; }
      const i = cards.indexOf(e.target.closest(".t-card")); if (i < 0) return;
      let d = mod(i - Math.round(pos)); if (d > n / 2) d -= n;
      if (d) go(d);
    });
    window.addEventListener("resize", render);
    render();
  }

  /* ---------- Notices, ticker & events ---------- */
  const notices = (S.notices || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const isNew = d => { const x = parseDate(d); return x && (Date.now() - x) / 864e5 <= 14; };
  $("#noticeList").innerHTML = notices.length ? notices.map(n => {
    const link = safeUrl(n.link);
    const title = link ? `<a href="${esc(link)}"${/^https?:/.test(link) || /\.pdf$/i.test(link) ? ' target="_blank" rel="noopener"' : ""}>${esc(n.title)}</a>` : esc(n.title);
    const when = n.date ? fmtDate(n.date) : `<i class="fa-solid ${/\.pdf$/i.test(link) ? "fa-file-pdf" : "fa-file-lines"}" aria-hidden="true"></i>`;
    return `<li><span class="n-date">${when}</span><div><span class="n-tag">${esc(n.tag || "Notice")}</span>${isNew(n.date) ? '<span class="n-new">New</span>' : ""}<p>${title}</p></div></li>`;
  }).join("") : `<li class="empty">No notices at the moment.</li>`;

  const tickerItems = notices.slice(0, 5).map(n => `<span><i class="fa-solid fa-circle"></i> ${esc(n.title)}</span>`).join("");
  $("#tickerMove").innerHTML = tickerItems ? tickerItems + tickerItems : `<span>Welcome to ${esc(S.name)}, ${esc(S.campus)}</span>`;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const events = (S.events || []).filter(e => { const d = parseDate(e.date); return !d || d >= today; })
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  $("#eventList").innerHTML = events.length ? events.map(e => {
    const d = parseDate(e.date);
    return `<li><div class="e-date">${d ? `<b>${d.getDate()}</b><small>${MONTHS[d.getMonth()]}</small>` : "<b>—</b>"}</div><div><h4>${esc(e.title)}</h4>${e.place ? `<p><i class="fa-solid fa-location-dot"></i> ${esc(e.place)}</p>` : ""}</div></li>`;
  }).join("") : `<li class="empty">Upcoming events will be announced soon.</li>`;

  /* ---------- Gallery + lightbox ---------- */
  const grid = $("#galleryGrid");
  const items = S.gallery || [];
  grid.innerHTML = items.map((g, i) => `
    <figure class="g-item reveal" data-cat="${esc(g.category || "all")}" data-index="${i}">
      <button type="button" class="g-btn" aria-label="Open photo: ${esc(g.caption)}">
        <img src="${esc(safeUrl(g.src))}" alt="${esc(g.caption)}" loading="lazy">
        <span class="g-ph"><i class="fa-solid fa-camera"></i><small>Add photo</small></span>
        <figcaption>${esc(g.caption)}</figcaption>
      </button>
    </figure>`).join("");
  $$(".g-item img", grid).forEach(img => {
    const mark = () => img.closest(".g-item").classList.add("missing");
    img.addEventListener("error", mark, { once: true });
    if (img.complete && img.naturalWidth === 0) mark();
  });

  $$(".chip").forEach(chip => chip.addEventListener("click", () => {
    $$(".chip").forEach(c => c.classList.toggle("active", c === chip));
    const f = chip.dataset.filter;
    $$(".g-item", grid).forEach(it => { it.hidden = f !== "all" && it.dataset.cat !== f; });
  }));

  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbList = [], lbPos = 0, lastFocus = null;
  function openLb(index) {
    lbList = $$(".g-item", grid).filter(it => !it.hidden && !it.classList.contains("missing")).map(it => +it.dataset.index);
    lbPos = lbList.indexOf(index);
    if (lbPos < 0) return;
    lastFocus = document.activeElement;
    $("#lbPrev").hidden = $("#lbNext").hidden = lbList.length < 2;
    showLb(); lb.hidden = false; document.body.classList.add("no-scroll"); $("#lbClose").focus();
  }
  function showLb() { const g = items[lbList[lbPos]]; lbImg.src = g.src; lbImg.alt = g.caption; lbCap.textContent = g.caption; }
  function closeLb() { lb.hidden = true; document.body.classList.remove("no-scroll"); if (lastFocus) lastFocus.focus(); }
  const step = d => { lbPos = (lbPos + d + lbList.length) % lbList.length; showLb(); };
  grid.addEventListener("click", e => { const it = e.target.closest(".g-item"); if (it) openLb(+it.dataset.index); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ---------- Public disclosure (CBSE sections A to E) ---------- */
  const D = S.disclosure || {};
  const cell = v => {
    const lines = [].concat(v || []).filter(Boolean);
    return lines.length ? lines.map(esc).join("<br>") : '<span class="muted">To be updated</span>';
  };
  const infoRows = rows => rows.map(r => `<div${r.sub ? ' class="sub"' : ""}><dt>${esc(r.label)}</dt><dd>${cell(r.value)}</dd></div>`).join("");
  const docRows = docs => docs.map((d, i) => {
    const link = safeUrl(d.link);
    const icon = /\.pdf$/i.test(link) ? "fa-file-pdf" : /\.(jpe?g|png)$/i.test(link) ? "fa-file-image" : "fa-file-lines";
    return `<li><span class="d-num">${i + 1}</span><span class="d-title">${esc(d.title)}</span>${link
      ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="d-view" aria-label="View ${esc(d.title)}"><i class="fa-solid ${icon}"></i> View</a>`
      : '<span class="d-pending">To be uploaded</span>'}</li>`;
  }).join("");
  $("#generalInfo").innerHTML = infoRows([
    { label: "Name of the School", value: `${S.name}, ${S.campus}` },
    { label: "Affiliation No.", value: S.affiliationNo },
    { label: "School Code", value: S.schoolCode },
    { label: "Complete Address with Pin Code", value: D.address || S.address },
    { label: "Principal Name & Qualification", value: [P.name, P.qualification].filter(Boolean).join(", ") },
    { label: "School Email ID", value: S.email },
    { label: "Contact Details", value: S.phone }
  ]);
  $("#disclosureList").innerHTML = docRows(D.documents || []);
  $("#academicsList").innerHTML = docRows(D.academics || []);
  $("#staffInfo").innerHTML = infoRows(D.staff || []);
  $("#infraInfo").innerHTML = infoRows(D.infrastructure || []);

  /* ---------- Board results ---------- */
  $("#resultsGrid").innerHTML = Object.entries(S.results || {}).filter(([, rows]) => rows && rows.length).map(([cls, rows]) => `
      <div class="result-card">
        <h4>Results: ${esc(cls)}</h4>
        <table>
          <thead><tr><th>Year</th><th>Registered</th><th>Passed</th><th>Pass %</th></tr></thead>
          <tbody>${rows.map(r => `<tr><td>${esc(r.year)}</td><td>${esc(r.registered)}</td><td>${esc(r.passed)}</td><td><b>${esc(r.percent)}</b></td></tr>`).join("")}</tbody>
        </table>
      </div>`).join("");

  /* ---------- Map ---------- */
  const map = $("#mapFrame");
  if (map) map.src = "https://maps.google.com/maps?q=" + encodeURIComponent(S.mapQuery || S.address || "") + "&z=14&output=embed";

  /* ---------- Admission enquiry form ---------- */
  const form = $("#enquiryForm"), status = $("#formStatus");
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitHtml = submitBtn.innerHTML;
  const setStatus = (text, kind) => { status.className = "form-status" + (kind ? " " + kind : ""); status.textContent = text; };
  const callLine = S.phone ? ` or call ${S.phone}` : " or contact the school office";

  form.addEventListener("submit", async e => {
    e.preventDefault();
    setStatus("");
    if (!form.checkValidity()) {
      const bad = form.querySelector(":invalid");
      setStatus("Please fill in all required fields correctly.", "error");
      bad && bad.focus();
      return;
    }
    const d = Object.fromEntries(new FormData(form));

    // 1) Google Sheet (preferred)
    if (S.enquiryUrl) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending… <i class="fa-solid fa-spinner fa-spin"></i>';
      try {
        // URL-encoded body = "simple" request, so no CORS preflight is needed for Apps Script
        const res = await fetch(S.enquiryUrl, { method: "POST", body: new URLSearchParams(d) });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.ok) throw new Error(out.error || "Request failed");
        setStatus(`Thank you, ${d.parent}! Your enquiry has been received. The school office will contact you soon.`, "ok");
        form.reset();
      } catch (err) {
        setStatus(`Sorry, your enquiry could not be sent. Please try again${callLine}.`, "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitHtml;
      }
      return;
    }

    // 2) Fallback: open the visitor's email app
    const body = `Parent's name: ${d.parent}\nPhone: ${d.phone}\nChild's name: ${d.child}\nClass applying for: ${d.class}\n\n${d.message || ""}`;
    if (S.email) {
      window.location.href = `mailto:${S.email}?subject=${encodeURIComponent("Admission Enquiry — " + d.child + " (" + d.class + ")")}&body=${encodeURIComponent(body)}`;
      status.textContent = "Your email app has opened with the enquiry — please press Send. Thank you!";
    } else {
      status.textContent = "Thank you! Please call or visit the school office to complete your enquiry.";
    }
    status.classList.add("ok");
    form.reset();
  });

  /* ---------- Header: sticky shadow, mobile menu, dropdowns ---------- */
  const header = $("#siteHeader"), toggle = $("#menuToggle"), nav = $("#mainNav");
  const setMenu = open => {
    nav.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("no-scroll", open);
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  const isMobile = () => window.matchMedia("(max-width: 1024px)").matches;
  $$(".has-dropdown > a").forEach(a => a.addEventListener("click", e => {
    if (!isMobile()) return;
    const li = a.parentElement;
    if (!li.classList.contains("open")) { e.preventDefault(); $$(".has-dropdown").forEach(x => x.classList.toggle("open", x === li)); }
  }));
  // Any real navigation inside the mobile menu closes it
  $$(".nav-menu a").forEach(a => a.addEventListener("click", e => {
    if (!isMobile() || e.defaultPrevented) return;
    setMenu(false);
    $$(".has-dropdown").forEach(x => x.classList.remove("open"));
  }));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false); });
  document.addEventListener("click", e => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  window.addEventListener("resize", () => { if (!isMobile()) setMenu(false); });

  /* ---------- Scroll: header state, active link, back-to-top ---------- */
  const toTop = $("#backToTop");
  const sections = $$("main section[id]");
  const links = $$(".nav-menu > li > a");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 600);
    let current = "home";
    sections.forEach(s => { if (y + 140 >= s.offsetTop) current = s.id; });
    const map = { founder: "about", principal: "about", vision: "about", teachers: "about", activities: "academics", facilities: "academics", events: "notices" };
    const target = "#" + (map[current] || current);
    links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === target));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(r => io.observe(r));
  } else {
    reveals.forEach(r => r.classList.add("in"));
  }
}
})();
