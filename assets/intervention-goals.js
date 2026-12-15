/* Goal bank for «يلا نغني», in the same shape as the other apps. The reports page loads this file on its own. */
((root) => {
    'use strict';
    const APP = { id: 'songs', name: 'يلا نغني', therapistKey: 'songs-therapist-v1', progress: () => root.SongsProgress, font: 'Cairo', pdfLibrary: 'assets/vendor/jspdf.umd.min.js' };
    const SOURCES = {
        'asha-aac': { label: 'ASHA Practice Portal: Augmentative and Alternative Communication', url: 'https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/', note: 'Picture supports are modelled by the adult during a shared, motivating activity.' },
        'simpson-2015': { label: 'Simpson et al. (2015). Teaching receptive labelling to children with autism: sung and spoken input', url: '', note: 'No significant difference between sung and spoken teaching: songs help joining in, so words are also practised outside the song.' }
    };
    const GOALS = [
        { id: 'L1', title: 'الانتباه والمشاركة', text: 'يتابع الطفل الأغنية ويشارك فيها.', sources: ['simpson-2015'], short: [
            { id: 'S1.1', text: 'يتابع الأغنية حتى النهاية.', where: 'مشاهدة الأغنية' },
            { id: 'S1.2', text: 'يلمس بطاقات الكلمات أثناء الأغنية.', where: 'شاشة الأغنية' },
            { id: 'S1.3', text: 'يشارك بحركة أو صوت أثناء الأغنية.', where: 'يقيّمه المعالج' }] },
        { id: 'L2', title: 'الطلب بالبطاقة', text: 'يطلب الطفل ما يريده أثناء الأغنية.', sources: ['asha-aac'], short: [
            { id: 'S2.1', text: 'يطلب «مرة ثانية» بالبطاقة.', where: 'يقيّمه المعالج' },
            { id: 'S2.2', text: 'يطلب «توقف» و«يلا» بالبطاقة.', where: 'يقيّمه المعالج' },
            { id: 'S2.3', text: 'يطلب «أبطأ» بالبطاقة.', where: 'يقيّمه المعالج' }] },
        { id: 'L3', title: 'إكمال الكلمة', text: 'يكمل الطفل الكلمة الناقصة عندما تتوقف الأغنية.', sources: ['asha-aac'], short: [
            { id: 'S3.1', text: 'يختار بطاقة الكلمة من ثلاث بطاقات دون خطأ.', where: 'انتظار الكلمة' },
            { id: 'S3.2', text: 'يكمل الكلمة بالبطاقة أو بصوته دون تلميح.', where: 'انتظار الكلمة' },
            { id: 'S3.3', text: 'يقول الكلمة الناقصة بصوته.', where: 'انتظار الكلمة' }] },
        { id: 'L4', title: 'خارج الأغنية', text: 'يستعمل الطفل كلمات الأغنية في يومه.', sources: ['simpson-2015'], short: [
            { id: 'S4.1', text: 'يشير إلى صورة الكلمة عندما يسمعها دون أغنية.', where: 'يقيّمه المعالج' },
            { id: 'S4.2', text: 'يستعمل كلمة من الأغنية في اللعب.', where: 'يقيّمه المعالج' },
            { id: 'S4.3', text: 'يجمع كلمتين من الأغنية.', where: 'يقيّمه المعالج' }] }
    ];
    const PLANS = [
        { id: 'P1', title: 'بداية', text: 'متابعة ولمس واختيار البطاقة', goals: ['S1.1', 'S1.2', 'S3.1'] },
        { id: 'P2', title: 'متوسط', text: 'إكمال دون تلميح، والطلب', goals: ['S3.2', 'S2.1', 'S2.2', 'S4.1'] },
        { id: 'P3', title: 'متقدم', text: 'قول الكلمة واستعمالها', goals: ['S3.3', 'S2.3', 'S4.2', 'S4.3'] }
    ];
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80;
    const byId = new Map(GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }])));
    // A word goal is marked only when the session has at least 3 answered words, so one lucky answer is never 100%.
    const FEWEST = 3, TOUCHES = 5;
    const rate = (list, test) => list.length >= FEWEST ? Math.round(list.filter(test).length / list.length * 100) : null, answers = s => s.records || [];
    // One session → 0–100, or null when the session does not measure the goal. The other goals are rated by the therapist.
    const MEASURES = {
        'S1.1': s => Number.isFinite(s.watched) ? s.watched : null,
        // Touching 5 different word cards (or answering with them) is 100%. A song closed early is not marked.
        'S1.2': s => (s.watched || 0) < 50 ? null : Math.min(100, Math.round(new Set([...Object.keys(s.taps || {}), ...answers(s).filter(r => r.how === 'tap').map(r => r.key)]).size / TOUCHES * 100)),
        'S3.1': s => rate(answers(s).filter(r => r.how === 'tap'), r => !r.wrong),
        'S3.2': s => rate(answers(s), r => r.outcome === 'independent'),
        'S3.3': s => rate(answers(s), r => r.how === 'said')
    };
    // The plan that fills itself: every child starts with START; an achieved goal brings the one after it.
    const START = ['S1.1', 'S1.2', 'S3.1'], NEXT = { 'S1.2': 'S1.3', 'S3.1': 'S3.2', 'S3.2': 'S3.3', 'S3.3': 'S4.1', 'S4.1': 'S4.2', 'S4.2': 'S4.3' };
    const byDate = child => [...(child?.sessions || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    function estimate(child) {
        const out = {};
        for (const session of byDate(child)) for (const [id, measure] of Object.entries(MEASURES)) {
            const score = measure(session); if (score == null) continue;
            const goal = out[id] ||= { percent: null, sessions: 0, streak: 0, achieved: null, history: [] };
            goal.percent = goal.percent == null ? score : Math.round((goal.percent + score) / 2);
            goal.sessions++; goal.streak = score >= ACHIEVED ? goal.streak + 1 : 0; goal.last = session.date;
            goal.history.push({ date: session.date, score, percent: goal.percent });
            if (!goal.achieved && goal.streak >= 3) goal.achieved = session.date;
        }
        return out;
    }
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id); const next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, GOALS, PLANS, START, NEXT, FEWEST, TOUCHES, LEVELS, ACHIEVED, MEASURES, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
