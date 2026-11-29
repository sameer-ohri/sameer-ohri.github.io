// One person's two charts, shared by the ratings page and Peak vs. Career:
//   1. Points by performance: one horizontal bar per film, most points first,
//      labeled "3 wins / 4 noms" (noms include the wins). Click a film (title or
//      bar) for a small box: Wikipedia · IMDb.
//   2. Points by year: vertical bars across the whole film career (IMDb's
//      first to latest film, any credit), empty years shown. Hover or tap a
//      year to list its films.
// Needs charts.css. `c` is one career from rateCareers() (score.js).

const PersonCharts = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  // Drop an original-language title in parentheses at the end
  const title = t => t.replace(/ \([^)]*\)$/, "");
  const fmt = x => x.toFixed(1);
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  function html(c, data) {
    const ps = [...c.perfs].sort((a, b) => b.score - a.score || a.year - b.year);
    const top = ps[0].score;
    let out = `<p class="chart-title">Points by performance</p><div class="perf-chart" data-person="${c.person}">`;
    ps.forEach((p, i) => {
      const film = esc(title(p.film));
      const ln = links(p) ? ` data-i="${i}"` : "";
      out += `<div class="perf-film${ln ? " has-links" : ""}"${ln} title="${film} (${p.year})"><i>${film}</i> <span class="yr">(${p.year})</span></div>
        <div class="perf-track${ln ? " has-links" : ""}"${ln}><div class="perf-bar" style="width:calc((100% - var(--lab)) * ${(p.score / top).toFixed(4)})"></div>
        <span class="perf-val">${fmt(p.score)}</span><span class="perf-wn">${plural(p.wins, "win")} / ${plural(p.honors, "nom")}</span></div>`;
    });
    out += `<div class="film-links" hidden></div></div>`;

    const [, , , firstFilm, lastFilm] = data.people[c.person];
    const honored = [...c.yearTotals.keys()];
    const y0 = Math.min(firstFilm ?? Infinity, ...honored), y1 = Math.max(lastFilm ?? -Infinity, ...honored);
    const max = Math.max(...c.yearTotals.values()), n = y1 - y0 + 1;
    out += `<p class="chart-title">Points by year</p><div class="years-chart" data-person="${c.person}">`;
    for (let y = y0; y <= y1; y++) {
      const v = c.yearTotals.get(y) || 0;
      out += v ? `<div class="year-col" data-year="${y}"><div class="year-bar" style="height:${(v / max * 100).toFixed(1)}%"></div></div>`
        : `<div class="year-col"></div>`;
    }
    // Year labels: every 10 years (every 20 for long careers on phones)
    const step = n > 60 && innerWidth < 600 ? 20 : 10;
    out += `<div class="year-tip" hidden></div></div><div class="year-axis">`;
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step)
      out += `<span style="left:${((y - y0 + 0.5) / n * 100).toFixed(2)}%">${y}</span>`;
    return out + `</div>`;
  }

  // A film's links: Wikipedia first (Sameer's pick), then IMDb; only the ones
  // it has. Wikipedia article from the awards tables, IMDb from film_links.py.
  function links(p) {
    const out = [];
    if (p.wiki != null) {
      const base = p.film;
      const article = p.wiki === 0 ? base : p.wiki === 1 ? `${base} (film)`
        : p.wiki === 2 ? `${base} (${p.year} film)` : p.wiki;
      out.push(["Wikipedia", "https://en.wikipedia.org/wiki/" + encodeURIComponent(article.replace(/ /g, "_"))]);
    }
    if (p.imdb) out.push(["IMDb", `https://www.imdb.com/title/tt${String(p.imdb).padStart(7, "0")}/`]);
    return out.length ? out : null;
  }
  // The films in chart order, as html() drew them
  const ordered = c => [...c.perfs].sort((a, b) => b.score - a.score || a.year - b.year);

  // Click a film: the box opens under its row (click it again, or anywhere
  // else, to close)
  function toggleLinks(cell, careerOf) {
    const chart = cell.closest(".perf-chart"), box = chart.querySelector(".film-links");
    const i = cell.dataset.i;
    if (!box.hidden && box.dataset.i === i) { closeLinks(); return; }
    closeLinks();
    const p = ordered(careerOf(Number(chart.dataset.person)))[Number(i)];
    box.innerHTML = links(p).map(([name, url]) =>
      `<a href="${esc(url)}" target="_blank" rel="noopener">${name}</a>`).join(`<span class="sep">&middot;</span>`);
    box.dataset.i = i;
    box.hidden = false;
    chart.querySelectorAll(`[data-i="${i}"]`).forEach(x => x.classList.add("on"));
    const row = chart.querySelector(`.perf-film[data-i="${i}"]`);
    box.style.left = row.offsetLeft + "px";
    box.style.top = row.offsetTop + row.offsetHeight + 2 + "px";
  }
  function closeLinks() {
    document.querySelectorAll(".film-links:not([hidden])").forEach(b => { b.hidden = true; });
    document.querySelectorAll(".perf-chart .on").forEach(x => x.classList.remove("on"));
  }
  document.addEventListener("click", e => {
    if (!e.target.closest(".film-links, .perf-chart .has-links")) closeLinks();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeLinks(); });

  // Year chart tips: hover (or tap) a year to list its films,
  // "Sophie's Choice (1982) 9.4". careerOf(person) finds the career shown.
  function showYear(col, careerOf) {
    const chart = col.closest(".years-chart"), tip = chart.querySelector(".year-tip");
    chart.querySelectorAll(".year-col.on").forEach(x => x.classList.remove("on"));
    const c = careerOf(Number(chart.dataset.person)), y = Number(col.dataset.year);
    if (!c || !y) { tip.hidden = true; return; }
    col.classList.add("on");
    tip.innerHTML = c.perfs.filter(p => p.year === y).sort((a, b) => b.score - a.score)
      .map(p => `<div><i>${esc(title(p.film))}</i> (${y}) <b>${fmt(p.score)}</b></div>`).join("");
    tip.hidden = false;
    // Just above the bar, centered on it, kept inside the chart's width
    const w = chart.clientWidth, tw = tip.offsetWidth;
    const mid = col.offsetLeft + col.offsetWidth / 2;
    tip.style.left = Math.max(0, Math.min(w - tw, mid - tw / 2)) + "px";
    tip.style.top = col.querySelector(".year-bar").offsetTop - tip.offsetHeight - 6 + "px";
  }

  // Call once for the element the charts are drawn inside: year tips and the
  // film links box.
  function attachTips(container, careerOf) {
    container.addEventListener("mouseover", e => {
      const col = e.target.closest(".year-col");
      if (col) showYear(col, careerOf);
    });
    container.addEventListener("mouseout", e => {
      const chart = e.target.closest(".years-chart");
      if (!chart || chart.contains(e.relatedTarget)) return;
      chart.querySelector(".year-tip").hidden = true;
      chart.querySelectorAll(".year-col.on").forEach(x => x.classList.remove("on"));
    });
    container.addEventListener("click", e => {
      const col = e.target.closest(".year-col");
      if (col) showYear(col, careerOf);
      const film = e.target.closest(".perf-chart .has-links");
      if (film) toggleLinks(film, careerOf);
    });
  }

  return { html, attachTips };
})();
