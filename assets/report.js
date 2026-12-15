/* The child's report: progress over dates, last session beside the one before, each word, requests, goals and the log. */
(() => {
    'use strict';
    const P = window.SongsProgress, G = window.InterventionGoals, esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const SKILLS = [['S1.1', 'متابعة الأغنية', '#2f7fd6'], ['S3.1', 'اختيار البطاقة', '#b7791f'], ['S3.2', 'الكلمة دون تلميح', '#2f9450'], ['S3.3', 'الكلمة بصوته', '#c2478a']];
    const dmy = iso => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso)), short = iso => dmy(iso).slice(0, 5);
    const titleOf = id => window.Songs.find(id)?.title || id;
    function chart(sessions) {
        const list = sessions.slice(-12), W = 640, H = 260, L = 62, R = 32, TOP = 16, B = 42, x = i => list.length < 2 ? (L + W - R) / 2 : L + i * (W - L - R) / (list.length - 1), y = v => TOP + (100 - v) * (H - TOP - B) / 100;
        const rows = SKILLS.map(([id, name, color]) => ({ name, color, values: list.map(session => G.MEASURES[id](session)) }));
        const grid = [0, 20, 40, 60, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e1e9e4"/><text x="${L - 8}" y="${y(v)}" dominant-baseline="central" text-anchor="end">${v}%</text>`).join('') + `<line x1="${L}" x2="${W - R}" y1="${y(80)}" y2="${y(80)}" stroke="#6b7c88" stroke-width="2" stroke-dasharray="7 6"/><text x="${L - 8}" y="${y(80)}" dominant-baseline="central" text-anchor="end" font-weight="800">80%</text>`;
        const every = Math.ceil(list.length / 6), dates = list.map((s, i) => i % every && i !== list.length - 1 ? '' : `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${short(s.date)}</text>`).join('');
        const lines = rows.map(row => { const pts = row.values.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean); return `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p.map(n => n.toFixed(1)).join(' ')).join('')}" fill="none" stroke="${row.color}" stroke-width="3" stroke-linejoin="round"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${row.color}" stroke="#fff" stroke-width="2"/>`).join(''); }).join('');
        return `<svg class="chart" dir="ltr" viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}${dates}${lines}</svg><ul class="legend">${rows.map(row => `<li><i style="--c:${row.color}"></i>${row.name}: <bdi>${row.values.filter(v => v != null).at(-1) ?? '—'}${row.values.some(v => v != null) ? '%' : ''}</bdi></li>`).join('')}<li>الخط المتقطع: هدف 80%</li></ul>
            <table class="sr"><caption>التقدم حسب التاريخ</caption><tr><th>التاريخ</th>${rows.map(r => `<th>${r.name}</th>`).join('')}</tr>${list.map((s, i) => `<tr><td>${dmy(s.date)}</td>${rows.map(r => `<td>${r.values[i] == null ? 'لا قياس' : r.values[i] + '%'}</td>`).join('')}</tr>`).join('')}</table>`;
    }
    const bar = (label, value, prev, color, note) => `<div class="barline"><span class="label">${label}</span><span class="track" aria-hidden="true"><i style="--c:${color};width:${value || 0}%"></i>${prev == null ? '' : `<i class="prev" style="width:${prev}%"></i>`}</span><span>${note}</span></div>`;
    function last(sessions) {
        const current = sessions.at(-1), before = sessions.slice(0, -1).filter(s => s.song === current.song).at(-1);
        return `<p>${esc(titleOf(current.song))} · <bdi>${dmy(current.date)}</bdi>${before ? ` · الشريط الرمادي: الجلسة السابقة <bdi>${dmy(before.date)}</bdi>` : ''}</p><div class="bars">${SKILLS.map(([id, name, color]) => { const v = G.MEASURES[id](current), p = before ? G.MEASURES[id](before) : null; return bar(name, v, p, color, v == null ? 'لا قياس' : `${v}%${p == null ? '' : ` <small>(${p}%)</small>`}`); }).join('')}</div>`;
    }
    // The same skills with the therapist and at home, side by side: the average of the last five marked sessions of each.
    function sides(sessions) {
        const mean = (list, id) => { const marks = list.map(s => G.MEASURES[id](s)).filter(v => v != null).slice(-5); return marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : null; };
        const teams = [['مع المعالج', '#2f7fd6', sessions.filter(s => s.by === 'therapist')], ['مع الأهل', '#e09b12', sessions.filter(s => s.by !== 'therapist')]];
        return `<p>متوسط آخر 5 جلسات مقيسة لكل طرف.</p><ul class="legend">${teams.map(([name, color, list]) => `<li><i style="--c:${color}"></i>${name}: ${list.length} ${list.length > 2 && list.length < 11 ? 'جلسات' : 'جلسة'}${list.length ? ` · آخرها <bdi>${dmy(list.at(-1).date)}</bdi>` : ''}</li>`).join('')}</ul>`
            + SKILLS.map(([id, name]) => `<h3>${name}</h3><div class="bars">${teams.map(([team, color, list]) => { const v = mean(list, id); return bar(team, v, null, color, v == null ? 'لا قياس' : `${v}%`); }).join('')}</div>`).join('');
    }
    function words(sessions) {
        return window.Songs.SONGS.map(song => { const records = sessions.filter(s => s.song === song.id).flatMap(s => s.records || []); if (!records.length) return '';
            return `<h3>${esc(song.title)}</h3><div class="bars">${song.cards.map(([id, word]) => { const mine = records.filter(r => r.key === id); if (!mine.length) return ''; const good = mine.filter(r => r.outcome === 'independent').length; return bar(`${window.SongPictures.svg(id)}${word}`, Math.round(good / mine.length * 100), null, '#2f9450', `${good} من ${mine.length}`); }).join('')}</div>`; }).join('');
    }
    function requests(sessions) {
        const names = window.Songs.REQUESTS.ar, sums = Object.keys(names).map(id => [id, names[id], sessions.reduce((n, s) => n + (s.requests?.[id] || 0), 0)]), most = Math.max(1, ...sums.map(s => s[2]));
        return `<div class="bars">${sums.map(([id, name, n]) => bar(`${window.SongPictures.svg(id)}${name}`, n / most * 100, null, '#2f7fd6', String(n)).replace('class="track"', 'class="track plain"')).join('')}</div>`;
    }
    function render(host) {
        const child = P.active(); host.className = 'report'; if (!child) { host.innerHTML = '<h1>تقرير الطفل</h1><p>افتح حساب طفل أولاً.</p>'; return; }
        const sessions = [...(child.sessions || [])].sort((a, b) => a.date.localeCompare(b.date)), panel = (title, html) => `<section class="panel"><h2>${title}</h2>${html}</section>`, measured = sessions.some(s => s.records?.length);
        host.innerHTML = `<div class="head"><h1>تقرير ${esc(child.name)}</h1><button type="button" class="act no-print" data-print>طباعة أو حفظ PDF</button></div>` + (sessions.length ? panel('التقدم', chart(sessions)) + panel('مع المعالج ومع الأهل', sides(sessions)) + panel('آخر جلسة', last(sessions)) + (measured ? panel('الكلمات دون تلميح', words(sessions)) : panel('الكلمات', '<p>تظهر هنا بعد اختيار وضع «تنتظر كلمة الطفل» في شاشة الأغنية.</p>')) + panel('الطلب بالبطاقات', requests(sessions))
            + panel('سجل الجلسات', `<ul class="log">${[...sessions].reverse().slice(0, 30).map(s => `<li><b><bdi>${dmy(s.date)}</bdi></b><span>${esc(titleOf(s.song))}</span><span>تابع ${s.watched}%</span>${s.records?.length ? `<span>${s.records.filter(r => r.outcome === 'independent').length} من ${s.records.length} دون تلميح</span>` : ''}<span>${s.by === 'therapist' ? 'المعالج' : 'الأهل'}</span></li>`).join('')}</ul>`) : panel('لا توجد جلسات بعد', '<p>افتح أغنية وشغّلها، ثم عد إلى هنا.</p>'));
        const goals = window.InterventionPlan?.reportSection?.(); if (goals) host.append(goals);
        host.querySelector('[data-print]').onclick = () => print();
    }
    window.SongReport = { render };
})();
