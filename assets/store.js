/* Children and their song sessions, saved in this browser under songs-children-v1 (the shape assets/accounts.js and
 * assets/speech-sync.js read). A session is saved only when a child's account is open. */
((root) => {
    'use strict';
    const KEY = 'songs-children-v1';
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    function read() { try { const data = JSON.parse(localStorage.getItem(KEY)); if (data?.schema === 1 && Array.isArray(data.children)) return data; } catch {} return { schema: 1, children: [], active: null, deletedChildren: {} }; }
    function write(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
    const active = () => { const data = read(); return data.children.find(child => child.id === data.active) || null; };
    function change(fn) { const data = read(), child = data.children.find(entry => entry.id === data.active); if (!child) return false; fn(child); return write(data); }
    function select(id) { const data = read(); if (!data.children.some(child => child.id === id)) return false; data.active = id; return write(data); }
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null;
        const data = read(); let child = data.children.find(entry => normalize(entry.name) === normalize(name));
        if (!child) { child = { id: crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`, name, created: new Date().toISOString(), sessions: [], intervention: null }; data.children.push(child); }
        data.active = child.id; return write(data) ? child : null;
    }
    const saveSession = session => change(child => { const list = child.sessions ||= [], at = list.findIndex(entry => entry.id === session.id); if (at < 0) list.push(session); else list[at] = session; if (list.length > 600) list.splice(0, list.length - 600); });
    // Favourite songs: with the child, or on this device while no child is open.
    const LOVES = 'songs-loves', loves = () => { const child = active(); if (child) return child.loves || []; try { return JSON.parse(localStorage.getItem(LOVES)) || []; } catch { return []; } };
    /** Turns a favourite on or off; true when it is one now. */
    function love(id) { const list = loves(), on = !list.includes(id), next = on ? [...list, id] : list.filter(entry => entry !== id); if (!change(child => { child.loves = next; })) try { localStorage.setItem(LOVES, JSON.stringify(next)); } catch {} return on; }
    root.SongsProgress = { KEY, children: () => read().children, active, select, signIn, saveSession, loves, love, intervention: () => active()?.intervention || null, saveIntervention: plan => change(child => { child.intervention = plan; }) };
})(globalThis);
