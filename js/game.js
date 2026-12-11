/* game.js — Word Builder English game logic. Words live in js/words.js. */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const LEVELS = window.LEVELS;
  const PER_ROUND = window.WORDS_PER_ROUND || 5;
  const START_UNLOCKED = Math.min(window.START_UNLOCKED || 1, LEVELS.length);
  const RANDOM_PLAY = window.RANDOM_PLAY || { len: [3, 4, 5], extras: 1 };
  // Only well-formed words (lowercase a–z with a picture) make it into the game.
  const WORDS = (window.WORDS || []).filter(w => w && /^[a-z]{2,8}$/.test(w.word) && w.picture);
  const RECENT_MAX = 25;      // remember this many recent words, to avoid repeats
  const STORE_KEY = "wordBuilderEnglish.progress";
  const TILE_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
  const TITLE_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
  const PRAISE = ["Great job!", "You did it!", "Super!", "Awesome!", "Well done!", "Yay!"];
  // Said when a letter goes in the wrong box. They never give the answer away.
  const TRY_AGAIN = ["Hmm, not that one. Try again!", "Oops! Try another letter!", "Almost! Try again!"];
  // Said when he taps 💡. {pos} = first / middle / last…, {L} = the letter.
  const HINTS = ["Hmm… maybe the {pos} letter is {L}?", "Could the {pos} letter be {L}?", "I think the {pos} letter might be {L}!"];
  const EXTRA_LETTERS = "abcdefghjklmnoprstuvwz";
  // Letters that look or sound like each other, for "tricky" levels.
  const LOOKALIKE = {
    a: "eo", b: "dpq", c: "eko", d: "bpq", e: "ac", f: "tv", g: "jqy", h: "nk", i: "jl", j: "gi",
    k: "hx", l: "it", m: "nw", n: "mhu", o: "ac", p: "bdq", q: "pg", r: "nw", s: "zc", t: "fl",
    u: "nv", v: "uwy", w: "mv", x: "kz", y: "gv", z: "sx",
  };

  // ---------- Saved progress ----------
  function loadProgress() {
    try {
      const p = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      const unlocked = Math.min(Math.max(p.unlocked | 0, START_UNLOCKED, 1), LEVELS.length);
      return {
        unlocked,                                                    // highest open level
        best: Math.min(Math.max(p.best | 0, 0), LEVELS.length),      // highest level won
        stars: Math.max(p.stars | 0, 0),
        recent: Array.isArray(p.recent) ? p.recent.slice(-RECENT_MAX) : [],
      };
    } catch (_) { return { unlocked: START_UNLOCKED, best: 0, stars: 0, recent: [] }; }
  }
  let progress = loadProgress();
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (_) {}
  }

  // ---------- Helpers ----------
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // Every timer and spoken sequence belongs to the current "run". Leaving a
  // screen bumps runId, which quietly cancels everything that was pending.
  let runId = 0;
  const timers = new Set();
  function later(ms) {
    const my = runId;
    return new Promise(res => {
      const id = setTimeout(() => { timers.delete(id); res(my === runId); }, ms);
      timers.add(id);
    });
  }
  // Wait, and also hold while the "Go home?" question is open.
  async function pause(ms) {
    if (!(await later(ms))) return false;
    while (window.HomeExit && HomeExit.isOpen()) { if (!(await later(200))) return false; }
    return true;
  }
  function stopEverything() {
    runId++;
    timers.forEach(clearTimeout); timers.clear();
    cancelDrag();
    Sound.stopAll();
    $("fx").innerHTML = "";
  }

  // ---------- Screens ----------
  let screen = "menu";
  function show(name) {
    screen = name;
    ["menu", "game", "reward"].forEach(s => { $(s).hidden = s !== name; });
    HomeExit.show({ home: name !== "menu", exit: true });
  }

  function goMenu() {
    stopEverything();
    renderMenu();
    show("menu");
  }

  HomeExit.init({
    onHome: goMenu,
    onPlayAgain: goMenu,
    onStop: stopEverything,
    speak: text => Sound.say(text, { clip: text === "Go home?" ? "go-home" : text.indexOf("Bye") === 0 ? "bye" : undefined }),
  });

  // ---------- Main menu ----------
  const TITLE = "Word Builder English";
  $("titleText").innerHTML = TITLE.split(" ").map(w =>
    "<span>" + w.split("").map((ch, i) => `<span style="color:${TITLE_COLORS[(i + w.length) % TITLE_COLORS.length]}">${ch}</span>`).join("") + "</span>"
  ).join(" ");

  function renderMenu() {
    $("totalStars").textContent = progress.stars;
    const box = $("levels");
    box.innerHTML = "";
    const next = playLevel();
    LEVELS.forEach((_, i) => {
      const n = i + 1, open = n <= progress.unlocked;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "level " + (open ? "open" : "locked") + (n <= progress.best ? " won" : "") + (n === next ? " newest" : "");
      b.style.setProperty("--hue", Math.round(n * 360 / LEVELS.length));
      b.dataset.level = n;
      b.setAttribute("aria-label", "Level " + n + (open ? "" : ", locked"));
      b.innerHTML = `<span class="num">${n}</span><span class="icon">${open ? "⭐" : "🔒"}</span>`;
      box.appendChild(b);
    });
  }

  let greeted = false;
  // iOS only allows sound after a tap; the first tap anywhere turns it on.
  document.addEventListener("pointerdown", () => Sound.unlock(), true);
  document.addEventListener("touchend", () => Sound.unlock(), true);
  document.addEventListener("click", e => {
    Sound.unlock();
    if (!greeted && screen === "menu" && !e.target.closest(".hx-bar, .hx-overlay")) {
      greeted = true;
      Sound.say(TITLE + "!", { clip: "title" });
    }
  }, true);

  $("title").addEventListener("click", () => { if (greeted) Sound.say(TITLE + "!", { clip: "title" }); });
  $("starCount").addEventListener("click", () => {
    Sound.say(progress.stars === 1 ? "You have one star!" : `You have ${progress.stars} stars!`, { queue: true });
  });
  // ▶️ Play goes to the first level he hasn't won yet.
  function playLevel() { return Math.min(progress.best + 1, progress.unlocked, LEVELS.length); }
  $("play").addEventListener("click", () => startRound(playLevel() - 1));
  $("random").addEventListener("click", startRandom);
  $("levels").addEventListener("click", e => {
    const b = e.target.closest(".level");
    if (!b) return;
    const n = +b.dataset.level;
    if (n <= progress.unlocked) { startRound(n - 1); return; }
    b.classList.remove("nope"); void b.offsetWidth; b.classList.add("nope");
    const u = progress.unlocked;
    Sound.say(n === u + 1 ? `Level ${n} is locked. Finish level ${u} to open it!`
                          : `Level ${n} is locked. Finish level ${u} to open the next one!`, { queue: true });
  });

  // ---------- A round of 5 words ----------
  let round = null;   // { level (-1 = random play), cfg, words, idx, stars }
  let word = null;    // { entry, letters, filled, wrong, hints, busy }

  // Words for one round, picked at random. Words seen recently (also on
  // earlier visits) are used only when there aren't enough fresh ones.
  function pickWords(cfg, count) {
    let pool = WORDS.filter(w => (cfg.len || [3]).indexOf(w.word.length) >= 0);
    if (!pool.length) pool = WORDS;
    const recent = progress.recent;
    const fresh = shuffle(pool.filter(w => recent.indexOf(w.word) < 0));
    const seen = pool.filter(w => recent.indexOf(w.word) >= 0)
      .sort((a, b) => recent.indexOf(a.word) - recent.indexOf(b.word));   // oldest first
    let list = fresh.concat(seen);
    while (list.length < count) list = list.concat(shuffle(pool));
    const chosen = shuffle(list.slice(0, count));
    progress.recent = recent.filter(w => !chosen.some(c => c.word === w))
      .concat(chosen.map(c => c.word)).slice(-RECENT_MAX);
    saveProgress();
    return chosen;
  }

  function beginRound(level, cfg, badge) {
    stopEverything();
    Sound.unlock();
    round = { level, cfg, words: pickWords(cfg, PER_ROUND), idx: 0, stars: 0 };
    $("levelBadge").textContent = badge;
    renderProgress();
    show("game");
    loadWord(true);
  }
  function startRound(levelIndex) { beginRound(levelIndex, LEVELS[levelIndex], "⭐ " + (levelIndex + 1)); }
  function startRandom() { beginRound(-1, RANDOM_PLAY, "🎲"); }

  function renderProgress(justGot) {
    const p = $("progress");
    p.innerHTML = "";
    for (let i = 0; i < round.words.length; i++) {
      const s = document.createElement("span");
      if (i < round.stars) { s.className = "got"; s.textContent = "⭐"; if (i !== justGot) s.style.animation = "none"; }
      p.appendChild(s);
    }
  }

  function trayLetters(entry, cfg) {
    const letters = entry.word.split("");
    const notInWord = l => letters.indexOf(l) < 0;
    let pool = [];
    if (cfg.tricky) {   // look-alikes of the word's own letters first
      letters.forEach(l => (LOOKALIKE[l] || "").split("").forEach(x => { if (notInWord(x) && pool.indexOf(x) < 0) pool.push(x); }));
      pool = shuffle(pool);
    }
    shuffle(EXTRA_LETTERS.split("")).forEach(x => { if (notInWord(x) && pool.indexOf(x) < 0) pool.push(x); });
    const extras = pool.slice(0, cfg.extras || 0);
    const all = letters.concat(extras);
    let mixed = shuffle(all);
    for (let tries = 0; tries < 10 && mixed.join("") === all.join(""); tries++) mixed = shuffle(all);
    return mixed;
  }

  function loadWord(first) {
    const entry = round.words[round.idx];
    const letters = entry.word.split("");
    word = { entry, letters, filled: letters.map(() => false), wrong: letters.map(() => 0), hints: letters.map(() => 0), busy: false };
    $("hint").classList.remove("nudge");

    const pic = $("picture");
    pic.textContent = round.cfg.listen ? "❓" : entry.picture;   // listen-only: picture shows when spelled
    pic.classList.toggle("mystery", !!round.cfg.listen);
    pic.classList.remove("enter", "jump"); void pic.offsetWidth; pic.classList.add("enter");

    const slots = $("slots");
    slots.innerHTML = "";
    letters.forEach((l, i) => {
      const s = document.createElement("div");
      s.className = "slot";
      s.dataset.i = i;
      slots.appendChild(s);
    });

    const tray = $("tray");
    tray.innerHTML = "";
    trayLetters(entry, round.cfg).forEach((l, i) => {
      const t = document.createElement("div");
      t.className = "tile";
      t.dataset.letter = l;
      t.textContent = l;
      t.style.background = TILE_COLORS[i % TILE_COLORS.length];
      tray.appendChild(t);
    });

    if (first) Sound.say("Let's spell!", { queue: true, clip: "lets-spell" });
    Sound.sayWord(entry, { queue: true });
  }

  // Bounce a button so he can see his tap worked, even before the voice starts.
  function boing(el) { el.classList.remove("tapped"); void el.offsetWidth; el.classList.add("tapped"); }
  ["picture", "hear", "hint"].forEach(id => $(id).addEventListener("pointerdown", e => boing(e.currentTarget)));

  const sayCurrentWord = () => { if (word) Sound.sayWord(word.entry); };
  $("picture").addEventListener("click", sayCurrentWord);
  $("hear").addEventListener("click", sayCurrentWord);

  // ---------- Drag and tap (Pointer Events: finger, Pencil or mouse) ----------
  let drag = null;
  const slotEls = () => Array.from($("slots").children);

  function slotAt(x, y) {
    let best = -1, bestDist = Infinity;
    slotEls().forEach((s, i) => {
      const r = s.getBoundingClientRect(), pad = 30;
      if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return;
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }

  function moveGhost(g, x, y, w, h, scale) {
    g.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) scale(${scale})`;
  }

  $("tray").addEventListener("pointerdown", e => {
    const tile = e.target.closest(".tile");
    if (!tile || tile.classList.contains("used") || drag || !word || word.busy) return;
    e.preventDefault();
    const r = tile.getBoundingClientRect();
    const ghost = tile.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.style.width = r.width + "px";
    ghost.style.height = r.height + "px";
    document.body.appendChild(ghost);
    tile.classList.add("lifted");
    tile.classList.remove("bounce");
    drag = { tile, ghost, id: e.pointerId, sx: e.clientX, sy: e.clientY, w: r.width, h: r.height, moved: false, hover: -1 };
    moveGhost(ghost, e.clientX, e.clientY, r.width, r.height, 1.12);
  });

  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 12) drag.moved = true;
    moveGhost(drag.ghost, e.clientX, e.clientY, drag.w, drag.h, 1.12);
    const over = drag.moved ? slotAt(e.clientX, e.clientY) : -1;
    if (over !== drag.hover) {
      slotEls().forEach((s, i) => s.classList.toggle("hover", i === over && !word.filled[i]));
      drag.hover = over;
    }
  });

  window.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    slotEls().forEach(s => s.classList.remove("hover"));
    // A tap fills the next empty box; a drag goes where it was dropped.
    const target = d.moved ? slotAt(e.clientX, e.clientY) : word.filled.indexOf(false);
    if (target < 0 || word.filled[target]) { flyBack(d, false); return; }
    tryPlace(d, target);
  });
  window.addEventListener("pointercancel", e => {
    if (drag && e.pointerId === drag.id) { const d = drag; drag = null; slotEls().forEach(s => s.classList.remove("hover")); flyBack(d, false); }
  });

  function cancelDrag() {
    if (!drag) return;
    drag.ghost.remove();
    drag.tile.classList.remove("lifted");
    drag = null;
  }

  function flyTo(d, el) {
    const r = el.getBoundingClientRect();
    const g = d.ghost;
    g.classList.add("flying");
    moveGhost(g, r.left + r.width / 2, r.top + r.height / 2, d.w, d.h, r.width / d.w);
    return new Promise(res => setTimeout(() => { g.remove(); res(); }, 290));
  }

  function flyBack(d, bounce) {
    flyTo(d, d.tile).then(() => {
      d.tile.classList.remove("lifted");
      if (bounce) { d.tile.classList.remove("bounce"); void d.tile.offsetWidth; d.tile.classList.add("bounce"); }
    });
  }

  // ---------- 💡 Hint, only when he asks for it ----------
  function placeName(i) {
    const n = word.letters.length;
    if (i === 0) return "first";
    if (i === n - 1) return "last";
    if (n === 3) return "middle";
    return ["second", "third", "fourth", "fifth"][i - 1] || "next";
  }

  $("hint").addEventListener("click", () => {
    const btn = $("hint");
    btn.classList.remove("nudge");
    if (!word || word.busy) return;
    const i = word.filled.indexOf(false);
    if (i < 0) return;
    word.hints[i]++;
    Sound.say(pick(HINTS).replace("{pos}", placeName(i)).replace("{L}", Sound.letterText(word.letters[i])));
    // Asked twice for the same box: also wiggle the right tile.
    if (word.hints[i] >= 2) {
      const tile = Array.from($("tray").children).find(t => !t.classList.contains("used") && t.dataset.letter === word.letters[i]);
      if (tile) tile.classList.add("help");
    }
  });

  function nudgeHint() {
    const btn = $("hint");
    btn.classList.remove("nudge"); void btn.offsetWidth; btn.classList.add("nudge");
  }

  function tryPlace(d, i) {
    const got = d.tile.dataset.letter;
    const slot = slotEls()[i];

    if (got === word.letters[i]) {
      word.filled[i] = true;
      d.tile.classList.add("used");
      d.tile.classList.remove("lifted", "help");
      Sound.chime("pop");
      const spoken = Sound.sayLetter(got);
      flyTo(d, slot).then(() => {
        slot.classList.add("filled");
        slot.textContent = got;
      });
      if (word.filled.every(Boolean)) wordDone(spoken);
      return;
    }

    // Wrong box: gently float back and encourage, without giving the answer.
    word.wrong[i]++;
    Sound.chime("boing");
    flyBack(d, true);
    Sound.sayLetter(got);
    Sound.say(pick(TRY_AGAIN), { queue: true });
    // After two misses on a box, wiggle 💡 to remind him help is there.
    if (word.wrong[i] >= 2) nudgeHint();
  }

  async function wordDone(lastLetterSpoken) {
    word.busy = true;
    const my = runId;
    await lastLetterSpoken;
    if (my !== runId || !(await pause(350))) return;

    // "c... a... t... cat!"
    const slots = slotEls();
    for (let i = 0; i < word.letters.length; i++) {
      slots[i].classList.add("say");
      await Sound.sayLetter(word.letters[i]);
      slots[i].classList.remove("say");
      if (my !== runId || !(await pause(180))) return;
    }
    slots.forEach(s => s.classList.add("done"));
    const pic = $("picture");
    pic.textContent = word.entry.picture;   // reveal it on listen-only levels
    pic.classList.remove("mystery");
    pic.classList.remove("enter", "jump"); void pic.offsetWidth; pic.classList.add("jump");
    Sound.chime("happy");
    confetti();
    round.stars++;
    progress.stars++;
    saveProgress();
    renderProgress(round.stars - 1);
    await Sound.sayWord(word.entry);
    if (my !== runId) return;
    await Sound.say(pick(PRAISE));
    if (my !== runId || !(await pause(700))) return;

    round.idx++;
    if (round.idx < round.words.length) loadWord(false);
    else finishRound();
  }

  // ---------- Reward screen ----------
  async function finishRound() {
    const lvl = round.level;          // -1 = 🎲 random play: no levels involved
    const n = lvl + 1;                // level number he just won
    let opened = 0;
    if (lvl >= 0) {
      progress.best = Math.max(progress.best, n);
      // Winning the highest open level opens the next one.
      if (n === progress.unlocked && n < LEVELS.length) { progress.unlocked = n + 1; opened = n + 1; }
    }
    saveProgress();

    show("reward");
    const starsBox = $("rewardStars");
    starsBox.innerHTML = "";
    $("unlocked").hidden = !opened;
    $("unlocked").textContent = opened ? `🔓 ⭐ ${opened}` : "";
    const hasNext = lvl >= 0 && n < LEVELS.length && n + 1 <= progress.unlocked;
    $("next").hidden = !hasNext;
    $("nextLabel").textContent = "⭐ " + (lvl + 2);

    const my = runId;
    confetti();
    Sound.chime("happy");
    const speech = Sound.say(`Hooray! You got ${round.stars} stars!`, { clip: "hooray" });
    for (let i = 0; i < round.stars; i++) {
      if (!(await later(350))) return;
      const s = document.createElement("span");
      s.textContent = "⭐";
      starsBox.appendChild(s);
      Sound.chime("star");
    }
    await speech;
    if (my !== runId) return;
    if (opened) Sound.say(`You opened level ${opened}!`, { queue: true });
  }

  $("again").addEventListener("click", () => { if (round.level < 0) startRandom(); else startRound(round.level); });
  $("next").addEventListener("click", () => startRound(round.level + 1));
  $("rewardHome").addEventListener("click", goMenu);

  // ---------- Confetti ----------
  function confetti() {
    const fx = $("fx");
    const bits = ["⭐", "🌟", "✨", "🎉"];
    for (let i = 0; i < 46; i++) {
      const b = document.createElement("div");
      if (i % 3 === 0) {
        b.className = "bit";
        b.textContent = bits[i % bits.length];
        b.style.fontSize = (28 + Math.random() * 26) + "px";
      } else {
        b.className = "bit paper";
        b.style.background = TILE_COLORS[i % TILE_COLORS.length];
      }
      b.style.left = (Math.random() * 100) + "vw";
      b.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
      b.style.animationDelay = (Math.random() * 0.4) + "s";
      b.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      fx.appendChild(b);
      setTimeout(() => b.remove(), 3600);
    }
  }

  // ---------- iPad: no zooming, scrolling or long-press menus ----------
  ["gesturestart", "gesturechange", "gestureend", "dblclick", "contextmenu", "selectstart", "dragstart"]
    .forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", e => {
    const now = Date.now();
    if (now - lastTouchEnd < 350 && !e.target.closest("button, .tile")) e.preventDefault(); // no double-tap zoom
    lastTouchEnd = now;
  }, { passive: false });

  // Going to another app: stop talking.
  document.addEventListener("visibilitychange", () => { if (document.hidden) Sound.stopAll(); });

  // ---------- Start ----------
  renderMenu();
  show("menu");

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // Small hook for automated checks.
  window.__wordBuilder = { get progress() { return progress; }, get word() { return word; }, get round() { return round; }, get screen() { return screen; } };
})();
