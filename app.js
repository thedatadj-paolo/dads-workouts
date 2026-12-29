(() => {
  const app = document.getElementById("app");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  if (typeof WORKOUTS === "undefined") {
    app.innerHTML = `<h1>The workouts didn't load</h1><p class="lede">There is a typing mistake in workouts.js. Check for a missing quote or comma in the last thing you changed.</p>`;
    return;
  }

  document.title = SITE_TITLE;
  const opened = Date.now();
  let frame = 0, lock = null;

  const svg = (id, t = .5, label = "") =>
    `<svg class="demo" viewBox="10 -24 306 254" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${Demos.draw(id, t)}</svg>`;
  const thumb = move => { const ex = { ...move, ...(move.options || [])[0] }; return Demos.has(ex.demo) ? svg(ex.demo, Demos.still(ex.demo)) : "<i></i>"; };
  const amount = ex => {
    const what = ex.reps ? `${ex.reps}${/^[\d\s–-]+$/.test(ex.reps) ? " reps" : ""}` : ex.time || "";
    return ex.sets ? `${ex.sets} ${ex.sets == 1 ? "set" : "sets"} of ${what}` : what;
  };

  const keys = Object.keys(WORKOUTS);
  const plan = typeof PLAN === "undefined" ? { name: "", message: "" } : PLAN;
  const goal = typeof WEEKLY_GOAL === "undefined" ? 0 : WEEKLY_GOAL;
  const planId = `${plan.name}|${plan.message}`;
  const FEELS = ["Easy", "Good", "Hard", "Something hurt"];

  function week() {
    if (!goal) return "";
    const n = History.thisWeek();
    return `<div class="week"><p><strong>${n >= goal ? `${n} workout${n === 1 ? "" : "s"} this week. Goal done!` : `${n} of ${goal} workouts this week`}</strong></p><div aria-hidden="true">${Array.from({ length: goal }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div></div>`;
  }
  const times = n => n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;
  const titleOf = key => WORKOUTS[key] ? WORKOUTS[key].title : key;
  const doneCount = (key, w) => { const did = History.did(key); return w.exercises.filter(ex => did[ex.name]).length; };

  function home() {
    const last = History.recent()[0], next = History.suggest(keys);
    const now = last && last.d === (History.today(last.k) || {}).d ? last : null;
    const w = now && WORKOUTS[now.k];
    const left = w && w.exercises ? w.exercises.length - doneCount(now.k, w) : 0;
    const pick = left > 0 ? now.k : next;
    const hint = !last ? "" : left > 0 ? `You have ${left} left in <strong>${esc(w.title)}</strong> today.`
      : now ? `You did <strong>${esc(titleOf(now.k))}</strong> today. Next time, try <strong>${esc(titleOf(next))}</strong>.`
      : `You did <strong>${esc(titleOf(last.k))}</strong> ${last.d && History.when(last.d).match(/^\d|day$/) ? "" : "on "}${History.when(last.d)}. Try <strong>${esc(titleOf(next))}</strong> today.`;
    const badge = left > 0 ? "Keep going" : now ? "Next time" : "Suggested";
    app.innerHTML = `${plan.message && History.seen() !== planId ? `<div class="news"><h2>New: ${esc(plan.name)}</h2><p>${esc(plan.message)}</p><button class="btn" type="button" data-act="seen">Got it</button></div>` : ""}<div class="top-home"><div><p class="site">${esc(SITE_TITLE)}${plan.name ? `<br>${esc(plan.name)}` : ""}</p><h1>What are we doing today?</h1></div><img src="dad.webp" width="640" height="640" alt="Drawing of Dad flexing both arms"></div>
      ${hint ? `<p class="hint">${hint} Or pick any you like.</p>` : ""}
      ${week()}
      <nav class="choices">${Object.entries(WORKOUTS).map(([key, w]) => {
        const e = History.last(key);
        return `
        <a class="choice" data-session="${key}" href="#${key}"><div>${last && key === pick ? `<em>${badge}</em>` : ""}<strong>${esc(w.title)}</strong><span>${e ? `Last done ${History.when(e.d)}` : esc(w.about)}</span></div>${thumb(w.demo ? w : w.exercises[0])}</a>`;
      }).join("")}
      </nav>
      <a class="btn plain" href="#history">See what I've done</a>
      <p class="safety">Stop and tell someone if you feel chest pain, dizzy, or very short of breath.</p>`;
  }

  function history() {
    const all = History.recent();
    const tally = key => {
      const n = {};
      all.filter(e => e.k === key).forEach(e => Object.values(e.did).forEach(x => n[x] = (n[x] || 0) + 1));
      return Object.entries(n).sort((x, y) => y[1] - x[1]);
    };
    app.innerHTML = `<a class="back" href="#">Back to all workouts</a><h1>What I've done</h1>
      ${History.isSaving() ? "" : `<p class="sample">This phone isn't saving your history. Private browsing may be on.</p>`}
      ${all.length ? `
      <dl class="totals">${keys.map(k => `<div data-session="${k}"><dt>${esc(titleOf(k))}</dt><dd>${History.count(k)}</dd></div>`).join("")}</dl>
      <button class="btn" type="button" data-act="share">Send to family</button>
      <h2>Exercises</h2>
      ${keys.filter(k => History.count(k)).map(k => `<details class="tally" data-session="${k}"><summary>${esc(titleOf(k))}</summary><ul>${tally(k).map(([x, n]) => `<li><span>${esc(x)}</span><strong>${times(n)}</strong></li>`).join("")}</ul></details>`).join("")}
      <h2>Gym days</h2>
      <ol class="days">${all.map((e, i) => `<li><div><strong>${esc(titleOf(e.k))}</strong> <span>${History.when(e.d)}</span><p>${Object.values(e.did).map(esc).join(", ")}</p>${e.feel ? `<p class="felt ${e.feel === "Something hurt" ? "hurt" : ""}">${e.feel === "Something hurt" ? e.feel : `Felt ${e.feel.toLowerCase()}`}</p>` : ""}${e.p && e.p !== plan.name ? `<p>${esc(e.p)}</p>` : ""}</div><button type="button" data-act="remove" data-i="${i}" aria-label="Remove ${esc(titleOf(e.k))}, ${History.when(e.d)}">Remove</button></li>`).join("")}</ol>`
      : `<p class="lede">Nothing here yet. Tap "Done" on each exercise and it will show up here.</p>`}`;
  }

  function summary() {
    const notes = History.notes();
    return [`${SITE_TITLE}${plan.name ? `: ${plan.name}` : ""}`, ...(goal ? [`This week: ${History.thisWeek()} of ${goal}`] : []), "", ...keys.map(k => `${titleOf(k)}: ${History.count(k) ? times(History.count(k)) : "not yet"}`), "",
      ...History.recent().slice(0, 10).map(e => `${e.d.split("-").reverse().join("/")} ${titleOf(e.k)}: ${Object.values(e.did).join(", ")}${e.feel ? ` (${e.feel})` : ""}`),
      ...(notes.length ? ["", "Seat and weight notes", ...notes.map(([k, v]) => `${k}: ${v}`)] : [])].join("\n");
  }

  function routine(key, w) {
    const did = History.did(key), first = w.exercises.findIndex(ex => !did[ex.name]), begun = Object.keys(did).length > 0;
    const pickOf = ex => { const i = (ex.options || []).findIndex(o => o.name === did[ex.name]); return i > 0 ? `/${i + 1}` : ""; };
    app.innerHTML = `<a class="back" href="#">Back to all workouts</a><h1>${esc(w.title)}</h1>
      <p class="lede">${esc(w.note || w.about)}</p>
      ${w.sample ? `<p class="sample">Example only. The real workout is coming soon.</p>` : ""}
      <ol class="list">${w.exercises.map((ex, i) => `
        <li><a href="#${key}/${i + 1}${pickOf(ex)}">${thumb(ex)}<div><strong>${esc(ex.name)}</strong><span>${esc(amount({ ...ex, ...(ex.options || [])[0] }))}${(ex.options || []).length > 1 ? `<br>${ex.options.length} options` : ""}</span>${did[ex.name] ? `<b class="tick">Done: ${esc(did[ex.name])}</b>` : ""}</div></a></li>`).join("")}
      </ol>
      <div class="bar"><div>${first < 0 ? `<a class="btn" href="#${key}/done">All done</a>` : `<a class="btn" href="#${key}/${first + 1}">${begun ? "Keep going" : "Start workout"}</a>`}</div></div>`;
  }

  function freestyle(key, w) {
    const did = History.did(key);
    app.innerHTML = `<a class="back" href="#">Back to all workouts</a><h1>${esc(w.title)}</h1>
      <p class="free">${esc(w.note)}</p><h2>What did you do?</h2><p class="lede">Tap everything you did today.</p>
      <div class="ideas">${[...w.ideas, "Something else"].map(x => `<button type="button" data-act="idea" data-what="${esc(x)}" aria-pressed="${!!did[x]}">${esc(x)}</button>`).join("")}</div>
      <div class="bar"><div><a class="btn" href="#${key}/done">Finish</a></div></div>`;
  }

  // His own seat and weight for one exercise, kept on this phone.
  const mine = name => {
    const note = History.note(name);
    return note ? `<p><strong>My seat and weight:</strong> ${esc(note)}</p><button type="button" data-act="note" data-name="${esc(name)}">Change</button>`
      : `<button type="button" data-act="note" data-name="${esc(name)}">Add my seat and weight</button>`;
  };
  const noteForm = name => `<form data-name="${esc(name)}"><label for="note">My seat and weight</label><input id="note" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="Seat 4, 15 kg" value="${esc(History.note(name))}"><button type="submit">Save</button></form>`;

  function exercise(key, w, n, pick) {
    const move = w.exercises[n - 1], opts = move.options || [];
    const at = opts[pick - 1] ? pick - 1 : 0, ex = { ...move, ...opts[at] }, last = n === w.exercises.length;
    const doneToday = History.did(key)[move.name] === ex.name, onward = `#${key}/${last ? "done" : n + 1}`;
    const fact = (label, value, big) => value ? `<div class="${big ? "big" : ""} ${String(value).length > 5 ? "words" : ""}"><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "";
    const animated = !ex.image && Demos.has(ex.demo);
    app.innerHTML = `<div class="top"><a class="back" href="#${key}">See full list</a><span class="count">${n} of ${w.exercises.length}</span></div>
      <h1>${esc(move.name)}</h1>
      ${opts.length > 1 ? `<p class="ask">Pick one</p><div class="picks">${opts.map((o, i) => `<a href="#${key}/${n}/${i + 1}" data-pick ${i === at ? `aria-current="true"` : ""}>${esc(o.label || o.name)}</a>`).join("")}</div>` : ""}
      ${opts.length ? `<h2>${esc(ex.name)}</h2>` : ""}${ex.level ? `<p class="level">${esc(ex.level)}</p>` : ""}
      <dl class="dose">${fact("Sets", ex.sets, 1)}${fact("Reps", ex.reps, 1)}${fact("Time", ex.time, 1)}${fact("Weight", ex.weight)}${fact("Rest", ex.rest)}</dl>
      ${ex.setup ? `<p class="setup"><strong>Setup:</strong> ${esc(ex.setup)}</p>` : ""}
      <div class="mine">${mine(ex.name)}</div>
      <div class="stage" style="margin-top:14px">${ex.image ? `<img src="${esc(ex.image)}" alt="How to do ${esc(ex.name)}">`
        : animated ? `${svg(ex.demo, 0, "Moving diagram of " + ex.name)}<div class="under"><span class="cue"></span><button class="pause" type="button"></button></div>`
        : `<p class="none">No demo for this one yet.</p>`}</div>
      <ol class="steps">${(ex.steps || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      ${ex.tip ? `<p class="tip"><strong>Remember:</strong> ${esc(ex.tip)}</p>` : ""}
      ${ex.video ? `<a class="btn plain video" href="${esc(ex.video)}" target="_blank" rel="noopener">Watch video</a>` : ""}
      <div class="bar"><div>${doneToday
        ? `<button class="btn plain" type="button" data-act="undo" data-move="${esc(move.name)}">Undo</button><a class="btn" href="${onward}">${last ? "Finish" : "Next"}</a>`
        : `<a class="btn plain" href="${onward}">Skip</a><button class="btn" type="button" data-act="done" data-move="${esc(move.name)}" data-what="${esc(ex.name)}" data-to="${onward}">Done</button>`}</div></div>`;
    if (animated) play(ex.demo);
  }

  function play(id) {
    const el = app.querySelector(".stage .demo"), cue = app.querySelector(".cue"), btn = app.querySelector(".pause");
    let playing = true, t = 0, prev = 0;
    const show = () => { el.innerHTML = Demos.draw(id, t); const c = Demos.cue(id, t); if (cue.textContent !== c) cue.textContent = c; };
    const tick = now => {
      if (prev) t = (t + Math.min(now - prev, 100) / 1000 / Demos.secs(id)) % 1;
      prev = now; show(); frame = requestAnimationFrame(tick);
    };
    const set = on => { playing = on; btn.textContent = on ? "Pause" : "Play"; cancelAnimationFrame(frame); prev = 0; if (on) frame = requestAnimationFrame(tick); };
    btn.onclick = () => set(!playing);
    show(); set(playing);
  }

  const afterFeel = f => f === "Something hurt" ? `<p class="sample">Rest it, and don't do that exercise again until you've talked to family or your doctor.</p><button class="btn plain" type="button" data-act="share">Send to family</button>`
    : f ? `<p class="lede">Thanks, saved.</p>` : "";

  function done(key, w) {
    const did = Object.values(History.did(key)), next = History.suggest(keys);
    app.innerHTML = did.length
      ? `<div class="done"><img class="flag" src="flag.webp" width="640" height="640" alt="Drawing of a golf flag that says Dad"><h1>Well done, Dad!</h1><p class="lede">That's ${esc(w.title)} ${times(History.count(key))} so far. Have some water and take it easy.</p>
        ${week()}
        <h2>How did it feel?</h2>
        <div class="feels">${FEELS.map(f => `<button type="button" data-act="feel" data-feel="${f}" aria-pressed="${History.feel(key) === f}">${f}</button>`).join("")}</div>
        <div class="after" aria-live="polite">${afterFeel(History.feel(key))}</div>
        <ul class="did">${did.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p>Next time, try <strong>${esc(titleOf(next))}</strong>.</p><a class="btn" href="#">Back to all workouts</a></div>`
      : `<div class="done"><h1>Nothing ticked yet</h1><p class="lede">Go back and tap what you did, so it gets counted.</p><a class="btn" href="#${key}">Back to ${esc(w.title)}</a><a class="btn plain" href="#">Back to all workouts</a></div>`;
  }

  // Keep the phone screen on while following a workout, where supported.
  async function keepAwake(on) {
    try {
      if (on && (!lock || lock.released) && navigator.wakeLock) lock = await navigator.wakeLock.request("screen");
      if (!on && lock) { await lock.release(); lock = null; }
    } catch { /* not available, the phone will just sleep as normal */ }
  }

  function route(e) {
    cancelAnimationFrame(frame);
    const [key, step, pick] = location.hash.slice(1).split("/");
    const w = Object.hasOwn(WORKOUTS, key) ? WORKOUTS[key] : null, n = Number(step);
    const inExercise = !!(w && w.exercises && w.exercises[n - 1]);
    if (w) document.body.dataset.session = key; else delete document.body.dataset.session;
    if (key === "history") history(); else if (!w) home(); else if (step === "done") done(key, w); else if (w.ideas) freestyle(key, w); else if (inExercise) exercise(key, w, n, Number(pick)); else routine(key, w);
    app.classList.toggle("has-bar", !!app.querySelector(".bar"));
    keepAwake(inExercise);
    scrollTo(0, 0);
    if (e) app.focus({ preventScroll: true });
  }
  // Switching option replaces the page, so the phone's back button still goes back one step.
  app.addEventListener("click", e => {
    const a = e.target.closest("[data-pick]");
    if (a) { e.preventDefault(); location.replace(a.getAttribute("href")); }
  });
  app.addEventListener("click", async e => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const key = location.hash.slice(1).split("/")[0], { act, move, what, to } = b.dataset;
    if (act === "done") { History.mark(key, move, what, plan.name); location.hash = to; }
    if (act === "seen") { History.setSeen(planId); home(); }
    if (act === "feel") {
      const feel = b.dataset.feel;
      History.setFeel(key, feel);
      app.querySelectorAll("[data-feel]").forEach(x => x.setAttribute("aria-pressed", x.dataset.feel === feel));
      app.querySelector(".after").innerHTML = afterFeel(feel);
    }
    if (act === "note") {
      app.querySelector(".mine").innerHTML = noteForm(b.dataset.name);
      app.querySelector("#note").focus();
    }
    if (act === "undo") { History.unmark(key, move); route(); }
    if (act === "idea") {
      const on = b.getAttribute("aria-pressed") !== "true";
      on ? History.mark(key, what, what, plan.name) : History.unmark(key, what);
      b.setAttribute("aria-pressed", on);
    }
    if (act === "remove") {
      if (b.classList.contains("sure")) { History.remove(History.recent()[b.dataset.i]); history(); }
      else { b.classList.add("sure"); b.textContent = "Tap again"; }
    }
    if (act === "share") {
      try {
        if (navigator.share) await navigator.share({ text: summary() });
        else { await navigator.clipboard.writeText(summary()); b.textContent = "Copied. Paste it in a message"; }
      } catch (err) { if (err.name !== "AbortError") b.textContent = "Couldn't send from this phone"; }
    }
  });
  app.addEventListener("submit", e => {
    e.preventDefault();
    const name = e.target.dataset.name;
    History.setNote(name, app.querySelector("#note").value.trim());
    app.querySelector(".mine").innerHTML = mine(name);
  });
  addEventListener("hashchange", route);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (app.querySelector(".stage")) keepAwake(true);
    else if (!location.hash.slice(1)) {
      // Home screen apps can stay open for days, so look for a new plan after a while away.
      if (Date.now() - opened > 30 * 60e3) location.reload(); else home();
    }
  });
  route();
  if (navigator.serviceWorker) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
