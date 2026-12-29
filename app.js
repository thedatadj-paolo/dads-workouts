(() => {
  const app = document.getElementById("app");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  if (typeof WORKOUTS === "undefined") {
    app.innerHTML = `<h1>The workouts didn't load</h1><p class="lede">There is a typing mistake in workouts.js. Check for a missing quote or comma in the last thing you changed.</p>`;
    return;
  }

  document.title = SITE_TITLE;
  let frame = 0, lock = null;

  const svg = (id, t = .5, label = "") =>
    `<svg class="demo" viewBox="10 -24 306 254" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${Demos.draw(id, t)}</svg>`;
  const thumb = move => { const ex = { ...move, ...(move.options || [])[0] }; return Demos.has(ex.demo) ? svg(ex.demo, Demos.still(ex.demo)) : "<i></i>"; };
  const amount = ex => {
    const what = ex.reps ? `${ex.reps}${/^[\d\s–-]+$/.test(ex.reps) ? " reps" : ""}` : ex.time || "";
    return ex.sets ? `${ex.sets} ${ex.sets == 1 ? "set" : "sets"} of ${what}` : what;
  };

  function home() {
    app.innerHTML = `<p class="site">${esc(SITE_TITLE)}</p><h1>What are we doing today?</h1>
      <nav class="choices">${Object.entries(WORKOUTS).map(([key, w]) => `
        <a class="choice" data-session="${key}" href="#${key}"><div><strong>${esc(w.title)}</strong><span>${esc(w.about)}</span></div>${thumb(w.demo ? w : w.exercises[0])}</a>`).join("")}
      </nav>
      <p class="safety">Stop and tell someone if you feel chest pain, dizzy, or very short of breath.</p>`;
  }

  function routine(key, w) {
    app.innerHTML = `<a class="back" href="#">Back to all workouts</a><h1>${esc(w.title)}</h1>
      <p class="lede">${esc(w.note || w.about)}</p>
      ${w.sample ? `<p class="sample">Example only. The real workout is coming soon.</p>` : ""}
      <ol class="list">${w.exercises.map((ex, i) => `
        <li><a href="#${key}/${i + 1}">${thumb(ex)}<div><strong>${esc(ex.name)}</strong><span>${esc(amount({ ...ex, ...(ex.options || [])[0] }))}${(ex.options || []).length > 1 ? `<br>${ex.options.length} options` : ""}</span></div></a></li>`).join("")}
      </ol>
      <div class="bar"><div><a class="btn" href="#${key}/1">Start workout</a></div></div>`;
  }

  function freestyle(w) {
    app.innerHTML = `<a class="back" href="#">Back to all workouts</a><h1>${esc(w.title)}</h1>
      <p class="free">${esc(w.note)}</p><h2>Some ideas</h2>
      <ul class="ideas">${w.ideas.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  }

  function exercise(key, w, n, pick) {
    const move = w.exercises[n - 1], opts = move.options || [];
    const at = opts[pick - 1] ? pick - 1 : 0, ex = { ...move, ...opts[at] }, last = n === w.exercises.length;
    const fact = (label, value, big) => value ? `<div class="${big ? "big" : ""} ${String(value).length > 5 ? "words" : ""}"><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "";
    const animated = !ex.image && Demos.has(ex.demo);
    app.innerHTML = `<div class="top"><a class="back" href="#${key}">See full list</a><span class="count">${n} of ${w.exercises.length}</span></div>
      <h1>${esc(move.name)}</h1>
      ${opts.length > 1 ? `<p class="ask">Pick one</p><div class="picks">${opts.map((o, i) => `<a href="#${key}/${n}/${i + 1}" data-pick ${i === at ? `aria-current="true"` : ""}>${esc(o.label || o.name)}</a>`).join("")}</div>` : ""}
      ${opts.length ? `<h2>${esc(ex.name)}</h2>` : ""}${ex.level ? `<p class="level">${esc(ex.level)}</p>` : ""}
      <dl class="dose">${fact("Sets", ex.sets, 1)}${fact("Reps", ex.reps, 1)}${fact("Time", ex.time, 1)}${fact("Weight", ex.weight)}${fact("Rest", ex.rest)}</dl>
      <div class="stage" style="margin-top:18px">${ex.image ? `<img src="${esc(ex.image)}" alt="How to do ${esc(ex.name)}">`
        : animated ? `${svg(ex.demo, 0, "Moving diagram of " + ex.name)}<div class="under"><span class="cue"></span><button class="pause" type="button"></button></div>`
        : `<p class="none">No demo for this one yet.</p>`}</div>
      <ol class="steps">${(ex.steps || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      ${ex.tip ? `<p class="tip"><strong>Remember:</strong> ${esc(ex.tip)}</p>` : ""}
      ${ex.video ? `<a class="btn plain video" href="${esc(ex.video)}" target="_blank" rel="noopener">Watch video</a>` : ""}
      <div class="bar"><div>${n > 1 ? `<a class="btn plain" href="#${key}/${n - 1}">Previous</a>` : ""}<a class="btn" href="#${key}/${last ? "done" : n + 1}">${last ? "Finish" : "Next"}</a></div></div>`;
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

  function done(w) {
    app.innerHTML = `<div class="done"><h1>Well done, Dad!</h1><p class="lede">${esc(w.title)} is finished. Have some water and take it easy.</p><a class="btn" href="#">Back to all workouts</a></div>`;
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
    if (!w) home(); else if (w.ideas) freestyle(w); else if (step === "done") done(w); else if (inExercise) exercise(key, w, n, Number(pick)); else routine(key, w);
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
  addEventListener("hashchange", route);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && app.querySelector(".stage")) keepAwake(true); });
  route();
})();
