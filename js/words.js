/*
 * ============================================================
 *  WORD LIST  —  edit this file to add or remove words.
 * ============================================================
 *
 *  Each word is one line:   { word: "cat", picture: "🐱" },
 *
 *   word     lowercase letters only (a–z).
 *   picture  ONE emoji that clearly shows the word.
 *   say      (optional) how the voice should say it, if it sounds wrong.
 *            e.g. { word: "bat", picture: "🦇", say: "bat" }
 *
 *  3-letter words go in WORDS_3 (used by levels 1–3).
 *  4-letter words go in WORDS_4 (used by level 4).
 *  Keep at least 5 words in each list (one round = 5 words).
 *  Don't forget the comma at the end of each line.
 */

window.WORDS_3 = [
  { word: "cat", picture: "🐱" },
  { word: "dog", picture: "🐶" },
  { word: "pig", picture: "🐷" },
  { word: "sun", picture: "☀️" },
  { word: "bus", picture: "🚌" },
  { word: "bed", picture: "🛏️" },
  { word: "hat", picture: "🎩" },
  { word: "bat", picture: "🦇" },
  { word: "fox", picture: "🦊" },
  { word: "box", picture: "📦" },
  { word: "bug", picture: "🐛" },
  { word: "hen", picture: "🐔" },
  { word: "van", picture: "🚐" },
  { word: "web", picture: "🕸️" },
  { word: "map", picture: "🗺️" },
];

window.WORDS_4 = [
  { word: "frog", picture: "🐸" },
  { word: "crab", picture: "🦀" },
  { word: "duck", picture: "🦆" },
  { word: "fish", picture: "🐟" },
  { word: "drum", picture: "🥁" },
  { word: "sock", picture: "🧦" },
  { word: "bell", picture: "🔔" },
  { word: "tent", picture: "⛺" },
  { word: "milk", picture: "🥛" },
  { word: "hand", picture: "✋" },
];

/*
 *  LEVELS — you normally don't need to change these.
 *   words   which list to use
 *   guide   true = the right letters show faintly in the boxes
 *   extras  how many wrong "extra" letters to add to the tray
 */
window.LEVELS = [
  { words: window.WORDS_3, guide: true,  extras: 0 }, // Level 1
  { words: window.WORDS_3, guide: false, extras: 0 }, // Level 2
  { words: window.WORDS_3, guide: false, extras: 2 }, // Level 3
  { words: window.WORDS_4, guide: false, extras: 0 }, // Level 4
];

window.WORDS_PER_ROUND = 5;
