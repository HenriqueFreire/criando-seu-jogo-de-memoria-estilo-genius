const GeniusAudio = (() => {
    let ctx = null;
    let muted = false;

    // Frequências inspiradas no Simon/Genius clássico (E4, A4, C#4, E3)
    const PAD_FREQS = [329.63, 440.0, 277.18, 164.81];

    const ensureContext = () => {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    };

    const playNote = (freq, duration = 0.28, type = 'triangle', peak = 0.16) => {
        if (muted) return;
        const audio = ensureContext();
        if (!audio) return;

        const now = audio.currentTime;
        const osc = audio.createOscillator();
        const gain = audio.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(now);
        osc.stop(now + duration);
    };

    return {
        unlock: () => ensureContext(),
        toggleMute: () => {
            muted = !muted;
            return muted;
        },
        playPad: (colorIndex, durationMs = 360) => {
            const freq = PAD_FREQS[colorIndex] ?? 261.63;
            playNote(freq, durationMs / 1000, 'triangle', 0.18);
        },
        playLevelUp: () => {
            playNote(523.25, 0.12, 'sine', 0.12);
            setTimeout(() => playNote(659.25, 0.16, 'sine', 0.12), 90);
        },
        playError: () => {
            playNote(130.81, 0.24, 'sawtooth', 0.14);
            setTimeout(() => playNote(98.0, 0.34, 'sawtooth', 0.15), 140);
        },
        playStart: () => {
            PAD_FREQS.forEach((f, idx) => {
                setTimeout(() => playNote(f, 0.09, 'sine', 0.09), idx * 55);
            });
        },
    };
})();
