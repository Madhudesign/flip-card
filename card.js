$(document).ready(function () {
    const symbols = ['🎄', '🎅🏻', '🔔', '🎁', '🎀', '🪩', '☃️', '🦌', '❄️', '🍪', '🕯️', '⭐'];
    const HINT_THRESHOLD = 3;
    const BEST_TIME_KEY = 'memory_magic_best_time_ms';

    const gameboard = $('.game-board');
    const timerDisplay = $('#timerDisplay');
    const bestTimeDisplay = $('#bestTimeDisplay');
    const winBanner = $('#winBanner');
    const finalTimeDisplay = $('#finalTimeDisplay');

    let flippedcards = [];
    let canclick = true;
    let missCounts = {};
    let matchedPairs = 0;
    let totalPairs = symbols.length;

    // Timer state (ms)
    let startTime = null;
    let elapsedMs = 0;
    let timerInterval = null;
    let gameStarted = false;
    let gameFinished = false;

    function formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function loadBestTime() {
        try {
            const saved = localStorage.getItem(BEST_TIME_KEY);
            const parsed = saved ? Number(saved) : NaN;
            if (Number.isFinite(parsed) && parsed > 0) {
                bestTimeDisplay.text(formatTime(parsed));
                return parsed;
            }
        } catch (e) {
            // Ignore storage errors in restricted iframes
        }
        bestTimeDisplay.text('--:--');
        return null;
    }

    function saveBestTimeIfFaster(timeMs) {
        const currentBest = loadBestTime();
        if (currentBest === null || timeMs < currentBest) {
            try {
                localStorage.setItem(BEST_TIME_KEY, String(timeMs));
            } catch (e) {
                // Ignore storage errors in restricted iframes
            }
            bestTimeDisplay.text(formatTime(timeMs));
        }
    }

    function startTimer() {
        if (timerInterval) return;
        startTime = performance.now() - elapsedMs;
        timerInterval = setInterval(() => {
            elapsedMs = performance.now() - startTime;
            timerDisplay.text(formatTime(elapsedMs));
        }, 250);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        if (startTime !== null) {
            elapsedMs = performance.now() - startTime;
            timerDisplay.text(formatTime(elapsedMs));
        }
    }

    function applyHintGlowForSymbol(symbol) {
        gameboard.find('.card').each(function () {
            const card = $(this);
            if (card.data('symbol') === symbol && !card.hasClass('matched')) {
                card.addClass('hint-glow');
            }
        });
    }

    function clearHintGlowForSymbol(symbol) {
        gameboard.find('.card').each(function () {
            const card = $(this);
            if (card.data('symbol') === symbol) {
                card.removeClass('hint-glow');
            }
        });
    }

    function initGame() {
        stopTimer();
        flippedcards = [];
        canclick = true;
        missCounts = {};
        matchedPairs = 0;
        startTime = null;
        elapsedMs = 0;
        gameStarted = false;
        gameFinished = false;

        timerDisplay.text('00:00');
        winBanner.attr('hidden', true);
        loadBestTime();

        const gamecards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
        totalPairs = symbols.length;

        const cols = 4;
        const rows = Math.ceil(gamecards.length / cols);
        gameboard.css({
            '--cols': cols,
            '--rows': rows,
            'aspect-ratio': `${cols} / ${rows}`
        });

        gameboard.empty();
        gamecards.forEach(symbol => {
            const card = $(`
                <div class="card">
                    <div class="card-inner">
                        <div class="card-front">${symbol}</div>
                        <div class="card-back"></div>
                    </div>
                </div>
            `);
            card.data('symbol', symbol);
            gameboard.append(card);
        });

        gameboard.off('click', '.card').on('click', '.card', function () {
            const card = $(this);
            if (
                !canclick ||
                gameFinished ||
                card.hasClass('flipped') ||
                card.hasClass('matched') ||
                flippedcards.length >= 2
            ) {
                return;
            }

            if (!gameStarted) {
                gameStarted = true;
                startTimer();
            }

            card.addClass('flipped');
            flippedcards.push(card);

            if (flippedcards.length === 2) {
                canclick = false;
                const [card1, card2] = flippedcards;
                const sym1 = card1.data('symbol');
                const sym2 = card2.data('symbol');
                const match = sym1 === sym2;

                setTimeout(() => {
                    if (match) {
                        card1.add(card2).addClass('matched').removeClass('hint-glow');
                        clearHintGlowForSymbol(sym1);
                        matchedPairs += 1;

                        if (matchedPairs === totalPairs) {
                            gameFinished = true;
                            stopTimer();
                            saveBestTimeIfFaster(elapsedMs);
                            finalTimeDisplay.text(formatTime(elapsedMs));
                            winBanner.removeAttr('hidden');
                        }
                    } else {
                        card1.add(card2).removeClass('flipped');

                        missCounts[sym1] = (missCounts[sym1] || 0) + 1;
                        if (sym2 !== sym1) {
                            missCounts[sym2] = (missCounts[sym2] || 0) + 1;
                        }

                        if (missCounts[sym1] >= HINT_THRESHOLD) {
                            applyHintGlowForSymbol(sym1);
                        }
                        if (sym2 !== sym1 && missCounts[sym2] >= HINT_THRESHOLD) {
                            applyHintGlowForSymbol(sym2);
                        }
                    }

                    flippedcards = [];
                    canclick = true;
                }, 800);
            }
        });
    }

    $('#restartBtn').on('click', initGame);

    $('.floating-background').empty();
    for (let i = 0; i < 18; i++) {
        const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        const randomLeft = Math.random() * 100;
        const randomDelay = -Math.random() * 10;

        $('.floating-background').append(`
            <div class="floating-symbol"
                style="left:${randomLeft}%; animation-delay:${randomDelay}s">
                ${randomSymbol}
            </div>
        `);
    }

    initGame();
});