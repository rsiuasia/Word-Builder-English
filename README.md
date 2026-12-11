# Word Builder English 🐱 c a t

A picture-and-letters spelling game for young children who can't read yet.
It runs in the browser and is designed for the iPad. Everything works with
pictures, colors and a friendly voice, so reading isn't needed.

**Play it:** https://rsiuasia.github.io/Word-Builder-English/

Plain HTML, CSS and JavaScript. No frameworks and no build step.

## How to play

1. Tap **▶️ Play** to play the next level he hasn't won yet, tap a numbered level,
   or tap **🎲 Random** for random words with no level. The first tap also turns on the voice.
2. A big picture appears (🐱) with empty boxes and some colored letter tiles.
3. **Drag** a letter into a box, or just **tap** a letter to fill the next empty box.
   The game says each letter's name.
4. When the word is finished, the game spells it ("C… A… T… cat!"), and there's
   confetti and a happy sound.
5. If a letter goes in the wrong box, it bounces gently back: *"Hmm, not that one. Try again!"*
   The answer is never given away. No buzzers, no red X, no lost stars.
   After two misses on one box, the 💡 button wiggles to remind him help is there.
6. Tap 💡 for a hint about the next empty box, e.g. *"Hmm… maybe the first letter is C?"*
   Tap it again on the same box and the right letter tile wiggles too.
7. Tap 🔊 (or the picture) to hear the word again.
8. Five words make a round (about 3–5 minutes). Then there's a trophy, five stars,
   and three choices: 🔁 **Play again**, ⏭️ **next level**, or 🏠 **Home**.

### Levels

There are **30 levels**. Levels 1–10 are open from the start. Winning level 10 opens
level 11, winning 11 opens 12, and so on, one at a time. Progress and stars are saved on the iPad.

On the menu: a full ⭐ means he has won that level, a faint ⭐ means it's open but not won yet,
and 🔒 means locked (tapping it says what to finish first). The level with the white ring
is the one **▶️ Play** will start. The ⭐ number in the top-left corner is his total stars
(tap it to hear it).

| Levels | Words | What makes it harder |
|--------|-------|----------------------|
| 1–4    | 3 letters | 0, 1, 2, then 3 extra letters in the tray |
| 5–7    | 4 letters | 0, 1, then 2 extra letters |
| 8–9    | 3 and 4 letters mixed | 1, then 2 extra letters |
| 10     | 4 letters | 3 extra letters |
| 11–13  | 5 letters | 0, 1, then 2 extra letters |
| 14–15  | mixed / 5 letters | 2–3 extra letters |
| 16–20  | 3, 4, 5 letters | **Tricky** extra letters that look or sound alike (b/d, m/n, p/q…) |
| 21–26  | 3, 4, 5 letters | **Listen only**: the picture is a ❓ until the word is spelled, so he spells from the sound (🔊 repeats it) |
| 27–30  | all lengths | Listen only + tricky letters, up to 5 extras |

Every round picks 5 words at random from the word list. The game remembers the last
25 words he saw (even after closing the iPad), so he gets fresh words each time.

### 🎲 Random

Random words of any length from the whole list, with one extra letter in the tray.
No level, no unlocking; he still earns stars. **Play again** gives five new random words.

### 🏠 Home and 🚪 Exit

These sit in the top-right corner, away from the letters.

- **🏠 Home** asks "Go home?" out loud with two big buttons, ✅ and ❌.
  ✅ goes back to the main menu; ❌ keeps playing.
- **🚪 Exit** stops all sound and tries to close the page. iPad Safari and Home Screen
  apps don't allow web pages to close themselves, so a **Bye-bye! 👋** page appears and
  says "Bye-bye! See you next time!", with a big **▶️ Play again** button.

## Put it on the iPad Home Screen

1. Open the link above in **Safari** on the iPad.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open it from the new **Word Builder English** icon. It runs full-screen, with no
   browser bars, and keeps working without internet once it has been opened.

Tips:
- If there's no sound, check the iPad isn't on silent and the volume is up.
- To stop him leaving the game, use **Guided Access**
  (Settings → Accessibility → Guided Access).
- To reset progress, remove the Home Screen icon and add it again (or clear Safari's website data).
  Levels 1–10 will be open again; everything else starts over.

## Add your own words

All words are in one list in **[`js/words.js`](js/words.js)**. Add one line per word:

```js
{ word: "cup", picture: "☕" },
```

- `word`: lowercase letters only, 3 to 5 letters.
- `picture`: **one** emoji that clearly shows the word (find emoji at https://emojipedia.org and copy-paste).
- Put it anywhere in the list. Levels pick words by their length automatically
  (3-letter words go to the 3-letter levels, and so on), and 🎲 Random uses them all.
- Keep the comma at the end of each line.
- If the voice says a word strangely, add `say`: `{ word: "bow", picture: "🎀", say: "bo" }`.

You can edit the file right on GitHub: open `js/words.js`, click the ✏️ pencil,
make the change, then **Commit changes**. The live game updates within a minute or two.

The level table is at the bottom of the same file: one line per level, with the word
lengths, the number of extra letters, and the `tricky` / `listen` switches. You can also
change how many levels are open at the start (`START_UNLOCKED`) and what 🎲 Random uses
(`RANDOM_PLAY`). The "try again" and 💡 hint sentences are near the top of `js/game.js`
(`TRY_AGAIN` and `HINTS`).

## Voice and recorded sounds

The game uses the iPad's built-in voice (English, US) at a slightly slow rate and a
friendly pitch. It only says letter **names** and whole words, never single phonics
sounds like "/b/", which built-in voices say badly.

To use your own recordings instead (for example, your own voice), put `.mp3` files in
the [`audio/`](audio/) folder and list them in `audio/clips.js`. Anything not listed
(or missing) falls back to the built-in voice. See [`audio/README.md`](audio/README.md)
for the file names.

If a letter name sounds wrong, change it in `LETTER_SAY` at the top of `js/sound.js`.

## Files

```
index.html             the page (menu, game and reward screens)
css/style.css          colors, sizes and animations
js/words.js            ← the word list and levels (edit this one)
js/sound.js            speech, recorded clips and little sounds
js/game.js             game logic
home-exit/             reusable 🏠 Home / 🚪 Exit buttons (copy into other games)
audio/                 optional recorded sounds
icons/                 Home Screen icons
manifest.json, sw.js   Home Screen app settings and offline support
```

### Reusing Home / Exit in another game

Copy the `home-exit/` folder, then:

```html
<link rel="stylesheet" href="home-exit/home-exit.css">
<script src="home-exit/home-exit.js"></script>
<script>
  HomeExit.init({
    onHome: () => showMenu(),        // after ✅ (default: go to "./")
    onPlayAgain: () => showMenu(),   // Bye-bye page button (default: go to "./")
    onStop: () => stopMyGame(),      // stop timers and sounds
  });
  HomeExit.show({ home: true, exit: true });
</script>
```

## Run it on a computer

Any static web server works, e.g. `python3 -m http.server` in this folder, then open
http://localhost:8000. (Opening `index.html` directly also works, without offline support.)

## Publishing (GitHub Pages)

The site is served by GitHub Pages from the `main` branch, root folder
(Settings → Pages). Every push to `main` updates the live game.
