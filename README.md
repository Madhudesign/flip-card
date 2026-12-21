# Memory Magic

Memory Magic is a responsive, browser-based matching game built with HTML, CSS, JavaScript, and jQuery. Players flip 24 holiday-themed cards to find 12 matching pairs while racing against the clock.

## Features

- 24-card board with 12 randomly shuffled symbol pairs
- First-flip timer and completion-time display
- Fastest-completion time saved in browser `localStorage`
- Matching, mismatch, hint-glow, and win animations
- Completion overlay with a one-click restart
- Responsive layout for desktop and mobile screens
- Optional iframe embedding example

## Getting Started

The project does not require a package manager or build step.

1. Start a local server from the repository root:

   ```bash
   python3 -m http.server 8000
   ```

2. Open `http://localhost:8000/card.html` in a browser.

You can also open `card.html` directly in a browser, provided the CSS and JavaScript paths in the document resolve correctly.

## How to Play

1. Click a card to reveal its symbol.
2. Click a second card to attempt a match.
3. Matching cards remain face-up.
4. Mismatched cards turn face-down after a short delay.
5. After a symbol appears in three mismatched pair attempts, matching cards for that symbol glow as a hint.
6. Match all 12 pairs to stop the timer and save a faster best time.
7. Click **Play Again** to reset the board.

## Project Files

| File | Purpose |
| --- | --- |
| `card.html` | Game markup and entry page |
| `card.css` | Layout, responsive sizing, card effects, animations, and win overlay |
| `card.js` | Card generation, shuffle, matching logic, timer, hints, and restart behavior |
| `GAME_DESIGN.md` | Detailed gameplay and implementation design |
| `CHANGELOG.md` | Project release history |
| `code_to_be_added.txt` | Example launcher and modal markup for embedding the game |

## Embedding the Game

`code_to_be_added.txt` contains example markup and scripts for placing Memory Magic in a launcher modal. Add the launcher markup and JavaScript to the host page, then point the iframe at `card.html`.

A minimal iframe integration is:

```html
<iframe
  src="card.html"
  title="Memory Magic card game"
  style="width: 100%; height: 720px; border: 0;"
></iframe>
```

## Storage

The fastest completion time is stored under the `localStorage` key:

```text
memory_magic_best_time_ms
```

Best-time reads and writes are guarded so the game remains playable when browser storage is unavailable.

## Dependencies

- [jQuery 3.6.0](https://code.jquery.com/jquery-3.6.0.min.js), loaded from a CDN
- A modern browser with HTML5, CSS3, and JavaScript enabled
