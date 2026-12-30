(() => {
    const BEST_KEY = 'dio_genius_best_score';
    const KEY_MAP = {
        KeyQ: 0, Digit1: 0, Numpad1: 0,
        KeyW: 1, Digit2: 1, Numpad2: 1,
        KeyA: 2, Digit3: 2, Numpad3: 2,
        KeyS: 3, Digit4: 3, Numpad4: 3,
    };

    const board = document.getElementById('genius-board');
    const pads = Array.from(document.querySelectorAll('.pad'));
    const elScore = document.getElementById('score');
    const elBest = document.getElementById('best-score');
    const elLevel = document.getElementById('level');
    const elStatus = document.getElementById('status');
    const btnStart = document.getElementById('btn-start');
    const btnStrict = document.getElementById('btn-strict');
    const btnMute = document.getElementById('btn-mute');

    let order = [];
    let clickedOrder = [];
    let score = 0;
    let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
    let strictMode = false;
    let isPlaying = false;
    let isShowingSequence = false;
    let timers = [];

    const schedule = (fn, delay) => {
        const id = setTimeout(fn, delay);
        timers.push(id);
        return id;
    };

    const clearTimers = () => {
        timers.forEach((id) => clearTimeout(id));
        timers = [];
    };

    const setPadsDisabled = (disabled) => {
        pads.forEach((pad) => {
            pad.disabled = disabled;
        });
    };

    const updateHud = () => {
        elScore.textContent = String(score);
        elBest.textContent = String(bestScore);
        elLevel.textContent = isPlaying ? String(order.length).padStart(2, '0') : '--';
    };

    const flashPad = (colorIndex, duration = 360) => {
        const pad = pads[colorIndex];
        if (!pad) return;
        pad.classList.add('selected');
        GeniusAudio.playPad(colorIndex, duration);
        schedule(() => pad.classList.remove('selected'), duration);
    };

    const getStepTiming = () => {
        // Acelera progressivamente a cada rodada
        const flashMs = Math.max(220, 460 - order.length * 18);
        const gapMs = Math.max(95, 220 - order.length * 9);
        return { flashMs, gapMs };
    };

    const playSequence = () => {
        isShowingSequence = true;
        clickedOrder = [];
        setPadsDisabled(true);
        elStatus.textContent = 'Observe a sequência...';

        const { flashMs, gapMs } = getStepTiming();
        const step = flashMs + gapMs;

        order.forEach((colorIndex, idx) => {
            schedule(() => flashPad(colorIndex, flashMs), 380 + idx * step);
        });

        schedule(() => {
            isShowingSequence = false;
            setPadsDisabled(false);
            elStatus.textContent = 'Sua vez!';
        }, 380 + order.length * step);
    };

    const nextRound = () => {
        const nextColor = Math.floor(Math.random() * 4);
        order.push(nextColor);
        updateHud();
        playSequence();
    };

    const handleError = () => {
        GeniusAudio.playError();
        board.classList.remove('error-shake');
        void board.offsetWidth;
        board.classList.add('error-shake');
        setPadsDisabled(true);

        if (strictMode) {
            isPlaying = false;
            elStatus.textContent = 'Errou! Fim de jogo.';
            btnStart.textContent = 'REINICIAR';
            updateHud();
            return;
        }

        elStatus.textContent = 'Ops! Tente de novo...';
        schedule(() => playSequence(), 1050);
    };

    const checkOrder = () => {
        const lastIdx = clickedOrder.length - 1;
        if (clickedOrder[lastIdx] !== order[lastIdx]) {
            handleError();
            return;
        }

        if (clickedOrder.length === order.length) {
            score += 1;
            if (score > bestScore) {
                bestScore = score;
                localStorage.setItem(BEST_KEY, String(bestScore));
            }
            updateHud();
            setPadsDisabled(true);
            elStatus.textContent = 'Muito bem! Próxima...';
            schedule(() => GeniusAudio.playLevelUp(), 260);
            schedule(() => nextRound(), 950);
        }
    };

    const handlePlayerInput = (colorIndex) => {
        if (!isPlaying || isShowingSequence) return;
        GeniusAudio.unlock();
        flashPad(colorIndex, 240);
        clickedOrder.push(colorIndex);
        checkOrder();
    };

    const startGame = () => {
        clearTimers();
        GeniusAudio.unlock();
        GeniusAudio.playStart();
        pads.forEach((p) => p.classList.remove('selected'));

        order = [];
        clickedOrder = [];
        score = 0;
        isPlaying = true;
        btnStart.textContent = 'REINICIAR';
        elStatus.textContent = 'Preparando...';
        updateHud();

        schedule(() => nextRound(), 450);
    };

    pads.forEach((pad) => {
        pad.addEventListener('click', () => {
            handlePlayerInput(Number(pad.dataset.color));
        });
    });

    btnStart.addEventListener('click', startGame);

    btnStrict.addEventListener('click', () => {
        strictMode = !strictMode;
        btnStrict.classList.toggle('active', strictMode);
        btnStrict.setAttribute('aria-pressed', String(strictMode));
        btnStrict.querySelector('span').textContent = strictMode ? 'ON' : 'OFF';
    });

    btnMute.addEventListener('click', () => {
        GeniusAudio.unlock();
        const muted = GeniusAudio.toggleMute();
        btnMute.textContent = muted ? '🔇' : '🔊';
    });

    window.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        if (e.code === 'KeyM') {
            const muted = GeniusAudio.toggleMute();
            btnMute.textContent = muted ? '🔇' : '🔊';
            return;
        }
        if (e.code === 'Enter' && !isPlaying) {
            startGame();
            return;
        }
        if (e.code in KEY_MAP) {
            handlePlayerInput(KEY_MAP[e.code]);
        }
    });

    setPadsDisabled(true);
    updateHud();
})();
