/* Offline copy of the app itself (the songs always need the internet). Off on a local preview, so edits show at once. */
(() => {
    'use strict';
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    let reloading = false, had = !!navigator.serviceWorker.controller; // the very first worker is not a new version
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } had = true; });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(registration => {
        // A new version is offered on the home screen (assets/update-note.js), never in the middle of a song; «تحديث» lets it take over.
        const offer = () => { if (registration.waiting && navigator.serviceWorker.controller) UpdateNote.offer(() => registration.waiting ? registration.waiting.postMessage('ACTIVATE') : location.reload()); };
        const follow = worker => worker?.addEventListener('statechange', () => { if (worker.state === 'installed') offer(); });
        offer(); follow(registration.installing); registration.addEventListener('updatefound', () => follow(registration.installing));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) registration.update().catch(() => {}); });
    }).catch(() => {});
})();
