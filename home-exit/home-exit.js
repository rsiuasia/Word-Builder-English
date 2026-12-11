/*
 * home-exit.js — reusable 🏠 Home and 🚪 Exit buttons for kids' games.
 *
 * Copy the home-exit/ folder into any game, then:
 *
 *   <link rel="stylesheet" href="home-exit/home-exit.css">
 *   <script src="home-exit/home-exit.js"></script>
 *   <script>
 *     HomeExit.init({
 *       onHome:      () => showMenu(),   // after ✅ on "Go home?"   (default: go to homeUrl)
 *       onPlayAgain: () => showMenu(),   // "Play again" on the bye page (default: go to homeUrl)
 *       onStop:      () => stopGame(),   // stop your timers / sounds when exiting
 *       speak:       text => mySay(text) // optional; default uses the built-in voice
 *     });
 *     HomeExit.show({ home: true, exit: true });   // choose which buttons are visible
 *   </script>
 *
 * Never uses alert() or confirm(). Works without reading: icons + speech.
 */
(function (global) {
  "use strict";

  const DEFAULTS = {
    homeUrl: "./",
    homeWord: "Home",
    exitWord: "Exit",
    askText: "Go home?",
    byeText: "Bye-bye! See you next time!",
    playAgainWord: "Play again",
    onHome: null,
    onPlayAgain: null,
    onStop: null,
    speak: null,
  };

  let opts = null;
  let bar, homeBtn, exitBtn, ask, bye;

  function speak(text) {
    if (opts.speak) { try { opts.speak(text); } catch (_) {} return; }
    try {
      const s = global.speechSynthesis;
      // iPad Safari drops speech that starts right after cancel(), so wait a moment.
      let delay = 0;
      if (s.speaking || s.pending) { s.cancel(); delay = 150; }
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US"; u.rate = 0.85; u.pitch = 1.15;
        s.speak(u);
      }, delay);
    } catch (_) {}
  }

  function stopAll() {
    try { global.speechSynthesis && global.speechSynthesis.cancel(); } catch (_) {}
    document.querySelectorAll("audio, video").forEach(m => { try { m.pause(); } catch (_) {} });
    if (opts.onStop) { try { opts.onStop(); } catch (_) {} }
  }

  function make(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }

  function tap(el, fn) {
    el.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); fn(); });
  }

  function init(options) {
    opts = Object.assign({}, DEFAULTS, options || {});
    if (bar) return api;

    bar = make(`
      <div class="hx-bar" role="toolbar">
        <button class="hx-btn hx-home" type="button" aria-label="${opts.homeWord}">
          <span class="hx-icon" aria-hidden="true">🏠</span><span class="hx-word">${opts.homeWord}</span>
        </button>
        <button class="hx-btn hx-exit" type="button" aria-label="${opts.exitWord}">
          <span class="hx-icon" aria-hidden="true">🚪</span><span class="hx-word">${opts.exitWord}</span>
        </button>
      </div>`);
    homeBtn = bar.querySelector(".hx-home");
    exitBtn = bar.querySelector(".hx-exit");

    ask = make(`
      <div class="hx-overlay hx-ask" hidden role="dialog" aria-label="${opts.askText}">
        <div class="hx-card">
          <div class="hx-big" aria-hidden="true">🏠</div>
          <div class="hx-question">${opts.askText}</div>
          <div class="hx-choices">
            <button class="hx-choice hx-yes" type="button" aria-label="Yes"><span>✅</span></button>
            <button class="hx-choice hx-no" type="button" aria-label="No"><span>❌</span></button>
          </div>
        </div>
      </div>`);

    bye = make(`
      <div class="hx-overlay hx-bye" hidden role="dialog" aria-label="Bye-bye">
        <div class="hx-wave" aria-hidden="true">👋</div>
        <div class="hx-bye-text">Bye-bye!</div>
        <button class="hx-again" type="button">
          <span class="hx-icon" aria-hidden="true">▶️</span><span>${opts.playAgainWord}</span>
        </button>
      </div>`);

    document.body.append(bar, ask, bye);

    tap(homeBtn, askHome);
    tap(exitBtn, exit);
    tap(ask.querySelector(".hx-yes"), () => {
      closeAsk();
      if (opts.onHome) opts.onHome(); else global.location.href = opts.homeUrl;
    });
    tap(ask.querySelector(".hx-no"), () => { closeAsk(); speak("Okay! Let's keep playing!"); });
    tap(bye.querySelector(".hx-again"), () => {
      bye.hidden = true;
      bar.classList.remove("hx-hidden");
      if (opts.onPlayAgain) opts.onPlayAgain(); else global.location.href = opts.homeUrl;
    });
    return api;
  }

  /** Choose which buttons show, e.g. show({ home: false, exit: true }). */
  function show(which) {
    which = which || {};
    homeBtn.hidden = which.home === false;
    exitBtn.hidden = which.exit === false;
    bar.classList.toggle("hx-hidden", which.home === false && which.exit === false);
  }

  function askHome() {
    ask.hidden = false;
    speak(opts.askText);
  }

  function closeAsk() { ask.hidden = true; }

  function exit() {
    ask.hidden = true;
    stopAll();
    // Browsers only let a page close itself if a script opened it.
    // iPad Safari and Home Screen apps never allow it, so show a goodbye page.
    try { global.close(); } catch (_) {}
    setTimeout(() => {
      if (global.closed) return;
      bar.classList.add("hx-hidden");
      bye.hidden = false;
      speak(opts.byeText);
    }, 300);
  }

  /** True while the "Go home?" question or the bye page is showing. */
  function isOpen() { return !!(ask && (!ask.hidden || !bye.hidden)); }

  const api = { init, show, askHome, exit, isOpen };
  global.HomeExit = api;
})(window);
