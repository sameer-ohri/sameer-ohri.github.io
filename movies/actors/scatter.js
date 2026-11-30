// Shared by the scatter pages: career total up, one measure across (X), one
// dot per person. Top 100 by career by default (follows Actors / Actresses /
// Both), "Show everyone" for all; a name on hover or tap (nearest dot);
// clicking a dot opens that person's two charts (charts.js) under the scatter.
// Needs score.js, charts.js, scatter.css and the page's markup (#chart, #tip,
// #person, #who, #everyone, #wrap, #updated).
//   scatterPage({ key: "peak", label: "Peak (three most honored performances)",
//                 tip: c => `Peak ${c.peak.toFixed(1)}` })

function scatterPage(X) {
  const DATA_URL = "../data/honors.json";
  const TOP = 100;  // dots shown unless "Show everyone" is on
  const WHO = { actors: "M", actresses: "F" };
  const NS = "http://www.w3.org/2000/svg";

  let data, careers = [], who = "both", everyone = false, picked = null;
  let dots = [];  // what's drawn: { c, x, y } in chart pixels

  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const fmt = x => x.toFixed(1);
  const careerOf = person => careers.find(c => c.person === person);
  const genderClass = g => (g === "M" || g === "F" ? g : "O");

  // A round step for gridlines: about `n` lines across the range
  function niceStep(max, n) {
    const raw = max / n, p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw);
  }

  function shownCareers() {
    const list = who === "both" ? careers : careers.filter(c => c.gender === WHO[who]);
    return everyone ? list : list.slice(0, TOP);  // careers come highest first
  }

  function draw() {
    const svg = document.getElementById("chart");
    const list = shownCareers();
    const W = document.getElementById("wrap").clientWidth - 16;
    const H = Math.round(Math.min(560, Math.max(320, W * 0.7)));
    const m = { top: 10, right: 12, bottom: 40, left: 44 };
    const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
    // Axes start at zero, so distances read honestly; a little headroom at the top
    // One scale for Actors, Actresses, Both and Show everyone (Sameer,
    // 2026-11-29), so dots don't move when the buttons change: fitted to
    // everyone. Career's top is the actresses' (Streep).
    const xMax = Math.max(...careers.map(c => c[X.key])) * 1.04;
    const yMax = Math.max(...careers.map(c => c.score)) * 1.04;
    const sx = v => m.left + v / xMax * iw, sy = v => m.top + ih - v / yMax * ih;

    let g = `<g class="grid">`, ax = `<g class="axis">`;
    const xs = niceStep(xMax, W < 500 ? 5 : 8), ys = niceStep(yMax, 6);
    for (let v = 0; v <= xMax; v += xs) {
      g += `<line x1="${sx(v)}" x2="${sx(v)}" y1="${m.top}" y2="${m.top + ih}"/>`;
      ax += `<text x="${sx(v)}" y="${m.top + ih + 15}" text-anchor="middle">${v}</text>`;
    }
    for (let v = 0; v <= yMax; v += ys) {
      g += `<line x1="${m.left}" x2="${m.left + iw}" y1="${sy(v)}" y2="${sy(v)}"/>`;
      ax += `<text x="${m.left - 6}" y="${sy(v) + 4}" text-anchor="end">${v}</text>`;
    }
    g += `</g>`;
    ax += `<text class="axis-title" x="${m.left + iw / 2}" y="${H - 4}" text-anchor="middle">${X.label}</text>`;
    ax += `<text class="axis-title" transform="translate(12 ${m.top + ih / 2}) rotate(-90)" text-anchor="middle">Career total</text></g>`;

    // Biggest careers drawn last, so they sit on top
    const r = everyone ? 3.5 : 5.5;
    dots = [...list].reverse().map(c => ({ c, x: sx(c[X.key]), y: sy(c.score) }));
    let d = "";
    for (const { c, x, y } of dots)
      d += `<circle class="dot ${genderClass(c.gender)}${c.person === picked ? " picked" : ""}" data-person="${c.person}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.classList.toggle("everyone", everyone);
    svg.innerHTML = g + ax + d;
    hideTip();
  }

  // The dot nearest the pointer (within reach), so small dots are easy to hit
  function nearest(e) {
    const svg = document.getElementById("chart"), box = svg.getBoundingClientRect();
    const scale = svg.viewBox.baseVal.width / box.width;
    const px = (e.clientX - box.left) * scale, py = (e.clientY - box.top) * scale;
    const reach = (e.pointerType === "touch" ? 22 : 14) * scale;
    let best = null, bd = reach * reach;
    for (const dot of dots) {
      const dd = (dot.x - px) ** 2 + (dot.y - py) ** 2;
      if (dd <= bd) { bd = dd; best = dot; }
    }
    return best;
  }

  function showTip(dot) {
    const tip = document.getElementById("tip"), svg = document.getElementById("chart");
    svg.querySelectorAll(".dot.hover").forEach(el => el.classList.remove("hover"));
    const el = svg.querySelector(`.dot[data-person="${dot.c.person}"]`);
    el.classList.add("hover");
    el.parentNode.appendChild(el);  // bring to the front
    tip.innerHTML = `<b>${esc(dot.c.name)}</b><br><span class="nums">Career ${fmt(dot.c.score)} · ${X.tip(dot.c)}</span>`;
    tip.hidden = false;
    // Above the dot, kept inside the chart box
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const wrapW = document.getElementById("wrap").clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = 8 + dot.x * scale, y = 8 + dot.y * scale;
    tip.style.left = Math.max(4, Math.min(wrapW - tw - 4, x - tw / 2)) + "px";
    tip.style.top = (y - th - 10 < 0 ? y + 12 : y - th - 10) + "px";
  }
  function hideTip() {
    document.getElementById("tip").hidden = true;
    document.querySelectorAll("#chart .dot.hover").forEach(el => el.classList.remove("hover"));
  }

  // Click a dot: that person's two charts open under the scatter (again: close)
  function pick(person) {
    picked = picked === person ? null : person;
    document.querySelectorAll("#chart .dot.picked").forEach(el => el.classList.remove("picked"));
    const box = document.getElementById("person");
    const c = picked === null ? null : careerOf(picked);
    if (!c) { picked = null; box.hidden = true; box.innerHTML = ""; return; }
    document.querySelector(`#chart .dot[data-person="${picked}"]`)?.classList.add("picked");
    box.innerHTML = `<h2>${esc(c.name)}</h2><p class="nums">Career ${fmt(c.score)} · Peak ${fmt(c.peak)} · Prime ${fmt(c.prime)}</p>`
      + PersonCharts.html(c, data);
    box.hidden = false;
  }

  const svg = document.getElementById("chart");
  svg.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;  // phones: the tap shows the name
    const dot = nearest(e);
    dot ? showTip(dot) : hideTip();
    svg.style.cursor = dot ? "pointer" : "";
  });
  svg.addEventListener("pointerleave", hideTip);
  svg.addEventListener("click", e => {
    const dot = nearest(e);
    if (!dot) { hideTip(); return; }
    showTip(dot);
    pick(dot.c.person);
  });
  PersonCharts.attachTips(document.getElementById("person"), careerOf);

  document.getElementById("who").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || b.dataset.who === who) return;
    who = b.dataset.who;
    document.querySelectorAll("#who button").forEach(x => x.setAttribute("aria-pressed", x.dataset.who === who));
    draw();
  });
  document.getElementById("everyone").addEventListener("click", e => {
    everyone = !everyone;
    e.currentTarget.setAttribute("aria-pressed", everyone);
    draw();
  });
  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(draw, 150); });

  fetch(DATA_URL, { cache: "no-cache" }).then(r => r.json()).then(d => {
    data = d;
    careers = rateCareers(prepareHonors(data), data.orgs.map(() => true));
    const [y, mo, day] = data.updated.split("-").map(Number);
    document.getElementById("updated").textContent = "Updated " +
      new Date(y, mo - 1, day).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + ".";
    draw();
  }).catch(() => {
    document.getElementById("wrap").innerHTML = `<p class="empty-line">Couldn&rsquo;t load the chart. Try refreshing.</p>`;
  });
}
