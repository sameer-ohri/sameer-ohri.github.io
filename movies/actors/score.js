// Acting career ratings from awards, recalculated for whichever awards count.
// The same recipe as score.py in Sameer's Movies repo (rules in its MODEL_PLAN.md):
//   1. Every nomination earns points by tier; a win adds a bonus. Supporting
//      roles get two-thirds of the lead value.
//   2. A performance (one person in one film) counts its best honor in full,
//      the next x0.75, the next x0.75^2 ...
//   3. Era fix: each performance as a share of the best season possible that
//      film year (a lead win at every counted award that existed then, with
//      the same decay), scaled so a perfect season = 10. Partial since
//      2026-11-29: the yardstick blends that year's best season with a modern
//      one (every counted award), best^dial * modern^(1 - dial), dial =
//      data.era_dial (0.5; 1 = full era fix, the default for older data).
//   4. Career = sum of performances; peak = best 3; prime = best 10-year stretch.
// Checked against score.py for every combination of tiers (Movies/site_check.js).

function prepareHonors(data) {
  const perfHonors = data.perfs.map(() => []);
  const h = data.honors;
  for (let i = 0; i < h.length; i += 3) perfHonors[h[i]].push([h[i + 1], h[i + 2]]);
  // Lead-win value of each award (nomination + win bonus)
  const winValue = data.tiers.map(t => data.points[t][0] + data.points[t][1]);
  return { data, perfHonors, winValue };
}

// selected: one true/false per award, in data.orgs order.
// Returns careers, highest career score first.
function rateCareers(prep, selected) {
  const { data, perfHonors, winValue } = prep;
  const decay = data.decay, sup = data.supporting;

  // Best season possible each film year, among the selected awards
  const yearMaxCache = new Map();
  function bestPossible(mask) {
    if (yearMaxCache.has(mask)) return yearMaxCache.get(mask);
    const v = [];
    data.orgs.forEach((_, o) => { if (mask & (1 << o)) v.push(winValue[o]); });
    v.sort((x, y) => y - x);
    let tot = 0;
    v.forEach((x, i) => { tot += x * decay ** i; });
    yearMaxCache.set(mask, tot);
    return tot;
  }
  const lastYear = data.first_year + data.years.length - 1;
  let selMask = 0;
  selected.forEach((on, o) => { if (on) selMask |= 1 << o; });
  const dial = data.era_dial ?? 1;
  const modern = bestPossible(selMask);  // a season with every counted award
  const yardstick = mask => bestPossible(mask) ** dial * modern ** (1 - dial);

  // Performances
  const byPerson = new Map();
  data.perfs.forEach(([person, film, year, imdb, wiki], pi) => {
    const pts = [];
    let wins = 0, ownMask = 0;
    for (const [org, flags] of perfHonors[pi]) {
      if (!selected[org]) continue;
      const t = data.tiers[org], [nom, bonus] = data.points[t];
      const won = flags & 1;
      pts.push((nom + (won ? bonus : 0)) * (flags & 2 ? sup : 1));
      wins += won;
      ownMask |= 1 << org;
    }
    if (!pts.length) return;
    pts.sort((x, y) => y - x);
    let raw = 0;
    pts.forEach((x, i) => { raw += x * decay ** i; });
    // The awards that existed that film year, plus any this one got: an honor
    // can come a film year later (a later release in one country, e.g. BAFTA
    // for A Streetcar Named Desire), and a season can't beat perfect.
    const mask = (data.years[year - data.first_year] & selMask) | ownMask;
    const perf = { film, year, imdb, wiki, score: raw / yardstick(mask) * data.perfect, honors: pts.length, wins,
      allHonors: perfHonors[pi].length };  // every award, for breaking ties
    if (!byPerson.has(person)) byPerson.set(person, []);
    byPerson.get(person).push(perf);
  });

  // Careers
  const careers = [];
  for (const [person, ps] of byPerson) {
    let score = 0, honors = 0, wins = 0, best = ps[0];
    for (const p of ps) {
      score += p.score; honors += p.honors; wins += p.wins;
      // Most honored: ties on score go to more honors across all awards, then
      // the earlier film, then list order (Sameer, 2026-11-30; same as score.py)
      const tie = Math.abs(p.score - best.score) <= 1e-9;
      if ((!tie && p.score > best.score) ||
          (tie && (p.allHonors > best.allHonors || (p.allHonors === best.allHonors && p.year < best.year)))) best = p;
    }
    const bestTies = ps.filter(p => p !== best && Math.abs(p.score - best.score) <= 1e-9).length;
    const peak = ps.map(p => p.score).sort((x, y) => y - x)
      .slice(0, data.peak_performances).reduce((x, y) => x + y, 0);
    // Prime: best run of consecutive film years (earliest start wins a tie)
    const yearTot = new Map();
    for (const p of ps) yearTot.set(p.year, (yearTot.get(p.year) || 0) + p.score);
    const yrs = [...yearTot.keys()].sort((x, y) => x - y);
    let prime = -1, primeStart = null;
    for (const y0 of yrs) {
      let tot = 0;
      for (const y of yrs) if (y >= y0 && y < y0 + data.prime_years) tot += yearTot.get(y);
      if (tot > prime) { prime = tot; primeStart = y0; }
    }
    // A stretch that would run past the latest film year slides back to end
    // there (same total: those later years have no films yet).
    primeStart = Math.min(primeStart, lastYear - data.prime_years + 1);
    const [name, gender, films] = data.people[person];
    careers.push({
      person, name, gender, films, score, peak, prime,
      primeYears: `${primeStart}-${primeStart + data.prime_years - 1}`,
      bestFilm: best.film, bestYear: best.year, best: best.score, bestTies,
      performances: ps.length, honors, wins, yearTotals: yearTot, perfs: ps,
    });
  }
  careers.sort((x, y) => y.score - x.score);
  return careers;
}

if (typeof module !== "undefined") module.exports = { prepareHonors, rateCareers };
