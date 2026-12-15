/* «توقيت الكلمات» (therapist): play the song and tap each card when its word is sung. Saved on this device; «نسخ»
 * gives the times to put into assets/songs.js so every device gets them. */
(() => {
    'use strict';
    const REACTION = .25; // a tap comes a little after the word starts
    let player = null, song = null, list = [], host = null;
    const App = () => window.SongsApp, round = t => Math.round(t * 100) / 100, pic = id => window.SongPictures.svg(id);
    const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
    function store() { const all = App().savedTimes(); all[song.id] = list; try { localStorage.setItem(App().TIMES, JSON.stringify(all)); } catch { App().toast('تعذّر الحفظ على هذا الجهاز.'); } }
    function open(box) { host = box; host.className = 'timing'; choose(window.Songs.SONGS[0]); }
    async function choose(next) {
        close(); song = next; list = App().eventsOf(song).map(event => [event[0], event[2]]);
        host.innerHTML = `<h1>توقيت الكلمات</h1><div class="choice">${window.Songs.SONGS.map(s => `<button type="button" data-song="${s.id}" aria-pressed="${s === song}">${s.title}</button>`).join('')}</div>
            <div class="panel"><p>التوقيت جاهز للأغنية كلها. إن سبقت بطاقة كلمتها أو تأخرت، فعدّل وقتها بزرّي − و+، أو ابدأ من جديد واضغط البطاقة لحظة سماع كلمتها.</p><div class="steps"><button type="button" class="act" data-fresh>ابدأ من جديد</button><button type="button" class="act quiet" data-copy>نسخ التوقيت</button><button type="button" class="act quiet" data-reset>العودة إلى التوقيت الأصلي</button></div></div>
            <div class="panel"><h2>كلمات الأغنية تحت الفيديو</h2><p data-lines></p><div class="steps"><label class="act file">اختر ملفات الترجمة (SRT)<input type="file" accept=".srt,.vtt,text/plain" multiple></label><button type="button" class="act quiet" data-noline>إزالة الكلمات</button></div></div>
            <div class="screen"><div data-video style="width:100%;height:100%"></div></div><div class="tapper">${song.cards.map(([id, word, kind]) => `<button type="button" class="card ${kind}" data-tap="${id}">${pic(id)}<b>${word}</b></button>`).join('')}</div><div class="times"></div>`;
        host.onclick = click; paint(); paintLines(); host.querySelector('input[type=file]').onchange = addLines;
        const mine = song; try { const made = await window.SongPlayer.create(host.querySelector('[data-video]'), song, {}); if (mine !== song || !host.querySelector('[data-video]')) made?.destroy(); else player = made; } catch { App().toast('يحتاج الفيديو إلى الإنترنت.'); }
    }
    const seconds = text => text.replace(',', '.').split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
    const parse = text => text.replace(/\r/g, '').split(/\n\s*\n/).flatMap(block => { const m = /([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]+)/.exec(block); return m ? [[seconds(m[1]), seconds(m[2]), m[3].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()]] : []; }).filter(line => Number.isFinite(line[0]) && Number.isFinite(line[1]) && line[2]);
    function paintLines() {
        const W = window.SongWords, n = App().linesOf(song).length, there = W.shared(song.id) && !W.waits(song.id);
        host.querySelector('[data-lines]').textContent = !n ? 'أضف ملف ترجمة الأغنية لتظهر كلماتها. يمكنك اختيار عدة ملفات معاً، كل ملف باسم أغنيته.' : there ? `عدد الأسطر: ${n}. تصل إلى كل الأجهزة المرتبطة بالعيادة.` : `عدد الأسطر: ${n}. على هذا الجهاز فقط.`;
        host.querySelector('[data-noline]').hidden = !W.shared(song.id) && !W.waits(song.id);
    }
    async function addLines(event) { const files = [...event.target.files], mine = song; event.target.value = ''; if (!files.length) return; const said = window.SongWords.explain(await window.SongWords.addFiles(files, mine)); App().toast(said); if (host.querySelector('[data-lines]')) paintLines(); }
    function paint() {
        list.sort((a, b) => a[1] - b[1]);
        host.querySelector('.times').innerHTML = list.map(([id, t], i) => { const word = song.cards.find(card => card[0] === id)[1]; return `<div class="time">${pic(id)}<span>${word}</span><output>${clock(t)}</output><span class="grow"></span><button type="button" data-hear="${i}" aria-label="استمع: ${word}">استمع</button><button type="button" data-move="-0.1" data-at="${i}" aria-label="أبكر">−</button><button type="button" data-move="0.1" data-at="${i}" aria-label="أبعد">+</button><button type="button" data-drop="${i}">حذف</button></div>`; }).join('') || '<p>لا توجد كلمات موقّتة بعد.</p>';
    }
    async function click(event) {
        const b = event.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.song) return choose(window.Songs.find(d.song));
        if (d.tap) { if (!player?.playing()) { App().toast('شغّل الأغنية أولاً.'); return; } list.push([d.tap, round(Math.max(0, player.time() - REACTION))]); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 250); store(); paint(); }
        if (d.hear) { player?.seek(list[d.hear][1] - 1.5); player?.play(); }
        if (d.move) { list[d.at][1] = round(Math.max(0, list[d.at][1] + Number(d.move))); store(); paint(); }
        if (d.drop) { list.splice(d.drop, 1); store(); paint(); }
        if ('noline' in d) { if (armed(b, 'اضغط مرة أخرى للحذف من كل الأجهزة')) { if (!await window.SongWords.remove(song.id)) App().toast('تعذّر الحذف الآن. تحقق من الاتصال.'); paintLines(); } }
        if ('fresh' in d) { if (armed(b, 'اضغط مرة أخرى لمسح الأوقات')) { list = []; store(); paint(); player?.seek(song.start || 0); player?.play(); } }
        if ('reset' in d) { if (armed(b, 'اضغط مرة أخرى للتأكيد')) { const all = App().savedTimes(); delete all[song.id]; localStorage.setItem(App().TIMES, JSON.stringify(all)); choose(song); } }
        if ('copy' in d) { try { await navigator.clipboard.writeText(JSON.stringify({ song: song.id, times: list })); App().toast('نُسخ التوقيت. ألصقه في المحادثة مع Claude.'); } catch { App().toast('تعذّر النسخ.'); } }
    }
    function armed(b, text) { if (b.dataset.armed) return true; const old = b.textContent; b.dataset.armed = '1'; b.textContent = text; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = old; } }, 3000); return false; }
    function close() { player?.destroy(); player = null; }
    window.SongTiming = { open, close, parse };
})();
