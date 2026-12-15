/* Offline copy of the app itself (the songs always need the internet). Off on a local preview, so edits show at once. */
(() => {
    'use strict';
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    let reloading = false; const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(registration => {
        // A new version takes over only on the home screen, never in the middle of a song.
        const apply = () => { if (registration.waiting && navigator.serviceWorker.controller && document.body.dataset.view === 'home') registration.waiting.postMessage('ACTIVATE'); };
        apply(); setInterval(apply, 5000);
    }).catch(() => {});
})();
