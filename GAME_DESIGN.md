# Memory Magic: Game Design

## Core Gameplay Loop

1. The page initializes 24 cards: each of 12 symbols is added twice and shuffled.
2. The game board is reset to a 4-column, 6-row grid, and the timer and best-time HUD are updated.
3. The player flips a card. If this is the first flip of the game, the elapsed-time timer starts.
4. The player flips a second card.
5. Input is locked while the pair is being resolved for 800 ms.
6. For a match, both cards receive the `matched` state and remain face-up.
7. For a mismatch, both cards flip back face-down. The mismatch count for each displayed symbol is updated.
8. When either symbol reaches 3 mismatch attempts, unmatched cards containing that symbol receive a hint glow.
9. Input unlocks after resolution.
10. When 12 matches are reached, the timer stops, the current time is saved only if it is faster than the stored best, and the completion overlay appears.
11. Clicking **Play Again** runs the initialization flow again.

There is no loss state, time limit, move limit, or countdown.

## Game States

The implementation does not use an explicit state enum. The effective state machine is derived from variables and DOM state:

| State | Entry condition | Relevant state |
| --- | --- | --- |
| Ready | `initGame()` completes | `gameStarted = false`, `gameFinished = false`, `canclick = true` |
| Playing | First valid card is flipped | `gameStarted = true`, timer interval active |
| Resolving Pair | Second valid card is flipped | `canclick = false`, `flippedcards.length = 2` |
| Game Over / Complete | `matchedPairs === totalPairs` | `gameFinished = true`, timer stopped, overlay shown |

After pair resolution, the game returns to the Playing state. Clicking **Play Again** resets all game variables and returns to Ready.

The standalone game has no Menu or Paused state. In `dummy.html` and `dummy2.html`, the surrounding modal has an additional open/closed state. The modal can be closed by its button, a backdrop click, or `Escape`; closing in `dummy2.html` resets the iframe source.

## Mechanics & Math

### Board

- Symbols: 12
- Card instances: 24
- Pairs: 12
- Grid: 4 columns
- Rows: `ceil(24 / 4) = 6`
- Shuffle: `gamecards.sort(() => Math.random() - 0.5)`

The shuffle uses JavaScript's array sort comparator with random values rather than a formal Fisher-Yates shuffle.

### Matching

- A pair matches when both cards store the same symbol in jQuery's `.data('symbol')`.
- Matched cards receive `matched` and cannot be selected again.
- Mismatches wait 800 ms, then remove `flipped` from both cards.
- Selection is blocked until the mismatch or match resolution timeout completes.
- Already flipped or matched cards and excess third selections are ignored.

### Timer

- Timer start: first accepted card click
- Time source: `performance.now() - startTime`
- Display update interval: 250 ms
- Display format: `MM:SS`, based on floor-divided elapsed seconds
- Sub-second elapsed time is retained internally and used for best-time comparison
- Win time: elapsed milliseconds at the moment the 12th pair is resolved
- Timer stop: 12th pair match

### Scoring and Best Time

There is no in-game score. The only recorded result is elapsed time.

```text
bestTime = lowest elapsedMilliseconds among completed games
displayTime = floor(elapsedMilliseconds / 1000)
```

The storage key is `memory_magic_best_time_ms`. A save occurs only if no valid positive best exists or the completed time is less than the saved best. Storage read/write failures are ignored.

### Hint System

The mismatch counter is keyed by symbol. Each card in a mismatched pair increments its symbol's count once. If one symbol equals the other, it is incremented only once.

- Hint threshold: 3 mismatches for a symbol
- Trigger: `missCount >= 3`
- Hint: add `hint-glow` to unmatched cards using that symbol
- Clear: remove the hint glow when all cards for that symbol are matched

### Physics and Collision

The game has no physical collision system. Interaction uses DOM state rather than coordinate-based hit testing:

- Cards are 3D-flipped with `rotateY(180deg)`
- Flip transition: 500 ms
- Match animation: 500 ms
- Hint animation: 1.1 s
- Floating-symbol animation: 6 s
- Responsive card size is derived from viewport width and viewport height

The board width is:

```text
min(82vw, 440px, 72dvh * columns / rows)
```

The board's aspect ratio is `4 / 6`, while the CSS grid and parent container preserve that ratio.

## Architecture & Technical Trade-offs

### Rendering

- HTML defines the title, HUD, board container, completion overlay, and script/style references.
- CSS owns layout, responsive sizing, 3D transforms, animations, modal presentation, and visibility.
- JavaScript is initialized through `$(document).ready(...)`.
- Cards are generated as HTML strings and appended to the board at runtime.
- DOM classes (`flipped`, `matched`, `hint-glow`) are the source of card visual state.
- The timer updates the text of a preexisting `span` every 250 ms.

### Input Handling

- Card input uses jQuery event delegation on `.game-board` rather than one listener per card.
- The listener checks `canclick`, `gameFinished`, flipped/matched state, and pair count before accepting a flip.
- The `restartBtn` handler calls `initGame()`.
- The embedding demos use native `addEventListener("click")` and `keydown` handlers.

### State Updates

- `flippedcards`, `canclick`, `missCounts`, `matchedPairs`, timer state, and completion state are maintained in closure-level JavaScript variables.
- `initGame()` resets those variables and rebuilds the board.
- No external framework, component system, or build pipeline is used.

### Storage

Only the best elapsed time is persisted in browser `localStorage`. It is not a backend leaderboard or account system. Read/write operations are wrapped in `try/catch` so restricted or unavailable storage does not interrupt gameplay.

### Embedding

`dummy.html` and `dummy2.html` demonstrate separate fixed launcher/modal wrappers. The game itself runs inside an `<iframe>`. `dummy2.html` closes on backdrop/Escape clicks and can reload the iframe when closed; the standalone game does not manage modal behavior.

### Trade-offs

- Pure jQuery/vanilla JavaScript keeps setup simple and requires no build step.
- DOM generation and class-based state are easy to inspect but less maintainable than a formal component or state-management layer.
- Random sorting is sufficient for visual variation but may not provide a uniformly random deck distribution.
- Timer rendering is throttled to 250 ms, while internal elapsed values retain millisecond precision.
- Emoji symbols provide zero-install assets but can render differently across platforms.
- `dvh` sizing improves viewport fitting but older browsers may require fallback handling.
