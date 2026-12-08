/* =====================================================
   PIPGO · ONBOARDING
   Primera visita, sin tocar autenticación ni navegación.
   ===================================================== */
(function () {
    'use strict';

    const KEY = 'pipgo_onboarding_seen';
    const copy = [
        ['Descubre lo que hay cerca de ti', 'Encuentra productos locales, conoce a quienes los crean y compra con confianza.'],
        ['Tu negocio también puede crecer', 'Publica tus productos, llega a más personas y muestra lo mejor de tu comunidad.'],
        ['Conecta de forma sencilla', 'Guarda tus favoritos, sigue vendedores y conversa directamente con quien vende.']
    ];
    let index = 0;
    let overlay;

    function setSlide(nextIndex) {
        index = Math.max(0, Math.min(nextIndex, copy.length - 1));
        document.querySelectorAll('[data-onboarding-slide]').forEach((slide) => {
            slide.classList.toggle('is-visible', Number(slide.dataset.onboardingSlide) === index);
        });
        const dots = document.querySelectorAll('.onboarding-progress span');
        dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
        const title = document.getElementById('onboarding-title');
        const description = document.getElementById('onboarding-description');
        const nextButton = document.getElementById('onboarding-next');
        if (title) title.textContent = copy[index][0];
        if (description) description.textContent = copy[index][1];
        if (nextButton) {
            nextButton.innerHTML = index === copy.length - 1
                ? 'Entrar a PipGo <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
                : 'Siguiente <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
        }
    }

    function close() {
        if (!overlay) return;
        Storage.set(KEY, true);
        overlay.classList.add('hidden');
        document.body.classList.remove('onboarding-open');
    }

    function init() {
        overlay = document.getElementById('pipgo-onboarding');
        if (!overlay || Storage.get(KEY, false) === true) return;
        overlay.classList.remove('hidden');
        document.body.classList.add('onboarding-open');
        setSlide(0);

        document.getElementById('onboarding-skip')?.addEventListener('click', close);
        document.getElementById('onboarding-next')?.addEventListener('click', () => {
            if (index >= copy.length - 1) close();
            else setSlide(index + 1);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }

    window.PipGoOnboarding = { close, reset: () => Storage.remove(KEY) };
})();