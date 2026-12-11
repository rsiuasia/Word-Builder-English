# Word Builder English 🐱 c a t

A picture-and-letters spelling game for young children who can't read yet.
It runs in the browser and is designed for the iPad. Everything works with
pictures, colors and a friendly voice, so reading isn't needed.

**Play it:** https://rsiuasia.github.io/Word-Builder-English/

Plain HTML, CSS and JavaScript. No frameworks and no build step.

## How to play

1. Tap **▶️ Play**. The game says its name, and the iPad's voice turns on.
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

Finishing a round unlocks the next level. Progress and stars are saved on the iPad.

| Level | Words    | Help |
|-------|----------|------|
| ⭐ 1  | 3 letters | Only the needed letters in the tray. |
| ⭐ 2  | 3 letters | One extra letter in the tray that isn't in the word. |
| ⭐ 3  | 3 letters | Two extra letters in the tray. |
| ⭐ 4  | 4 letters | frog, crab, duck, fish… |

Locked levels show 🔒. Tapping one says which level to finish first.
The ⭐ number in the top-left corner of the menu is the total stars earned (tap it to hear it).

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

## Add your own words

All words are in **[`js/words.js`](js/words.js)**. Add one line per word:

```js
{ word: "cup", picture: "☕" },
```

- `word` — lowercase letters only.
- `picture` — **one** emoji that clearly shows the word (find emoji at https://emojipedia.org and copy-paste).
- 3-letter words go in `WORDS_3` (levels 1–3), 4-letter words in `WORDS_4` (level 4).
- Keep the comma at the end of each line, and keep at least 5 words in each list.
- If the voice says a word strangely, add `say`: `{ word: "bat", picture: "🦇", say: "bat" }`.

You can edit the file right on GitHub: open `js/words.js`, click the ✏️ pencil,
make the change, then **Commit changes**. The live game updates within a minute or two.

The level rules (how many extra letters are in the tray) are at the bottom of the same file.
The "try again" and 💡 hint sentences are near the top of `js/game.js` (`TRY_AGAIN` and `HINTS`).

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
