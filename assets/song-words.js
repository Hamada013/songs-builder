/* The songs' words (subtitle files). They never go into this public repository: the therapist adds the files once on a
 * device signed in with the clinic account, they go to the clinic's private database (songWords/{song}), and every
 * signed-in device fetches them from there and keeps a copy. Lines: { song: [[start, end, text], …] }. */
((root) => {
    'use strict';
    const WAITING = 'songs-lines-v1', COPY = 'songs-words-v1', FRESH = 36e5, RETRY = 6e4;
    const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
    const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
    const waiting = () => read(WAITING, {}), copy = () => read(COPY, { at: 0, songs: {} }), filed = {};
    const linesOf = song => (waiting()[song.id] || filed[song.id] || copy().songs[song.id] || []).filter(line => line[0] < (song.end || 1e9));
    let changed = () => {}, busy = null, tried = 0;

    // The clinic connection of this device (assets/speech-sync.js), or null when it is not signed in.
    async function connect() {
        if (!root.SpeechSync?.state() || !navigator.onLine) return null;
        const clinic = await root.SpeechSync.load(), user = clinic.a.currentUser; if (!user) return null;
        return { ...clinic, owner: !user.isAnonymous, place: id => clinic.store.doc(clinic.db, 'songWords', id) };
    }
    async function send(clinic) {
        for (const [id, lines] of Object.entries(waiting())) {
            await clinic.store.setDoc(clinic.place(id), { lines: JSON.stringify(lines), updated: new Date().toISOString() });
            const kept = copy(), left = waiting(); kept.songs[id] = lines; if (write(COPY, kept)) { delete left[id]; write(WAITING, left); }
        }
    }
    async function fetchAll(clinic) {
        const list = (await clinic.store.getDocs(clinic.store.collection(clinic.db, 'songWords'))).docs;
        write(COPY, { at: Date.now(), songs: Object.fromEntries(list.map(entry => [entry.id, JSON.parse(entry.data().lines)])) }); changed();
    }
    // Sends what waits on this device (clinic account only), then refreshes the copy. → 'sent' | 'ok' | 'off' | 'refused' | 'failed'
    function sync(force = false) {
        if (busy) return force ? busy.then(() => sync(true)) : busy;
        const old = Date.now() - copy().at > FRESH, has = Object.keys(waiting()).length;
        if (!force && (!old && !has || Date.now() - tried < RETRY)) return Promise.resolve('ok');
        return busy = (async () => {
            try {
                const clinic = await connect(); if (!clinic) return 'off'; tried = Date.now();
                const sends = clinic.owner && Object.keys(waiting()).length > 0; if (sends) await send(clinic);
                if (force || old) await fetchAll(clinic);
                return sends ? 'sent' : clinic.owner ? 'ok' : 'off';
            } catch (error) { return String(error?.code || '').includes('permission') ? 'refused' : 'failed'; }
        })().finally(() => { busy = null; });
    }
    function add(list) { const all = { ...waiting(), ...list }; if (!write(WAITING, all)) return Promise.resolve('full'); changed(); return sync(true); }
    async function remove(id) {
        const left = waiting(), kept = copy(); delete left[id]; write(WAITING, left);
        try { const clinic = await connect(); if (clinic?.owner) { await clinic.store.deleteDoc(clinic.place(id)); delete kept.songs[id]; write(COPY, kept); } } catch { return false; } finally { changed(); }
        return true;
    }
    // Files named after their song (sinjab.srt) go to that song; any other single file goes to the song that is open.
    async function addFiles(files, song) {
        const list = {}, unknown = [];
        for (const file of files) {
            const named = root.Songs.SONGS.find(entry => entry.id === file.name.replace(/\.[^.]*$/, '')), target = named || (files.length === 1 ? song : null), lines = target ? root.SongTiming.parse(await file.text()) : [];
            if (lines.length) list[target.id] = lines; else unknown.push(file.name);
        }
        return { count: Object.keys(list).length, unknown, result: Object.keys(list).length ? await add(list) : 'none' };
    }
    const SAID = { sent: 'وصلت إلى كل الأجهزة.', ok: 'وصلت إلى كل الأجهزة.', off: 'محفوظة على هذا الجهاز فقط. سجّل الدخول بحساب العيادة لتصل إلى كل الأجهزة.', refused: 'لم تسمح قاعدة البيانات بالإرسال. انشر القواعد الجديدة ثم أعد المحاولة.', failed: 'تعذّر الإرسال الآن. ستُرسل لاحقاً وحدها.', full: 'مساحة هذا الجهاز ممتلئة.', none: 'لم أجد أسطراً في هذا الملف.' };
    const explain = ({ count, unknown, result }) => (count > 1 ? `${count} أغانٍ. ` : '') + SAID[result] + (count && unknown.length ? ` لم أعرف أغنية: ${unknown.join('، ')}` : '');

    // On this Mac the files also sit in the git-ignored lyrics/ folder.
    async function start(whenChanged) {
        changed = whenChanged;
        if (['localhost', '127.0.0.1'].includes(location.hostname)) { await Promise.all(root.Songs.SONGS.map(async song => { try { const answer = await fetch(`lyrics/${song.id}.srt`); if (answer.ok) filed[song.id] = root.SongTiming.parse(await answer.text()); } catch {} })); changed(); }
        sync();
    }
    root.SongWords = { start, sync, linesOf, addFiles, explain, remove, waits: id => !!waiting()[id], shared: id => !!copy().songs[id] };
})(window);
