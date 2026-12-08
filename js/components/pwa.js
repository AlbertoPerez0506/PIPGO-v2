/* =====================================================
   PIPGO · PWA RUNTIME
   Registro del service worker e instalación.
   ===================================================== */
(function () {
    'use strict';

    let deferredPrompt = null;
    let registration = null;

    async function register() {
        if (!('serviceWorker' in navigator)) return null;
        try {
            registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
            return registration;
        } catch (error) {
            if (window.Logger) Logger.warn('PipGo PWA: service worker no disponible.', error);
            return null;
        }
    }

    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        deferredPrompt = event;
        window.dispatchEvent(new CustomEvent('pipgo:install-ready'));
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        if (window.Toast) Toast.success('PipGo se instaló correctamente.');
    });

    async function install() {
        if (!deferredPrompt) return false;
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        return choice?.outcome === 'accepted';
    }

    function canInstall() { return Boolean(deferredPrompt); }

    function isStandalone() {
        return Boolean(
            window.matchMedia?.('(display-mode: standalone)').matches ||
            window.navigator.standalone
        );
    }

    window.PipGoPWA = { register, install, canInstall, isStandalone, getRegistration: () => registration };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', register, { once: true });
    } else {
        register();
    }
})();