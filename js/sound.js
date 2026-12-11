/*
 * sound.js — everything the game says or plays.
 *
 * Speech uses the browser's built-in voice (speechSynthesis, en-US).
 * Recorded clips are optional: put an .mp3 in /audio and list its name in
 * audio/clips.js. If a clip is listed it is played; otherwise (or if it fails
 * to load) the built-in voice says the text instead. See audio/README.md.
 *
 * We never speak single phonics sounds like "/b/" — only letter names and
 * whole words, which the built-in voices say well.
 */
(function (global) {
  "use strict";

  const RATE = 0.85;   // a little slower than normal
  const PITCH = 1.15;  // a little higher / friendlier
  const LANG = "en-US";

  // How each letter's NAME is spoken. If a letter sounds wrong on the iPad,
  // change its text here (e.g. a: "ay").
  const LETTER_SAY = {
    a: "A", b: "B", c: "C", d: "D", e: "E", f: "F", g: "G", h: "H", i: "I",
    j: "J", k: "K", l: "L", m: "M", n: "N", o: "O", p: "P", q: "Q", r: "R",
    s: "S", t: "T", u: "U", v: "V", w: "W", x: "X", y: "Y", z: "Z",
  };

  // Voices that sound natural for a child; novelty voices are skipped.
  const NICE_VOICES = ["Samantha", "Ava", "Allison", "Susan", "Nicky", "Joelle", "Zoe",
    "Google US English", "Microsoft Aria", "Microsoft Jenny", "Microsoft Zira"];
  const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eloquence|rocko|shelley|grandma|grandpa|flo|reed|sandy/i;

  const synth = global.speechSynthesis || null;
  const clips = new Set((global.AUDIO_CLIPS || []).map(String));
  let voice = null;
  let unlocked = false;
  let gen = 0;               // bumps on every interrupt; stale queued speech is skipped
  let tail = Promise.resolve();
  let currentAudio = null;
  let cancelledAt = 0;       // when we last stopped the voice (see speakNow)
  const keepAlive = [];      // iOS can garbage-collect utterances mid-speech
  let ctx = null;

  function pickVoice() {
    if (!synth) return;
    const all = synth.getVoices() || [];
    const en = all.filter(v => /^en[-_]US/i.test(v.lang) && !NOVELTY.test(v.name));
    voice = null;
    for (const name of NICE_VOICES) {
      voice = en.find(v => v.name.indexOf(name) === 0);
      if (voice) break;
    }
    if (!voice) voice = en.find(v => v.localService) || en[0] || null;
  }
  if (synth) {
    pickVoice();
    if ("onvoiceschanged" in synth) synth.onvoiceschanged = pickVoice;
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  /** Call from inside a tap: iOS only allows sound after a user gesture. */
  function unlock() {
    if (!ctx) {
      try { ctx = new (global.AudioContext || global.webkitAudioContext)(); } catch (_) {}
    }
    if (ctx && ctx.state !== "running") { try { ctx.resume(); } catch (_) {} }
    if (!unlocked && synth) {
      unlocked = true;
      try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (_) {}
    }
    unlocked = true;
  }

  function speakNow(text) {
    return new Promise(resolve => {
      if (!synth || !text) return resolve();
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(t); resolve(); } };
      // Safety net: some browsers never fire "end". Estimate the length.
      let t = null;
      const start = () => {
        t = setTimeout(finish, 900 + text.length * 110 / RATE);
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = LANG; u.rate = RATE; u.pitch = PITCH;
          if (voice) u.voice = voice;
          u.onend = finish; u.onerror = finish;
          keepAlive.push(u); if (keepAlive.length > 20) keepAlive.shift();
          if (synth.paused) synth.resume();   // iOS can leave the voice paused after switching apps
          synth.speak(u);
        } catch (_) { finish(); }
      };
      // iPad Safari drops speech that starts right after cancel(), so give it a moment.
      const sinceCancel = Date.now() - cancelledAt;
      if (sinceCancel < 150) setTimeout(start, 150 - sinceCancel); else start();
    });
  }

  function playClip(name, fallbackText) {
    return new Promise(resolve => {
      const a = new Audio("audio/" + name + ".mp3");
      currentAudio = a;
      let done = false;
      const finish = ok => {
        if (done) return; done = true;
        if (currentAudio === a) currentAudio = null;
        if (ok) resolve(); else speakNow(fallbackText).then(resolve);
      };
      a.onended = () => finish(true);
      a.onerror = () => finish(false);
      a.play().catch(() => finish(false));
    });
  }

  function cancelSpeech() {
    // Only cancel when something is actually being said (cancelling an idle
    // voice can make iPad Safari ignore the next thing we say).
    if (synth && (synth.speaking || synth.pending)) {
      try { synth.cancel(); } catch (_) {}
      cancelledAt = Date.now();
    }
    if (currentAudio) { try { currentAudio.pause(); } catch (_) {} currentAudio = null; }
  }

  /**
   * Say something. Returns a Promise that resolves when it has finished.
   *   opts.clip   name of a recorded clip in /audio (used if listed in clips.js)
   *   opts.queue  true = wait for whatever is speaking now, instead of interrupting it
   */
  function say(text, opts) {
    opts = opts || {};
    if (!opts.queue) { gen++; cancelSpeech(); tail = Promise.resolve(); }
    const myGen = gen;
    const run = async () => {
      if (myGen !== gen) return;
      if (opts.clip && clips.has(opts.clip)) await playClip(opts.clip, text);
      else await speakNow(text);
    };
    tail = tail.then(run, run);
    return tail;
  }

  const letterText = l => LETTER_SAY[l] || l.toUpperCase();
  const sayLetter = (l, opts) => say(letterText(l), Object.assign({ clip: "letter-" + l }, opts));
  const sayWord = (entry, opts) => say(entry.say || entry.word, Object.assign({ clip: "word-" + entry.word }, opts));

  // ---- Little sounds made in code (no files needed) ----
  function tone(freq, start, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function chime(kind) {
    if (!ctx || ctx.state !== "running") return;
    if (kind === "pop") tone(880, 0, 0.12, "sine", 0.15);
    else if (kind === "star") tone(1318, 0, 0.25, "triangle", 0.18);
    else if (kind === "boing") { tone(330, 0, 0.15, "sine", 0.12); tone(392, 0.1, 0.18, "sine", 0.1); } // soft, not a buzzer
    else [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, "triangle", 0.2)); // happy
  }

  /** Stop every sound and all speech right now. */
  function stopAll() {
    gen++; tail = Promise.resolve();
    cancelSpeech();
    if (ctx && ctx.state === "running") { try { ctx.suspend(); } catch (_) {} }
  }

  global.Sound = { unlock, say, sayLetter, sayWord, letterText, chime, stopAll, wait };
})(window);
