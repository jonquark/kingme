// KingMe distractor generator.
// KingMeOptions.for(question, monarchs, mode) -> array of 4 option strings, one of
// which is the correct answer. Kept separate from the quiz engine so the strategy
// can be made harder/smarter over time without touching app.js.
//
// Modes:
//   "easy"  - distractors are other real values from the dataset
//   "hard"  - year questions get near-miss years around the answer; house questions
//             get real English royal houses that are not in the current dataset
//   "mixed" - union of the two pools
const KingMeOptions = (function () {
  "use strict";

  // Real alternative house names not used in the dataset (e.g. the Angevin dynasty
  // is another name for the Plantagenets), with the year that dynasty first reigned.
  var EXTRA_HOUSES = ["Anjou"];
  var EXTRA_HOUSE_YEARS = { "Anjou": 1154 };

  // Offsets used for plausible-but-wrong years.
  var NEAR_OFFSETS = [1, 2, 3, 5, 8, 10, 15, 20, 25, 40, 50];
  var MIN_YEAR = 800; // nothing plausible before Alfred
  var OPTION_COUNT = 4;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function unique(arr) {
    var seen = {};
    return arr.filter(function (x) {
      if (seen[x]) return false;
      seen[x] = true;
      return true;
    });
  }

  function yearOf(m, type) {
    if (type === "born") return m.born.year;
    if (type === "died") return m.died ? m.died.year : null; // living monarchs
    if (type === "reignStart") return m.reign.start;
    if (type === "reignEnd") return m.reign.end; // null while reign ongoing
    return null;
  }

  function nearMissYears(expected) {
    var cands = [];
    NEAR_OFFSETS.forEach(function (d) {
      if (expected - d >= MIN_YEAR) cands.push(expected - d);
      cands.push(expected + d);
    });
    return unique(cands);
  }

  function poolYears(type, monarchs, exclude) {
    return unique(monarchs
      .map(function (m) { return yearOf(m, type); })
      .filter(function (y) { return y !== null && y !== exclude; }));
  }

  function yearDistractors(q, monarchs, mode) {
    var expected = q.expected;
    var pool = poolYears(q.type, monarchs, expected);
    var near = nearMissYears(expected).filter(function (y) { return y !== expected; });
    var cands;
    if (mode === "easy") cands = pool;
    else if (mode === "hard") cands = near;
    else cands = unique(pool.concat(near));
    var out = shuffle(cands).slice(0, OPTION_COUNT - 1);
    // Safety net for a very small dataset: pad with generic offsets.
    var pad = 100;
    while (out.length < OPTION_COUNT - 1) {
      var y = expected + (out.length % 2 === 0 ? pad : -pad);
      pad += 37;
      if (y >= MIN_YEAR && y !== expected && out.indexOf(y) === -1) out.push(y);
    }
    return out;
  }

  function houseDistractors(q, monarchs, mode) {
    var expected = q.expected;
    var inDataset = shuffle(unique(monarchs
      .map(function (m) { return m.house; })
      .filter(function (h) { return h !== expected; })));
    var extra = shuffle(EXTRA_HOUSES.filter(function (h) { return h !== expected; }));
    var primary, secondary;
    if (mode === "hard") { primary = extra; secondary = inDataset; }
    else if (mode === "easy") { primary = inDataset; secondary = extra; }
    else { primary = shuffle(unique(inDataset.concat(extra))); secondary = []; }
    // unique() keeps first occurrences, so primary candidates win and secondary
    // only fills any remaining slots (small datasets with few distinct houses).
    return unique(primary.concat(secondary)).slice(0, OPTION_COUNT - 1);
  }

  // Year each house first reigned in England (for ordering house options).
  function firstReignYear(house, monarchs) {
    var years = monarchs
      .filter(function (m) { return m.house === house; })
      .map(function (m) { return m.reign.start; });
    if (years.length > 0) return Math.min.apply(null, years);
    return EXTRA_HOUSE_YEARS[house] != null ? EXTRA_HOUSE_YEARS[house] : Infinity;
  }

  // Fixed display order: numeric options ascending; houses by first reign year
  // (alphabetical tie-break).
  function sortOptions(q, options, monarchs) {
    if (q.type === "house") {
      return options.slice().sort(function (a, b) {
        var ya = firstReignYear(a, monarchs), yb = firstReignYear(b, monarchs);
        if (ya !== yb) return ya - yb;
        return a < b ? -1 : a > b ? 1 : 0;
      });
    }
    return options.slice().sort(function (a, b) { return Number(a) - Number(b); });
  }

  function forQuestion(q, monarchs, mode) {
    var distractors = q.type === "house"
      ? houseDistractors(q, monarchs, mode)
      : yearDistractors(q, monarchs, mode);
    var options = distractors.map(String).concat([String(q.expected)]);
    return sortOptions(q, options, monarchs);
  }

  return { for: forQuestion, OPTION_COUNT: OPTION_COUNT };
})();
