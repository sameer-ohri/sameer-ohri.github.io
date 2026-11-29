// One person's two charts, shared by the ratings page and Peak vs. Career:
//   1. Points by performance: one horizontal bar per film, most points first,
//      labeled "3 wins / 4 noms" (noms include the wins). Titles link to IMDb.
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
    let out = `<p class="chart-title">Points by performance</p><div class="perf-chart">`;
    for (const p of ps) {
      const film = esc(title(p.film));
      // The title links to the film's IMDb page when it's matched (film_links.py)
      const name = p.imdb ? `<a href="https://www.imdb.com/title/tt${String(p.imdb).padStart(7, "0")}/" target="_blank" rel="noopener">${film}</a>` : film;
      out += `<div class="perf-film" title="${film} (${p.year})"><i>${name}</i> <span class="yr">(${p.year})</span></div>
        <div class="perf-track"><div class="perf-bar" style="width:calc((100% - var(--lab)) * ${(p.score / top).toFixed(4)})"></div>
        <span class="perf-val">${fmt(p.score)}</span><span class="perf-wn">${plural(p.wins, "win")} / ${plural(p.honors, "nom")}</span></div>`;
    }
    out += `</div>`;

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

  // Call once for the element the charts are drawn inside.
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
    });
  }

  return { html, attachTips };
})();
