# Chesscoach

Learn chess by playing it. Every lesson is a game: first a guided one where you find the key moves, then a live one on the same theme.

## Play

Open `index.html` in a browser. There is nothing to install or build. To put it online, serve the folder from any static host.

## What is in it

- **Six training guides, 24 lessons**: openings, game vision, tactics, attack, defense and endgames, aimed at casual players (about 800 to 1200).
- **Feedback on every move** in training games: what your move did, what it missed, three-step hints, takebacks and an evaluation bar.
- **A tournament career**: six events, each a three-round wall chart with its own rival. Lessons get you invited, medals open the next event. Event games are rated.
- **Puzzles**: one a day, with a streak. Your own mistakes come back as puzzles.
- **Progress**: stars, XP, levels, badges and unlockable boards, saved in your browser. Use a save code (under Settings) to move to another browser.
- **Two looks**: a cottage by day and lamplight by night. It follows your device, or you can choose one in Settings.

The app has five tabs: Home (your lessons), Play (events and friendly games), Puzzles, Trophies and Settings. Hosted online, it can also be installed from the browser menu.

Ratings belong to this game. They are not official chess ratings.

## How it is built

Plain HTML, CSS and JavaScript.

| File | Job |
| --- | --- |
| `js/engine.js` | Rules, notation and search. Runs in Web Workers. |
| `js/board.js`, `js/pieces.js` | The board (drag, tap or keyboard) and piece drawings |
| `js/art.js` | All drawings: the window scene, the cat, tiles, postcards, badges and icons |
| `js/feedback.js` | Grades and explains moves, writes hints, scores lesson goals |
| `js/lessons/*.js` | One data file per guide. The format is described at the top of `openings.js`. |
| `js/career.js` | Rivals, events, titles and badges |
| `js/store.js` | Saved progress and merging |
| `js/app.js` | Screens and game flow |
| `css/style.css` | Colours for day and night, layout and all movement |

## Tests

```
npm test
```

Needs Node 22 or later and no packages. The tests cover the rules (standard move counts), every lesson move, goals, saving and the career.

## License

MIT. See `LICENSE`.
