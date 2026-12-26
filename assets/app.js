/* «يلا نغني»: home → songs → one song with its picture board. Therapist pages open with the 013 lock. */
(() => {
    'use strict';
    const $ = selector => document.querySelector(selector), P = window.SongsProgress, pic = window.SongPictures.svg;
    const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const ICON = {
        tools: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>',
        child: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 3.7-6 7.5-6s6.700 2 7.500 6"/>', report: '<path d="M4 4v16h16"/><path d="m7 15 4-4 3 2 5-6"/>', plan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
        clock: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>', words: '<path d="M5 19 10.500 5h1L17 19M7 14.500h8M20 19v-7"/>',
        chat: '<path d="M4 20l1.300-3.900A8 8 0 1 1 8 19z"/><path d="M9.200 9.300c.3 2 1.600 3.400 3.600 4.100l1.100-1.100 1.800.8-.4 1.600c-3.400.2-6.600-3-6.400-6.400l1.600-.4.8 1.800z"/>', globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 2.500 14.500 0 17M12 3.500c-2.500 2.500-2.500 14.500 0 17"/>'
    };
    const T = {
        ar: { start: 'يلا نغني', love: 'أغنية مفضلة', logo: 'افتح الأغاني', songs: 'الأغاني', home: 'الرئيسية', lang: 'English songs', sing: 'الأغنية مستمرة والبطاقات تضيء', show: 'تتوقف الأغنية وتكبر البطاقة، ثم تكمل', wait: 'تتوقف الأغنية وتنتظر كلمة الطفل', said: 'قالها بصوته', offline: 'تحتاج الأغنية إلى الإنترنت.', gone: 'هذا الفيديو غير متاح الآن.', loading: 'الأغنية قادمة…', retry: 'إعادة المحاولة', waitFor: 'ما الكلمة؟', help: 'كيف يعمل التطبيق؟', noChild: 'افتح حساب طفل أولاً ليُحفظ تقدمه.', lyrics: 'كلمات الأغنية', video: 'الأغنية', addLines: 'أضف نص الأغنية (SRT)' },
        en: { start: "Let's sing", love: 'Favourite song', logo: 'Open the songs', songs: 'Songs', home: 'Home', lang: 'الأغاني العربية', sing: 'The song plays and the cards light up', show: 'The song stops, the card grows, then it goes on', wait: 'The song stops and waits for the child', said: 'Said it aloud', offline: 'The song needs the internet.', gone: 'This video is not available now.', loading: 'The song is coming…', retry: 'Try again', waitFor: 'What is the word?', help: 'How does it work?', noChild: 'Open a child account first to save progress.', lyrics: 'Song words', video: 'The song', addLines: 'Add the song text (SRT)' }
    };
    const get = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } }, put = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
    const TIMES = 'songs-timing-v1';
    const savedTimes = () => { try { return JSON.parse(localStorage.getItem(TIMES)) || {}; } catch { return {}; } };
    // The songs' words come from the clinic's private database (assets/song-words.js).
    const linesOf = song => window.SongWords.linesOf(song);
    function wordsCame() { if (now && !now.lines.length) { now.lines = linesOf(now.song); $('#line').hidden = !now.lines.length; } if (view === 'lyrics') paintSheet(); }
    // The therapist's own taps on this device replace the song's built-in times.
    const eventsOf = song => (savedTimes()[song.id]?.map(([card, t]) => { const own = song.events.find(event => event[0] === card && Math.abs(event[2] - t) < 2.5); return own ? [card, own[1] + t - own[2], t, own[3] + t - own[2], own[4]] : [card, t, t, t + 1]; }) || song.events).slice().sort((a, b) => a[2] - b[2]);
    let lang = get('songs-lang', 'ar') === 'en' ? 'en' : 'ar', view = 'home', back = 'home', mode = ['show', 'wait'].includes(get('songs-mode', '')) ? get('songs-mode', '') : 'sing';
    const therapist = () => !!window.InterventionPlan?.isActive() && !document.body.classList.contains('speech-parent');

    let toastTimer; function toast(message) { const box = $('#toast'); box.textContent = message; box.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { box.hidden = true; }, 2600); }
    const voice = new Audio();
    function speak(id) { voice.pause(); voice.src = `assets/audio/${lang}/${id}.m4a`; now?.player?.duck(true); return new Promise(done => { const end = () => { clearTimeout(timer); voice.onended = voice.onerror = null; now?.player?.duck(false); done(); }, timer = setTimeout(end, 2500); voice.onended = voice.onerror = end; voice.play().catch(end); }); }

    // ---- Pages ----
    function show(next) {
        if (['tools', 'report', 'timing'].includes(next) && !therapist()) next = 'home';
        if (view === 'song' && next !== 'song') leaveSong();
        if (view === 'timing' && next !== 'timing') window.SongTiming.close();
        if (next !== 'song') window.SongPlan.update();
        view = next; document.body.dataset.view = next;
        document.querySelectorAll('[data-page]').forEach(page => { page.hidden = page.dataset.page !== next; });
        if (next === 'songs') { paintSongs(); window.SongWords.sync(); } if (next === 'lyrics') paintSheet(); if (next === 'help') window.SongHelp.render($('#help'), lang, therapist()); if (next === 'tools') paintTools(); if (next === 'report') window.SongReport.render($('#report')); if (next === 'timing') window.SongTiming.open($('#timing'));
        paint(); scrollTo(0, 0);
    }
    function paint() {
        const t = T[lang], page = ['tools', 'report', 'timing'].includes(view) ? 'ar' : lang;
        document.documentElement.lang = page; document.documentElement.dir = page === 'ar' ? 'rtl' : 'ltr';
        const label = (el, text) => { el.setAttribute('aria-label', text); el.title = text; };
        label($('#go-home'), t.home); label($('#leave'), t.songs); label($('#lyrics-back'), t.songs); label($('#open-lyrics'), t.lyrics); label($('#lyrics-video'), t.video); $('#add-lines span').textContent = t.addLines; $('#switch-lang').textContent = lang === 'ar' ? 'EN' : 'ع'; label($('#switch-lang'), t.lang); $('#switch-lang').hidden = !['home', 'songs'].includes(view);
        $('#start').textContent = t.start; $('#open-help').innerHTML = pic('help') + `<span>${t.help}</span>`; label($('#logo'), t.logo); $('#songs-title').textContent = t.songs;
        label($('#mode'), t[mode]); $('#mode').dataset.mode = mode; $('#mode').innerHTML = pic(mode); label($('#said'), t.said);
        $('#open-tools').hidden = !therapist() || view === 'tools'; document.body.classList.toggle('words', get('songs-words', '') === 'on');
    }
    // The child's favourite songs come first the next time the page opens; a tap on the heart never moves the songs under the finger.
    function paintSongs() {
        const loved = P.loves(), list = window.Songs.SONGS.filter(song => song.lang === lang);
        $('#tiles').replaceChildren(...[...list.filter(song => loved.includes(song.id)), ...list.filter(song => !loved.includes(song.id))].map(song => {
            const box = document.createElement('div'), b = document.createElement('button'), heart = document.createElement('button'); box.className = 'song'; b.type = heart.type = 'button';
            b.className = 'tile'; b.dataset.song = song.id; b.innerHTML = `${pic(song.cover)}<span>${song.title}</span>`; b.onclick = () => openSong(song);
            heart.className = 'love'; heart.innerHTML = window.SuiteMotion?.heart() || ''; heart.setAttribute('aria-label', `${T[lang].love}: ${song.title}`); heart.title = T[lang].love; heart.setAttribute('aria-pressed', loved.includes(song.id));
            heart.onclick = () => heart.setAttribute('aria-pressed', P.love(song.id)); box.append(b, heart); return box;
        }));
    }

    // ---- One song ----
    let now = null;
    function openSong(song) {
        show('song'); $('#song-title').textContent = song.title;
        now = { song, player: null, events: eventsOf(song), lines: linesOf(song), shown: null, at: 0, last: 0, waiting: null, pop: null, state: 'idle', group: -1, rate: 1, heard: new Set(), timer: 0, lit: null,
            session: { id: `s${Date.now()}`, date: new Date().toISOString(), song: song.id, lang: song.lang, watched: 0, records: [], requests: { again: 0, stop: 0, play: 0, slow: 0 }, taps: {}, by: therapist() ? 'therapist' : 'parents' } };
        const words = window.Songs.REQUESTS[song.lang];
        $('#asks').replaceChildren(...[['again', again], ['play', goOrStop], ['slow', slower]].map(([id, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'icon asking'; b.dataset.ask = id; b.setAttribute('aria-label', words[id]); b.innerHTML = pic(id); b.onclick = fn; return b; }));
        paintRate(1);
        $('#board').classList.remove('waiting'); turnTo(0);
        $('#line').hidden = !now.lines.length; $('#line').replaceChildren(); startVideo(); if (therapist() && !P.active()) toast(T[lang].noChild);
    }
    const showWord = id => [...document.querySelectorAll('#line .gap-word')].filter(word => !id || word.dataset.word === id).slice(0, id ? 1 : undefined).forEach(word => word.classList.remove('gap-word'));
    function paintLine(t) {
        if (!now.lines.length) return; const line = now.lines.find(([from, to]) => t >= from - .05 && t < to + .25) || null; if (line === now.shown) return; now.shown = line;
        const asked = mode !== 'wait' || !line ? [] : now.events.filter(event => event[2] > now.at && event[2] >= line[0] - .1 && event[2] <= line[1] + .1).map(event => event[0]);
        $('#line').replaceChildren(...(line ? window.Songs.wordsOf(now.song, line[2]) : []).flatMap(word => { const card = window.Songs.cardIn(now.song, word), span = document.createElement('span'); span.textContent = word; if (card) span.dataset.word = card[0]; if (card) span.className = `hit ${card[2]}${asked.includes(card[0]) ? ' gap-word' : ''}`; return [span, ' ']; }));
    }
    const askOf = id => $(`#asks [data-ask="${id}"]`), cardOf = id => $(`#board [data-card="${id}"]`);
    // Three cards at a time, in song order; they stay still while their words are sung, then the next three come.
    function turnTo(group) {
        if (!now || now.group === group) return; now.group = group; now.lit = null;
        const board = $('#board'); board.classList.remove('turn'); void board.offsetWidth; board.classList.add('turn');
        board.replaceChildren(...now.events.slice(group * 3, group * 3 + 3).map(([id]) => { const [, word, kind] = now.song.cards.find(card => card[0] === id), b = document.createElement('button'); b.type = 'button'; b.className = `card ${kind}`; b.dataset.card = id; b.setAttribute('aria-label', word); b.innerHTML = `${pic(id)}<b>${word}</b>`; b.onclick = () => tapCard(id); return b; }));
    }
    const groupOf = event => Math.floor(now.events.indexOf(event) / 3);
    function follow(t) {
        const next = now.events.findIndex(event => event[3] > t), at = next < 0 ? now.events.length - 1 : next; turnTo(Math.floor(at / 3));
        [...$('#board').children].forEach((card, i) => card.classList.toggle('past', next < 0 || now.group * 3 + i < next));
    }
    async function startVideo() {
        const mine = now, box = $('#video-message'); box.innerHTML = `${pic(now.song.cover)}<span>${T[lang].loading}</span>`; box.hidden = false;
        try {
            const player = await window.SongPlayer.create($('#video'), mine.song, { state: state => now === mine && changed(state), rate: rate => now === mine && paintRate(rate), error: () => now === mine && problem('gone') });
            if (now !== mine) { player?.destroy(); return; }
            mine.player = player; if (mine.wanted) player.play(); clearInterval(mine.timer); mine.timer = setInterval(watch, 60); await player.ready; if (now === mine) box.hidden = true;
        } catch (error) { if (now === mine) problem(error.message === 'offline' ? 'offline' : 'gone'); }
    }
    function problem(kind) {
        const t = T[lang], box = $('#video-message'); box.innerHTML = `${pic(now.song.cover)}<span>${t[kind]}</span><button type="button">${t.retry}</button>`; box.hidden = false;
        box.querySelector('button').onclick = () => { now.player?.destroy(); now.player = null; startVideo(); };
    }
    function changed(state) {
        now.state = state; now.started ||= state === 'playing';
        if (state === 'playing') { endWait(); endPop(); } // started again with YouTube's own button
        const playing = state === 'playing' || !!now.waiting || !!now.pop, words = window.Songs.REQUESTS[now.song.lang], id = playing ? 'stop' : 'play', slot = askOf('stop') || askOf('play');
        if (slot.dataset.ask !== id) { slot.dataset.ask = id; slot.setAttribute('aria-label', words[id]); slot.innerHTML = pic(id); }
        askOf('again').classList.toggle('next', state === 'ended');
        if (state === 'ended') { now.ended = true; light(null); }
        if (state !== 'playing') save();
    }
    // Just before the word, but not before the word ahead of it has ended.
    const stopAt = (event, i) => Math.max(event[2] - .3, Math.min(event[2] - .05, now.events[i - 1]?.[3] ?? 0));
    function watch() {
        if (!now?.player || now.state !== 'playing' || now.waiting || now.pop) return;
        const t = now.player.time(); if (t < (now.song.end || 1e9)) now.heard.add(Math.floor(t)); if (t < now.last - .5) now.at = t; now.last = t; paintLine(t); follow(t); // moved back on YouTube's own bar
        if (mode === 'show') { const next = now.events.find(event => !event[4] && event[3] - .05 <= t && t < event[3] + .5 && event[3] > now.at); if (next) { showPop(next); return; } }
        if (mode === 'wait') { const next = now.events.find((event, i) => event[2] > now.at && stopAt(event, i) <= t && t < event[2] + .4); if (next) { wait(next); return; } }
        light(now.events.find(event => t >= event[1] && t < event[3]) || null);
    }
    // By place, not by name: the same word may come twice among the three (شكراً، عفواً، شكراً).
    const placeOf = event => event ? now.events.indexOf(event) - now.group * 3 : -1;
    function light(event) { if (now.lit === event) return; now.lit = event; [...$('#board').children].forEach((card, i) => card.classList.toggle('lit', i === placeOf(event))); }
    // The song stops right after the word was sung, its card fills the board and says the word, then the song goes on.
    async function showPop(event) {
        const mine = now, id = event[0], [, word, kind] = now.song.cards.find(card => card[0] === id), turn = now.pop = {}; turnTo(groupOf(event)); now.at = event[3]; now.player.pause(); light(null);
        const pop = $('#pop'); pop.className = `card ${kind}`; pop.setAttribute('aria-label', word); pop.innerHTML = `${pic(id)}<b>${word}</b>`; pop.hidden = false; $('#board').classList.add('behind');
        await Promise.all([speak(id), new Promise(done => { turn.done = done; setTimeout(done, 3000); })]);
        if (now === mine && now.pop === turn) { endPop(); now.player.play(); }
    }
    function endPop() { $('#pop').hidden = true; $('#board').classList.remove('behind'); if (now?.pop) { now.pop = null; light(null); } }
    // The song stops just before the word; the child taps the card or says it. After 5 seconds the card shows itself.
    function wait(event) {
        turnTo(groupOf(event)); now.at = event[2]; now.waiting = { id: event[0], event, at: event[2], helped: false }; now.player.pause(); light(null);
        $('#board').classList.add('waiting'); $('#said').hidden = false; $('#live').textContent = T[lang].waitFor;
        now.waiting.timer = setTimeout(hint, 5000);
    }
    function hint() { if (!now?.waiting) return; now.waiting.helped = true; $('#board').children[placeOf(now.waiting.event)].classList.add('hint'); }
    function endWait() { const w = now.waiting; if (!w) return null; clearTimeout(w.timer); now.waiting = null; $('#board').classList.remove('waiting'); $('#said').hidden = true; document.querySelectorAll('#board .card').forEach(card => card.classList.remove('hint', 'miss')); return w; }
    async function answer(how) {
        const w = endWait(), mine = now; showWord(w.id); mine.session.records.push({ key: w.id, outcome: w.helped ? 'helped' : 'independent', how, wrong: w.wrong || 0 }); light(w.event);
        if (how === 'tap') await speak(w.id); if (now !== mine) return;
        mine.player.seek(w.at - .15); mine.player.play(); save();
    }
    function tapCard(id) {
        now.session.taps[id] = (now.session.taps[id] || 0) + 1;
        if (now.waiting) { if (id === now.waiting.id) { answer('tap'); return; } now.waiting.wrong = (now.waiting.wrong || 0) + 1; speak(id); cardOf(id).classList.add('miss'); hint(); return; }
        speak(id); const card = cardOf(id); card.classList.add('lit'); setTimeout(() => { if (now?.lit?.[0] !== id) card.classList.remove('lit'); }, 900);
    }
    function ask(id) { now.session.requests[id]++; speak(id); }
    function again() {
        ask('again'); if (!now.player) { now.wanted = true; return; } endWait(); endPop(); const t = now.player.time(), start = now.song.start || 0;
        // The line being sung; right after a line starts, the one before it. After the end, the whole song.
        const to = now.state === 'ended' || now.state === 'idle' ? start : Math.max(start, now.song.lines.filter(line => line <= t - 1.2).at(-1) ?? start);
        now.at = to - .01; now.last = to; follow(to); now.player.seek(to); now.player.play();
    }
    function goOrStop() { const playing = now.state === 'playing' || now.waiting || now.pop; ask(playing ? 'stop' : 'play'); if (!now.player) { now.wanted = !now.wanted; return; } if (playing) { endWait(); endPop(); now.player.pause(); changed('paused'); } else { if (now.state === 'ended') { now.at = 0; now.player.seek(now.song.start || 0); } now.player.play(); } }
    const SPEEDS = window.Songs.SPEEDS, speedAt = rate => Math.max(0, SPEEDS.findIndex(speed => speed.rate === rate));
    function slower() { const next = SPEEDS[(speedAt(now.rate) + 1) % SPEEDS.length]; if (next.rate < 1) ask('slow'); else speak('normal'); paintRate(next.rate); now.player?.speed(next.rate); }
    function paintRate(rate) { const speed = SPEEDS[speedAt(rate)], button = askOf('slow'); now.rate = speed.rate; if (button.dataset.speed === speed.pic) return; button.dataset.speed = speed.pic; button.innerHTML = pic(speed.pic); button.setAttribute('aria-label', speed[now.song.lang]); }
    function save() {
        if (!now?.started || !P.active()) return; const length = Math.min(Math.floor(now.player?.duration() || 0), now.song.end || 1e9) - (now.song.start || 0);
        now.session.watched = now.heard.size > length * .95 || now.ended && now.heard.size > length * .8 ? 100 : length > 0 ? Math.min(100, Math.round(now.heard.size / length * 100)) : 0; now.session.finished = new Date().toISOString(); P.saveSession(now.session); window.SongPlan.update();
    }
    function leaveSong() { if (!now) return; endWait(); endPop(); save(); clearInterval(now.timer); voice.pause(); const player = now.player; now = null; player?.destroy(); $('#video').replaceChildren(); }

    // ---- The song's words with cards, to sing without the video ----
    let sheetSong = null;
    function paintSheet() {
        const song = sheetSong, text = linesOf(song); $('#lyrics-title').textContent = song.title; $('#add-lines').hidden = !!text?.length || !therapist();
        // With the therapist's text: every word in order, a card where there is one. Without it: the cards of each line.
        const lines = text?.length ? text.map(([, , words]) => window.Songs.wordsOf(song, words).map(word => [word, window.Songs.cardIn(song, word)]))
            : song.lines.map((from, i) => song.events.filter(event => event[2] >= from - .1 && event[2] < (song.lines[i + 1] ?? 1e9) - .1).map(event => song.cards.find(card => card[0] === event[0])).map(card => [card[1], card]));
        $('#sheet').replaceChildren(...lines.filter(line => line.length).map(line => { const row = document.createElement('p'); row.className = 'verse';
            row.append(...line.map(([word, card]) => { if (!card) { const span = document.createElement('span'); span.textContent = word; return span; }
                const b = document.createElement('button'); b.type = 'button'; b.className = `said-card ${card[2]}`; b.dataset.card = card[0]; b.innerHTML = `<span class="card ${card[2]}">${pic(card[0])}</span><b></b>`; b.lastChild.textContent = word; b.onclick = () => { speak(card[0]); document.querySelectorAll('#sheet .lit').forEach(other => other.classList.remove('lit')); const picture = b.firstChild; picture.classList.add('lit'); setTimeout(() => picture.classList.remove('lit'), 900); }; return b; })); return row; }));
    }
    async function addText(event) { const files = [...event.target.files]; event.target.value = ''; if (files.length) toast(window.SongWords.explain(await window.SongWords.addFiles(files, sheetSong))); }

    // ---- Therapist ----
    function paintTools() { const child = P.active(); $('#current-child').textContent = child ? `الحساب المفتوح: ${child.name}` : 'لا يوجد حساب مفتوح. افتح حساب طفل ليُحفظ تقدمه.'; $('#card-words').setAttribute('aria-checked', String(get('songs-words', '') === 'on')); $('#open-report').disabled = !child; }
    async function accounts() {
        if (!therapist() && P.children().length && !await window.ChildAccountGate.request()) return;
        window.SuiteAccounts.render($('#account-list'), P.children(), child => { const pick = document.createElement('button'); pick.type = 'button'; pick.onclick = () => { P.select(child.id); $('#accounts').close(); paintTools(); toast(`فُتح حساب ${child.name}`); }; return window.SuiteAccounts.row(child, pick); });
        const empty = document.querySelector('#account-list .suite-account-empty'); if (empty) empty.textContent = 'لا يوجد أطفال بعد. أضف الطفل من صفحة التقارير (+).'; $('#accounts').showModal();
    }

    const fill = (id, icon, text, extra = '') => { $(id).innerHTML = svg(ICON[icon]) + `<span>${text}</span>${extra}`; };
    $('#go-home').innerHTML = $('#leave').innerHTML = pic('home'); $('#lyrics-back').innerHTML = $('#go-home').innerHTML; $('#leave').onclick = $('#lyrics-back').onclick = () => show('songs'); $('#open-lyrics').innerHTML = pic('words'); $('#open-lyrics').onclick = () => { sheetSong = now.song; show('lyrics'); }; $('#lyrics-video').innerHTML = pic('tv'); $('#lyrics-video').onclick = () => openSong(sheetSong); $('#add-lines input').onchange = addText; $('#open-tools').innerHTML = svg(ICON.tools); $('#open-tools').setAttribute('aria-label', 'أدوات المعالج'); $('#said').innerHTML = pic('mouth'); $('#whatsapp').innerHTML = svg(ICON.chat); $('#website').innerHTML = svg(ICON.globe);
    fill('#open-accounts', 'child', 'حسابات الأطفال'); fill('#open-report', 'report', 'تقرير الطفل'); fill('[data-open-plan]', 'plan', 'خطة التدخل'); fill('#open-timing', 'clock', 'توقيت الكلمات'); fill('#card-words', 'words', 'إظهار الكلمات على البطاقات', '<span class="switch"><i></i></span>');
    $('#accounts [data-close]').innerHTML = svg(ICON.close); $('#accounts [data-close]').onclick = () => $('#accounts').close();
    $('#go-home').onclick = () => show(view === 'report' || view === 'timing' ? 'tools' : 'home');
    $('#switch-lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; put('songs-lang', lang); show('songs'); };
    $('#open-help').onclick = () => show('help'); $('#logo').onclick = $('#start').onclick = () => show('songs');
    $('#mode').onclick = () => { showWord(); mode = { sing: 'show', show: 'wait', wait: 'sing' }[mode]; put('songs-mode', mode); if (now) { const held = now.waiting || now.pop; endWait(); endPop(); if (now.player) now.at = now.player.time(); if (held) now.player.play(); } paint(); toast(T[lang][mode]); };
    $('#pop').onclick = () => { if (now?.pop) { endPop(); now.player.play(); } };
    $('#said').onclick = () => { if (now?.waiting) answer('said'); };
    $('#open-tools').onclick = () => show('tools'); $('#open-accounts').onclick = accounts; $('#open-report').onclick = () => show('report'); $('#open-timing').onclick = () => show('timing');
    $('#card-words').onclick = () => { put('songs-words', get('songs-words', '') === 'on' ? 'off' : 'on'); paint(); paintTools(); };
    window.addEventListener('voc-therapist-change', () => { if (!therapist() && ['tools', 'report', 'timing'].includes(view)) show('home'); else if (therapist() && !['song', 'lyrics', 'help'].includes(view)) show('tools'); else paint(); });
    window.addEventListener('pagehide', () => { if (now) save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && now) { save(); if (now.state === 'playing') now.player?.pause(); } });
    window.app = { showToast: toast }; window.SongsApp = { eventsOf, savedTimes, TIMES, linesOf, toast, svg, therapist };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { show('home'); window.SongWords.start(wordsCame); }); else { show('home'); window.SongWords.start(wordsCame); }
})();
