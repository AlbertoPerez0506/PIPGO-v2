/* =====================================================
   PIPGO · SOUND SERVICE
   Microsonidos propios con Web Audio API; sin assets externos.
   ===================================================== */
(function () {
    'use strict';

    const STORAGE_KEY = 'pref_sounds_enabled';
    let audioContext = null;

    function isEnabled() {
        if (window.AppState && typeof AppState.prefSoundsEnabled === 'boolean') {
            return AppState.prefSoundsEnabled;
        }
        return Storage.get(STORAGE_KEY, false) === true;
    }

    function ensureContext() {
        if (!audioContext) {
            const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextCtor) return null;
            audioContext = new AudioContextCtor();
        }
        if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
        return audioContext;
    }

    function play(name = 'tap') {
        if (!isEnabled()) return;
        const ctx = ensureContext();
        if (!ctx) return;

        const presets = {
            tap:     { start: 420, end: 560, duration: 0.065, volume: 0.035, type: 'sine' },
            success: { start: 520, end: 760, duration: 0.14, volume: 0.045, type: 'sine' },
            notify:  { start: 660, end: 880, duration: 0.11, volume: 0.035, type: 'triangle' }
        };
        const tone = presets[name] || presets.tap;
        const now = ctx.currentTime;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = tone.type;
        oscillator.frequency.setValueAtTime(tone.start, now);
        oscillator.frequency.exponentialRampToValueAtTime(tone.end, now + tone.duration);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(tone.volume, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);

        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start(now);
        oscillator.stop(now + tone.duration + 0.02);
    }

    function setEnabled(enabled) {
        const value = Boolean(enabled);
        if (window.AppState) AppState.prefSoundsEnabled = value;
        Storage.set(STORAGE_KEY, value);
        if (value) play('success');
        return value;
    }

    function bindInteractions() {
        document.addEventListener('click', (event) => {
            const target = event.target.closest?.(
                '.btn-primary, .btn-outline, .nav-item, .product-card, .home-search-trigger, .home-filter-chip, .icon-btn, .gallery-arrow, .gallery-close, .onboarding-next'
            );
            if (target) play('tap');
        }, { passive: true });
    }

    window.SoundService = { play, isEnabled, setEnabled };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindInteractions, { once: true });
    } else {
        bindInteractions();
    }
})();