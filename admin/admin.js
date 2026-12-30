/* =====================================================================
   Website admin for Jaypee Vidya Mandir, Tomri.
   Reads js/config.js from GitHub, lets the school edit it with forms, and
   saves everything as one commit. The host then republishes the site.
   ===================================================================== */
(function () {
  "use strict";
  if (window.top !== window.self) return;          // never run inside another page

  const REPO = "jaypeevidhyamandir-arch/JVMT-Web", BRANCH = "main", CONFIG = "js/config.js";
  const API = `https://api.github.com/repos/${REPO}`;
  const KEY = "jvm-admin-key";
  const MB = 1024 * 1024;
  const $ = s => document.querySelector(s);
  const clone = o => JSON.parse(JSON.stringify(o));
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k in n && k !== "list") n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...kids.filter(k => k != null));
    return n;
  };
  const button = (text, cls, onclick) => el("button", { type: "button", className: cls, textContent: text, onclick });

  let token = "", data = null, original = null, configSha = "", tab = "notices", busy = false;
  const uploads = new Map();        // path → { blob, url } for files chosen in this session
  const open = new Set();           // list items that are expanded

  /* ---------- What can be edited ---------- */
  const T = (key, label, more = {}) => ({ key, label, type: "text", ...more });
  const CATS = [["campus", "Campus"], ["academics", "Academics"], ["sports", "Sports"], ["events", "Events"]];
  const docList = (path, title) => ({
    path, title, noun: "document", blank: () => ({ title: "", link: "" }),
    name: i => i.title, note: i => i.link ? "" : "No file yet",
    fields: [T("title", "Title", { need: true, full: true }), T("link", "File or link", { type: "link", full: true })]
  });
  const factList = (path, title, hint) => ({
    path, title, hint, fixed: true, name: i => i.label, note: i => [].concat(i.value).join(", ") || "To be updated",
    fields: [T("value", "Value", { type: "lines", full: true, hint: "Leave empty to show “To be updated”." })]
  });
  const resultList = cls => ({
    path: "results." + cls, title: cls, noun: "year", blank: () => ({ year: "", registered: "", passed: "", percent: "" }),
    name: i => i.year, note: i => `${i.passed} of ${i.registered} passed, ${i.percent}`,
    fields: [T("year", "Year", { need: true, placeholder: "2025-26" }), T("percent", "Pass percentage", { need: true, placeholder: "100%" }),
      T("registered", "Students registered", { type: "number", need: true }), T("passed", "Students passed", { type: "number", need: true })]
  });
  const TABS = [
    { id: "notices", label: "Notices", intro: "Shown on the notice board. The newest date comes first, and a notice shows a “New” badge for 14 days.", parts: [{
      path: "notices", title: "Notices", noun: "notice", blank: () => ({ date: today(), title: "", tag: "General", link: "" }),
      name: i => i.title, note: i => [i.tag, niceDate(i.date)].filter(Boolean).join(" · "),
      fields: [T("title", "Notice", { need: true, full: true }), T("date", "Date (optional)", { type: "date" }),
        T("tag", "Category", { type: "select", options: ["General", "Admissions", "Academics", "Fees", "Careers", "Holiday", "Exams"].map(x => [x, x]) }),
        T("link", "File or link (optional)", { type: "link", full: true })] }] },
    { id: "events", label: "Events", intro: "Events disappear from the website by themselves after their date.", parts: [{
      path: "events", title: "Upcoming events", noun: "event", blank: () => ({ date: today(), title: "", place: "School Campus" }),
      name: i => i.title, note: i => [niceDate(i.date), i.date && i.date < today() ? "over, not shown" : "", i.place].filter(Boolean).join(" · "),
      fields: [T("title", "Event", { need: true, full: true }), T("date", "Date", { type: "date", need: true }), T("place", "Place")] }] },
    { id: "gallery", label: "Gallery", intro: "Photos appear on the website in this order.", parts: [{
      path: "gallery", title: "Photos", noun: "photo", photos: { key: "src", folder: "gallery", make: src => ({ src, caption: "", category: "events" }) },
      thumb: i => i.src, name: i => i.caption, note: i => (CATS.find(c => c[0] === i.category) || [])[1] || "",
      fields: [T("src", "Photo", { type: "image", folder: "gallery", need: true, full: true }), T("caption", "Caption", { need: true }), T("category", "Category", { type: "select", options: CATS })] }] },
    { id: "teachers", label: "Teachers", intro: "The cards appear in this order.", parts: [{
      path: "teachers", title: "Teachers and staff", noun: "teacher", face: true, blank: () => ({ name: "", role: "", qualification: "", photo: "" }),
      thumb: i => i.photo, name: i => i.name, note: i => i.role,
      fields: [T("photo", "Photo", { type: "image", folder: "teachers", face: true, full: true }), T("name", "Name", { need: true, placeholder: "Mrs. …" }), T("role", "Designation", { need: true, placeholder: "PGT Physics" }), T("qualification", "Qualification", { full: true })] }] },
    { id: "covers", label: "Cover photos", intro: "The large photos at the top of the page and in the About section.", parts: [
      { path: "heroImages", title: "Cover photos", noun: "photo", plain: true, photos: { folder: "hero", make: src => src, size: 1920 }, thumb: i => i, name: (i, n) => `Cover photo ${n + 1}`, note: () => "" },
      { path: "aboutImages", title: "About section photos", noun: "photo", plain: true, photos: { folder: "hero", make: src => src }, thumb: i => i, name: (i, n) => `About photo ${n + 1}`, note: () => "" },
      { path: "", title: "Speed", fields: [T("heroInterval", "Seconds each photo stays", { type: "number", min: 2, need: true })] }] },
    { id: "principal", label: "Principal", intro: "The principal's message section.", parts: [{ path: "principal", title: "Principal", fields: [
      T("photo", "Photo", { type: "image", folder: "principal", face: true, full: true }), T("name", "Name", { need: true }), T("qualification", "Qualification (shown in the disclosure)"),
      T("message", "Message", { type: "paras", full: true, tall: true, hint: "Leave one empty line between paragraphs." })] }] },
    { id: "school", label: "School details", intro: "Contact details used across the website. An empty field is hidden.", parts: [
      { path: "", title: "Contact", fields: [T("phone", "Phone", { need: true }), T("phone2", "Second phone"), T("email", "Email", { need: true }), T("officeHours", "Office hours"), T("timings", "School timings", { full: true }), T("address", "Address", { full: true, need: true })] },
      { path: "", title: "School", fields: [T("classes", "Classes"), T("established", "Established"), T("affiliationNo", "CBSE affiliation number"), T("schoolCode", "School code")] },
      { path: "social", title: "Social media", fields: [T("facebook", "Facebook link", { url: true }), T("instagram", "Instagram link", { url: true }), T("youtube", "YouTube link", { url: true })] },
      { path: "", title: "Admission enquiry form", fields: [T("enquiryUrl", "Google Sheet web app link", { url: true, full: true, hint: "Until this is filled, the form opens the parent's email app." })] },
      { path: "stats", title: "Key numbers", fixed: true, name: i => i.label, note: i => i.value, fields: [T("label", "Label", { need: true }), T("value", "Number", { hint: "Leave empty to hide it." })] }] },
    { id: "results", label: "Results", intro: "CBSE board results, newest year first.", parts: [resultList("Class X"), resultList("Class XII")] },
    { id: "disclosure", label: "Disclosure", intro: "CBSE Mandatory Public Disclosure.", parts: [
      { path: "disclosure", title: "Section A: address", fields: [T("address", "Complete address with pin code", { full: true })] },
      docList("disclosure.documents", "Section B: documents"), docList("disclosure.academics", "Section C: academics"),
      factList("disclosure.staff", "Section D: staff"), factList("disclosure.infrastructure", "Section E: infrastructure", "")] }
  ];

  /* ---------- Small helpers ---------- */
  function today() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function niceDate(d) { return d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""; }
  const get = path => path ? path.split(".").reduce((o, k) => o && o[k], data) : data;
  const changed = () => JSON.stringify(data) !== JSON.stringify(original);
  const goodLink = v => /^(https?:\/\/\S+|#[\w-]+|assets\/\S+)$/i.test(v);
  const strings = o => typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(strings) : [];

  let toastTimer;
  function toast(text, kind = "", action) {
    const t = $("#toast");
    t.className = "toast " + kind;
    t.replaceChildren(el("span", { textContent: text }));
    if (action) t.append(button(action.label, "", () => { t.hidden = true; action.run(); }));
    else if (kind === "fail") t.append(button("Close", "", () => { t.hidden = true; }));
    t.hidden = false;
    clearTimeout(toastTimer);
    if (kind !== "fail") toastTimer = setTimeout(() => { t.hidden = true; }, 7000);
  }

  function photo(path, cls) {
    const img = el("img", { className: cls, alt: "", loading: "lazy" });
    if (!path) return el("span", { className: cls });
    const up = uploads.get(path);
    // A just-published photo may not be on the site yet, so fall back to GitHub's copy.
    img.onerror = () => { img.onerror = null; img.src = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${path}`; };
    img.src = up ? up.url : /^https?:/.test(path) ? path : "../" + path;
    return img;
  }

  /* ---------- Files ---------- */
  const slug = name => name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  let serial = 0;
  function keep(blob, folder, name, ext) {
    const path = `assets/${folder}/${slug(name)}-${Date.now().toString(36)}${(serial++).toString(36)}.${ext}`;
    uploads.set(path, { blob, url: URL.createObjectURL(blob) });
    return path;
  }
  async function addPhoto(file, folder, max = 1600) {
    let bmp;
    try { bmp = await createImageBitmap(file); }
    catch { throw new Error(`“${file.name}” could not be opened. Please use a JPG or PNG photo.`); }
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .84));
    if (!blob) throw new Error(`“${file.name}” could not be prepared.`);
    return keep(blob, folder, file.name, "jpg");
  }
  async function addDoc(file) {
    if (/^image\//.test(file.type)) return addPhoto(file, "docs", 2200);
    if (!/\.pdf$/i.test(file.name)) throw new Error("Please choose a PDF or a photo.");
    if (file.size > 15 * MB) throw new Error(`“${file.name}” is larger than 15 MB. Please use a smaller PDF.`);
    if (await file.slice(0, 5).text() !== "%PDF-") throw new Error(`“${file.name}” is not a valid PDF.`);
    return keep(file, "docs", file.name, "pdf");
  }
  function choose(accept, multiple, use) {
    const input = el("input", { type: "file", accept, multiple });
    input.onchange = async () => {
      const files = [...input.files];
      if (!files.length) return;
      toast(files.length > 1 ? `Preparing ${files.length} files…` : "Preparing the file…");
      try { await use(files); $("#toast").hidden = true; } catch (e) { toast(e.message, "fail"); }
      draw();
    };
    input.click();
  }

  /* ---------- Forms ---------- */
  let ids = 0;
  function field(obj, f) {
    const id = "f" + ids++, box = el("div", { className: "field" + (f.full ? " full" : "") });
    box.append(el(f.type === "image" ? "div" : "label", f.type === "image" ? { className: "label", textContent: f.label } : { htmlFor: id, textContent: f.label }));
    const set = v => { obj[f.key] = v; box.classList.remove("bad"); touched(); };
    const val = obj[f.key] ?? "";
    let input;
    if (f.type === "image") {
      box.append(el("div", { className: "pic" }, photo(val, f.face ? "face" : ""), el("div", { className: "pic-actions" },
        button(val ? "Change photo" : "Add photo", "btn", () => choose("image/*", false, async ([file]) => { obj[f.key] = await addPhoto(file, f.folder, f.face ? 900 : 1600); })),
        val && !f.need ? button("Remove photo", "btn danger", () => { obj[f.key] = ""; draw(); }) : null)));
    } else if (f.type === "select") {
      const options = f.options.some(o => o[0] === val) || !val ? f.options : [[val, val], ...f.options];
      input = el("select", { id }, ...options.map(([v, t]) => el("option", { value: v, textContent: t })));
      input.value = val; input.onchange = () => { set(input.value); };
      box.append(input);
    } else if (f.type === "lines" || f.type === "paras") {
      const paras = f.type === "paras", many = Array.isArray(val);
      input = el("textarea", { id, value: many ? val.join(paras ? "\n\n" : "\n") : val, rows: paras ? 14 : many ? val.length + 1 : 2 });
      input.oninput = () => {
        const parts = input.value.split(paras ? /\n\s*\n/ : "\n").map(s => s.trim()).filter(Boolean);
        set(paras ? parts : parts.length > 1 ? parts : parts[0] || "");
      };
      box.append(input);
    } else {
      input = el("input", { id, type: f.type === "link" ? "text" : f.type, value: val, placeholder: f.placeholder || (f.type === "link" ? "https://…" : "") });
      if (f.type === "number") input.min = f.min || 0;
      input.oninput = () => set(f.type === "number" ? (input.value === "" ? "" : +input.value) : input.value.trim());
      if (f.type === "link") box.append(el("div", { className: "link-row" }, input,
        button("Upload file", "btn", () => choose("application/pdf,image/*", false, async ([file]) => { obj[f.key] = await addDoc(file); }))));
      else box.append(input);
    }
    if (f.hint) box.append(el("p", { className: "hint", textContent: f.hint }));
    return box;
  }

  function listPart(p) {
    const list = get(p.path), rows = el("div", { className: "rows" });
    const move = (from, to) => { list.splice(to, 0, list.splice(from, 1)[0]); draw(); };
    list.forEach((item, i) => {
      const title = () => p.name(item, i) || `New ${p.noun || "item"}`;
      const b = el("b", { textContent: title() }), note = el("span", { textContent: p.note(item) });
      const text = el("span", { className: "row-text" }, b, note);
      const thumb = p.thumb ? photo(p.thumb(item), "thumb" + (p.face ? " face" : "")) : null;
      const row = el("div", { className: "row" });
      const head = p.plain ? el("div", { className: "row-open" }, thumb, text)
        : el("button", { type: "button", className: "row-open", ariaExpanded: String(open.has(item)), onclick: () => { open.has(item) ? open.delete(item) : open.add(item); draw(); } }, thumb, text);
      const tool = (label, name, cls, off, run) => el("button", { type: "button", className: "tool " + cls, textContent: label, title: name, ariaLabel: `${name}: ${title()}`, disabled: off, onclick: run });
      const tools = el("div", { className: "tools" });
      if (!p.plain) tools.append(tool(open.has(item) ? "Close" : "Edit", "Edit", "", false, () => head.click()));
      if (!p.fixed) tools.append(
        tool("Top", "Move to the top", "", i === 0, () => move(i, 0)),
        tool("↑", "Move up", "", i === 0, () => move(i, i - 1)),
        tool("↓", "Move down", "", i === list.length - 1, () => move(i, i + 1)),
        tool("Delete", "Delete", "danger", false, () => {
          list.splice(i, 1); draw();
          toast(`Deleted “${title()}”.`, "", { label: "Undo", run: () => { list.splice(i, 0, item); draw(); } });
        }));
      row.append(el("div", { className: "row-head" }, head, tools));
      if (!p.plain && open.has(item)) {
        const body = el("div", { className: "row-body fields" }, ...p.fields.map(f => field(item, f)));
        const sync = () => { b.textContent = title(); note.textContent = p.note(item); };
        body.addEventListener("input", sync); body.addEventListener("change", sync);
        row.append(body);
      }
      rows.append(row);
    });
    let add = null;
    if (p.photos) add = button("Add photos", "btn primary", () => choose("image/*", true, async files => {
      const made = [], failed = [];
      for (const file of files) {
        try { const it = p.photos.make(await addPhoto(file, p.photos.folder, p.photos.size)); made.push(it); if (!p.plain) open.add(it); }
        catch (e) { failed.push(e.message); }
      }
      p.plain ? list.push(...made) : list.unshift(...made);
      if (failed.length) throw new Error(failed.join(" "));
    }));
    else if (p.blank) add = button(`Add ${p.noun}`, "btn primary", () => {
      const it = p.blank(); open.add(it);
      p.path === "teachers" || p.path.startsWith("disclosure") ? list.push(it) : list.unshift(it);
      draw();
      const at = $("#panel").querySelectorAll(".part")[TABS.find(t => t.id === tab).parts.indexOf(p)].querySelectorAll(".row")[list.indexOf(it)];
      at.scrollIntoView({ block: "center" });
      const first = at.querySelector("input"); if (first) first.focus({ preventScroll: true });
    });
    return [add, rows];
  }

  function draw() {
    const t = TABS.find(x => x.id === tab), y = window.scrollY;
    $("#tabs").replaceChildren(...TABS.map(x => {
      const b = button(x.label, "", () => { tab = x.id; draw(); window.scrollTo(0, 0); });
      if (x === t) b.setAttribute("aria-current", "page");
      return b;
    }));
    const strip = $("#tabs"), cur = strip.querySelector("[aria-current]");
    strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
    $("#panel").replaceChildren(el("h1", { textContent: t.label }), el("p", { className: "intro", textContent: t.intro }), ...t.parts.map(p => {
      const isList = Array.isArray(get(p.path));
      const [add, body] = isList ? listPart(p) : [null, el("div", { className: "sheet fields" }, ...p.fields.map(f => field(get(p.path), f)))];
      const count = isList && !p.fixed ? ` (${get(p.path).length})` : "";
      return el("section", { className: "part" }, el("div", { className: "part-head" }, el("div", {}, el("h2", { textContent: p.title + count })), add), body);
    }));
    window.scrollTo(0, y);
    touched();
  }

  function touched() {
    const c = changed();
    $("#bar").hidden = !c;
    $("#barText").textContent = busy ? "Publishing…" : token ? "You have changes that are not on the website yet." : "Preview only. Sign in to publish changes.";
    $("#publish").textContent = token ? "Publish" : "Sign in";
    $("#publish").disabled = $("#discard").disabled = busy;
    $("#state").textContent = token ? "Signed in" : "Looking around, not signed in";
    $("#signOut").textContent = token ? "Sign out" : "Sign in";
  }

  /* ---------- Check before publishing ---------- */
  // An item that was added but never filled in should not stop everything else.
  function dropBlank() {
    let n = 0;
    for (const t of TABS) for (const p of t.parts) {
      if (!p.blank) continue;
      const list = get(p.path), empty = JSON.stringify(p.blank());
      for (let i = list.length - 1; i >= 0; i--) if (JSON.stringify(list[i]) === empty) { list.splice(i, 1); n++; }
    }
    if (n) draw();
  }
  function firstProblem() {
    for (const t of TABS) for (const p of t.parts) {
      if (p.plain) continue;
      const target = get(p.path), items = Array.isArray(target) ? target : [target];
      for (const item of items) for (const f of p.fields) {
        const v = item[f.key];
        let why = "";
        if (f.need && String(v ?? "").trim() === "") why = "is empty";
        else if (f.type === "link" && v && !goodLink(v)) why = "must start with https://";
        else if (f.url && v && !/^https:\/\/\S+$/i.test(v)) why = "must start with https://";
        else if (f.min && +v < f.min) why = `must be at least ${f.min}`;
        else if (f.key === "passed" && +v > +item.registered) why = "is more than students registered";
        if (why) return { t, p, item, f, text: `${t.label}: “${f.label}” ${why}.` };
      }
    }
    return null;
  }
  function showProblem(x) {
    tab = x.t.id; open.add(x.item); draw();
    const part = $("#panel").querySelectorAll(".part")[x.t.parts.indexOf(x.p)], list = get(x.p.path);
    const scope = Array.isArray(list) ? part.querySelectorAll(".row")[list.indexOf(x.item)] : part;
    const box = scope.querySelectorAll(".field")[x.p.fields.indexOf(x.f)];
    box.classList.add("bad"); box.scrollIntoView({ block: "center" });
    const i = box.querySelector("input, select, textarea, button"); if (i) i.focus({ preventScroll: true });
    toast(`Not published yet. ${x.text} Fill it in or delete that item, then press Publish again.`, "fail");
  }

  /* ---------- GitHub ---------- */
  class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
  async function api(path, body, method) {
    let res;
    try {
      res = await fetch(API + path, {
        method: method || (body ? "POST" : "GET"), cache: "no-store",
        headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(token && { Authorization: "Bearer " + token }) },
        body: body && JSON.stringify(body)
      });
    } catch { throw new ApiError(0, "No internet connection, or GitHub could not be reached. Your changes are still here."); }
    if (res.ok) return res.json();
    const info = await res.json().catch(() => ({}));
    throw new ApiError(res.status, {
      401: "The access key is wrong or has expired. Please sign in with a new one.",
      403: "This access key is not allowed to change the website. It needs “Contents: Read and write” for JVMT-Web.",
      404: "This access key cannot open the website's files. Check that JVMT-Web was selected."
    }[res.status] || `GitHub could not save this (${res.status} ${info.message || ""}). Your changes are still here.`);
  }
  const bytesToB64 = blob => new Promise((ok, no) => {
    const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(blob);
  });
  function parse(text) {
    const at = text.indexOf("const SCHOOL = ");
    return JSON.parse(text.slice(at + 15, text.lastIndexOf("}") + 1));
  }
  const HEAD = `/* School content for the whole website.
   This file is written by the admin panel (/admin/). If you edit it by hand,
   keep it valid JSON: double quotes, no comments inside, no comma after the last item. */
`;
  async function load() {
    let text;
    if (token) {
      const f = await api(`/contents/${CONFIG}?ref=${BRANCH}`);
      configSha = f.sha;
      text = new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g, "")), c => c.charCodeAt(0)));
    } else text = await (await fetch("../" + CONFIG, { cache: "no-store" })).text();
    data = parse(text); original = clone(data);
  }

  async function publish() {
    dropBlank();
    if (!changed()) return toast("There is nothing new to publish.");
    const bad = firstProblem();
    if (bad) return showProblem(bad);
    busy = true; touched();
    document.body.inert = true;
    try {
      const head = (await api(`/git/ref/heads/${BRANCH}`)).object.sha;
      const now = await api(`/contents/${CONFIG}?ref=${head}`);
      if (now.sha !== configSha) throw new Error("Someone else changed the website after you opened this page. Note down your changes, reload the page and enter them again.");
      const base = (await api(`/git/commits/${head}`)).tree.sha;
      const used = new Set(strings(data)), tree = [], sent = [];
      for (const [path, u] of uploads) {
        if (u.done || !used.has(path)) continue;
        $("#barText").textContent = `Uploading file ${sent.length + 1}…`;
        const b = await api("/git/blobs", { content: await bytesToB64(u.blob), encoding: "base64" });
        tree.push({ path, mode: "100644", type: "blob", sha: b.sha }); sent.push(u);
      }
      tree.push(...await removals(used, base));
      const text = HEAD + "const SCHOOL = " + JSON.stringify(data, null, 2) + ";\n";
      const cfg = await api("/git/blobs", { content: text, encoding: "utf-8" });
      tree.push({ path: CONFIG, mode: "100644", type: "blob", sha: cfg.sha });
      const names = TABS.filter(t => t.parts.some(p => p.path ? JSON.stringify(get(p.path)) !== JSON.stringify(p.path.split(".").reduce((o, k) => o && o[k], original))
        : p.fields.some(f => data[f.key] !== original[f.key]))).map(t => t.label);
      const newTree = await api("/git/trees", { base_tree: base, tree });
      const commit = await api("/git/commits", { message: `Update from admin panel: ${names.join(", ") || "content"}`, tree: newTree.sha, parents: [head] });
      await api(`/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false }, "PATCH");
      sent.forEach(u => { u.done = true; });
      configSha = cfg.sha; original = clone(data);
      toast("Published. The website will update in about 1 to 5 minutes.", "done");
    } catch (e) { toast(e.message || "Could not publish. Your changes are still here.", "fail"); }
    finally { busy = false; document.body.inert = false; touched(); }
  }

  // Files the school removed in this edit are deleted too, unless the page itself still uses them.
  async function removals(used, base) {
    const gone = [...new Set(strings(original))].filter(p => /^assets\//.test(p) && !used.has(p));
    if (!gone.length) return [];
    let page;
    try {
      const got = await Promise.all(["../index.html", "../css/style.css"].map(u => fetch(u)));
      if (got.some(r => !r.ok)) return [];
      page = (await Promise.all(got.map(r => r.text()))).join("\n");
    } catch { return []; }
    const files = new Set((await api(`/git/trees/${base}?recursive=1`)).tree.map(x => x.path));
    return gone.filter(p => files.has(p) && !page.includes(p)).map(path => ({ path, mode: "100644", type: "blob", sha: null }));
  }

  /* ---------- Sign in and out ---------- */
  const store = where => { try { return window[where]; } catch { return null; } };
  function forget() { ["localStorage", "sessionStorage"].forEach(w => store(w) && store(w).removeItem(KEY)); token = ""; }
  function showLogin(message = "") {
    $("#app").hidden = true; $("#login").hidden = false; $("#loginError").textContent = message; $("#token").focus();
  }
  async function enter(keepWork) {
    if (keepWork) {                                 // signed in after trying things out: keep the edits
      const mine = data, was = JSON.stringify(original);
      await load();
      if (JSON.stringify(original) === was) data = mine;
      else toast("The website had newer content, so it was loaded again. Please redo your changes.", "fail");
    } else await load();
    $("#login").hidden = true; $("#app").hidden = false; draw();
  }
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const key = $("#token").value.trim(), go = e.submitter || $("#loginForm button[type=submit]");
    if (!/^[\x21-\x7e]+$/.test(key)) return showLogin("Please paste your access key.");
    token = key; go.disabled = true; $("#loginError").textContent = "";
    try {
      const repo = await api("");
      if (!repo.permissions || !repo.permissions.push) throw new Error("This key's account cannot change the website. Create the key with the jaypeevidhyamandir-arch account.");
      await enter(data && changed());
      const s = store($("#remember").checked ? "localStorage" : "sessionStorage");
      if (s) s.setItem(KEY, key);
      $("#token").value = "";
    } catch (err) { token = ""; showLogin(err.message); }
    finally { go.disabled = false; }
  });
  $("#lookAround").addEventListener("click", async () => {
    token = "";
    try { if (data) { $("#login").hidden = true; $("#app").hidden = false; draw(); } else await enter(); }
    catch { showLogin("The website content could not be loaded. Please try again."); }
  });
  $("#signOut").addEventListener("click", () => {
    if (token && changed() && !confirm("Sign out and lose the changes you have not published?")) return;
    if (token) { forget(); data = original = null; uploads.clear(); open.clear(); }
    showLogin();
  });
  $("#publish").addEventListener("click", () => token ? publish() : showLogin());
  $("#discard").addEventListener("click", () => {
    if (!confirm("Discard all changes that are not published?")) return;
    data = clone(original); open.clear(); draw();
  });
  window.addEventListener("beforeunload", e => { if (data && changed()) e.preventDefault(); });

  (async () => {
    token = ["sessionStorage", "localStorage"].map(w => store(w) && store(w).getItem(KEY)).find(Boolean) || "";
    if (!token) return showLogin();
    try { await enter(); } catch (e) { if (e.status === 401) forget(); token = ""; showLogin(e.message); }
  })();
})();
