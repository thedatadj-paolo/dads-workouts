/* Remembers what Dad did. Saved only in this phone's browser, never sent anywhere.
   One entry per workout per day: { d: "2026-12-29", k: "upper", t: 1798, did: { "Row": "Seated Cable Row" } } */
const History = (() => {
  const KEY = "dads-workouts-history", NOTES = "dads-workouts-notes", SEEN = "dads-workouts-plan-seen";
  let log = [], saving = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) log = saved.filter(e => e && e.d && e.k && e.did);
  } catch { /* unreadable or blocked: start empty */ }

  let notes = {}, seen = "";
  try { notes = JSON.parse(localStorage.getItem(NOTES)) || {}; seen = localStorage.getItem(SEEN) || ""; } catch { /* start empty */ }
  const put = (key, value) => { try { localStorage.setItem(key, value); saving = true; } catch { saving = false; } };

  const day = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  const save = () => put(KEY, JSON.stringify(log));
  const today = key => log.find(e => e.k === key && e.d === day());
  const recent = () => [...log].sort((a, b) => b.d.localeCompare(a.d) || b.t - a.t);

  return {
    today, recent,
    isSaving: () => saving,
    did: key => (today(key) || { did: {} }).did,
    note: name => notes[name] || "",
    notes: () => Object.entries(notes),
    setNote(name, text) { if (text) notes[name] = text; else delete notes[name]; put(NOTES, JSON.stringify(notes)); },
    seen: () => seen,
    setSeen(id) { seen = id; put(SEEN, id); },
    feel: key => (today(key) || {}).feel || "",
    setFeel(key, feel) { const e = today(key); if (e) { e.feel = feel; save(); } },
    // Workouts since Monday.
    thisWeek() {
      const now = new Date(), monday = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7));
      return log.filter(e => e.d >= monday).length;
    },
    mark(key, move, what, plan) {
      let e = today(key);
      if (!e) log.push(e = { d: day(), k: key, did: {} });
      e.did[move] = what; e.t = Date.now(); if (plan) e.p = plan; save();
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
