/* The plan that fills itself. Every child gets the starting goals at once; when a goal is achieved the next one is added.
 * The therapist stays in charge: a goal that was removed is never put back, and goals added by hand are never touched. */
((root) => {
    'use strict';
    const G = root.InterventionGoals, KEY = root.SongsProgress.KEY, pad = n => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    function fill(child) {
        const plan = child.intervention ||= { childName: child.name, therapist: '', start: today(), goals: [] }; plan.goals ||= [];
        const first = !child.planAuto, seen = child.planAuto ||= []; let changed = first;
        const add = id => { if (!id || seen.includes(id)) return; seen.push(id); changed = true; if (!plan.goals.some(goal => goal.id === id)) plan.goals.push({ id, rating: null, history: [], added: today() }); };
        // A plan the therapist already made is kept as it is; only its next goals are added.
        if (first && !plan.goals.length) G.START.forEach(add);
        const est = G.estimate(child);
        for (const goal of [...plan.goals]) if (est[goal.id]?.achieved || goal.achieved) add(G.NEXT[goal.id]);
        return changed;
    }
    function update() {
        try { const data = JSON.parse(localStorage.getItem(KEY)); if (!Array.isArray(data?.children)) return; if (data.children.map(fill).some(Boolean)) localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
    }
    root.SongPlan = { update, fill };
})(window);
