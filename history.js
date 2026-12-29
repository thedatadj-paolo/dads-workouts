/* Remembers what Dad did. Saved only in this phone's browser, never sent anywhere.
   One entry per workout per day: { d: "2026-12-29", k: "upper", t: 1798, did: { "Row": "Seated Cable Row" } } */
const History = (() => {
  const KEY = "dads-workouts-history";
  let log = [], saving = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) log = saved.filter(e => e && e.d && e.k && e.did);
  } catch { /* unreadable or blocked: start empty */ }

  const day = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(log)); saving = true; } catch { saving = false; } };
  const today = key => log.find(e => e.k === key && e.d === day());
  const recent = () => [...log].sort((a, b) => b.d.localeCompare(a.d) || b.t - a.t);

  return {
    today, recent,
    isSaving: () => saving,
    did: key => (today(key) || { did: {} }).did,
    mark(key, move, what) {
      let e = today(key);
      if (!e) log.push(e = { d: day(), k: key, did: {} });
      e.did[move] = what; e.t = Date.now(); save();
    },
    unmark(key, move) {
      const e = today(key);
      if (!e) return;
      delete e.did[move];
      if (!Object.keys(e.did).length) log.splice(log.indexOf(e), 1);
      save();
    },
    remove(entry) { log = log.filter(e => e !== entry); save(); },
    count: key => log.filter(e => e.k === key).length,
    last: key => recent().find(e => e.k === key),
    // Suggest whichever workout was done longest ago. Never done counts as longest.
    suggest(keys) {
      const order = recent().map(e => e.k), age = k => { const i = order.indexOf(k); return i < 0 ? Infinity : i; };
      return keys.reduce((best, k) => age(k) > age(best) ? k : best);
    },
    when(d) {
      const [y, m, n] = d.split("-").map(Number), then = new Date(y, m - 1, n), now = new Date();
      const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - then) / 864e5);
      return days === 0 ? "today" : days === 1 ? "yesterday" : days > 1 && days < 7 ? `${days} days ago`
        : then.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
    },
  };
})();
