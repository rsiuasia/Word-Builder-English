/*
 * ============================================================
 *  WORD LIST  —  edit this file to add or remove words.
 * ============================================================
 *
 *  This is the whole word inventory. Every round picks its words at
 *  random from here, so just add a line and it's in the game.
 *
 *  Each word is one line:   { word: "cat", picture: "🐱" },
 *
 *   word     lowercase letters only (a–z), 3 to 5 letters.
 *   picture  ONE emoji that clearly shows the word.
 *   say      (optional) how the voice should say it, if it sounds wrong.
 *            e.g. { word: "bow", picture: "🎀", say: "bo" }
 *
 *  Levels choose words by LENGTH (see LEVELS below), so put a word
 *  anywhere in the list. The groups below are just to keep it tidy.
 *  Don't forget the comma at the end of each line.
 */

window.WORDS = [
  // ----- 3 letters -----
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
  { word: "ant", picture: "🐜" },
  { word: "bee", picture: "🐝" },
  { word: "cow", picture: "🐄" },
  { word: "owl", picture: "🦉" },
  { word: "egg", picture: "🥚" },
  { word: "car", picture: "🚗" },
  { word: "key", picture: "🔑" },
  { word: "log", picture: "🪵" },
  { word: "pie", picture: "🥧" },
  { word: "rat", picture: "🐀" },
  { word: "cap", picture: "🧢" },
  { word: "ear", picture: "👂" },
  { word: "leg", picture: "🦵" },
  { word: "pan", picture: "🍳" },
  { word: "tub", picture: "🛁" },
  { word: "saw", picture: "🪚" },
  { word: "axe", picture: "🪓" },
  { word: "jar", picture: "🫙" },

  // ----- 4 letters -----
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
  { word: "cake", picture: "🎂" },
  { word: "ship", picture: "🚢" },
  { word: "kite", picture: "🪁" },
  { word: "moon", picture: "🌙" },
  { word: "star", picture: "⭐" },
  { word: "tree", picture: "🌳" },
  { word: "bear", picture: "🐻" },
  { word: "lion", picture: "🦁" },
  { word: "goat", picture: "🐐" },
  { word: "boat", picture: "⛵" },
  { word: "bird", picture: "🐦" },
  { word: "corn", picture: "🌽" },
  { word: "door", picture: "🚪" },
  { word: "nose", picture: "👃" },
  { word: "foot", picture: "🦶" },
  { word: "gift", picture: "🎁" },
  { word: "leaf", picture: "🍃" },
  { word: "rose", picture: "🌹" },
  { word: "worm", picture: "🪱" },
  { word: "ring", picture: "💍" },
  { word: "book", picture: "📖" },
  { word: "bike", picture: "🚲" },
  { word: "deer", picture: "🦌" },
  { word: "pear", picture: "🍐" },
  { word: "wolf", picture: "🐺" },
  { word: "seal", picture: "🦭" },
  { word: "swan", picture: "🦢" },

  // ----- 5 letters -----
  { word: "apple", picture: "🍎" },
  { word: "horse", picture: "🐴" },
  { word: "train", picture: "🚆" },
  { word: "house", picture: "🏡" },
  { word: "snake", picture: "🐍" },
  { word: "sheep", picture: "🐑" },
  { word: "tiger", picture: "🐯" },
  { word: "zebra", picture: "🦓" },
  { word: "mouse", picture: "🐭" },
  { word: "bread", picture: "🍞" },
  { word: "pizza", picture: "🍕" },
  { word: "robot", picture: "🤖" },
  { word: "crown", picture: "👑" },
  { word: "ghost", picture: "👻" },
  { word: "chair", picture: "🪑" },
  { word: "shell", picture: "🐚" },
  { word: "whale", picture: "🐋" },
  { word: "camel", picture: "🐫" },
  { word: "panda", picture: "🐼" },
  { word: "koala", picture: "🐨" },
  { word: "lemon", picture: "🍋" },
  { word: "truck", picture: "🚚" },
  { word: "piano", picture: "🎹" },
  { word: "spoon", picture: "🥄" },
  { word: "heart", picture: "❤️" },
  { word: "candy", picture: "🍬" },
  { word: "clown", picture: "🤡" },
  { word: "snail", picture: "🐌" },
  { word: "plant", picture: "🪴" },
];

/*
 *  LEVELS — one line per level, easiest first. Change freely.
 *
 *   len     which word lengths to use, e.g. [3] or [3, 4, 5]
 *   extras  how many wrong "extra" letters to add to the tray
 *   tricky  true = the extra letters look or sound like the real ones (b/d, m/n…)
 *   listen  true = the picture is hidden (❓) until the word is spelled;
 *           he spells it from the sound alone (🔊 says it again)
 */
window.LEVELS = [
  { len: [3],       extras: 0 },                              // 1
  { len: [3],       extras: 1 },                              // 2
  { len: [3],       extras: 2 },                              // 3
  { len: [3],       extras: 3 },                              // 4
  { len: [4],       extras: 0 },                              // 5
  { len: [4],       extras: 1 },                              // 6
  { len: [4],       extras: 2 },                              // 7
  { len: [3, 4],    extras: 1 },                              // 8
  { len: [3, 4],    extras: 2 },                              // 9
  { len: [4],       extras: 3 },                              // 10
  { len: [5],       extras: 0 },                              // 11
  { len: [5],       extras: 1 },                              // 12
  { len: [5],       extras: 2 },                              // 13
  { len: [3, 4, 5], extras: 2 },                              // 14
  { len: [5],       extras: 3 },                              // 15
  { len: [3],       extras: 2, tricky: true },                // 16
  { len: [4],       extras: 2, tricky: true },                // 17
  { len: [5],       extras: 2, tricky: true },                // 18
  { len: [3, 4, 5], extras: 3, tricky: true },                // 19
  { len: [3, 4, 5], extras: 4, tricky: true },                // 20
  { len: [3],       extras: 0, listen: true },                // 21
  { len: [3],       extras: 2, listen: true },                // 22
  { len: [4],       extras: 0, listen: true },                // 23
  { len: [4],       extras: 2, listen: true },                // 24
  { len: [5],       extras: 0, listen: true },                // 25
  { len: [5],       extras: 2, listen: true },                // 26
  { len: [3, 4, 5], extras: 2, listen: true, tricky: true },  // 27
  { len: [3, 4, 5], extras: 3, listen: true, tricky: true },  // 28
  { len: [4, 5],    extras: 4, listen: true, tricky: true },  // 29
  { len: [3, 4, 5], extras: 5, listen: true, tricky: true },  // 30
];

/*  🎲 Random play: words of any length from the whole list, no level. */
window.RANDOM_PLAY = { len: [3, 4, 5], extras: 1 };

/*  How many levels are open from the very start. */
window.START_UNLOCKED = 10;

window.WORDS_PER_ROUND = 5;
