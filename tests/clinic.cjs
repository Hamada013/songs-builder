/* The clinic link with a stand-in database (no network): the therapist's device sends the songs' words, a parents' device
 * signs in with the private link, gets the words and sends the child's progress; a device that is not signed in gets nothing.
 * node tests/clinic.cjs [outputFolder] */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT || '../../vocabulary-builder/node_modules/playwright');
const root = path.resolve(__dirname, '..'), out = process.argv[2] || path.join(require('node:os').tmpdir(), 'yalla-sing'); fs.mkdirSync(out, { recursive: true });
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', m4a: 'audio/mp4', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const server = http.createServer((req, res) => { if (req.url === '/stand-in') { let body = ''; req.on('data', part => { body += part; }).on('end', () => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(answer(JSON.parse(body)))); }); return; } if (req.url.includes('/lyrics/')) { res.writeHead(404); res.end(); return; } const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(file, (e, data) => { res.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[file.split('.').pop()] || 'text/plain' }); res.end(e ? '' : data); }); });

// The stand-in database, with the same permissions as the clinic's rules for what this app uses.
const NAME = 'سارة', CODE = '123459', until = new Date(Date.now() + 9e9).toISOString();
const KEY = 'SARAKEYXX234', LINK = `https://hamada013.github.io/apps/#k=${KEY}`, db = new Map();
db.set('children/kid1', { name: NAME, code: CODE, apps: ['songs'], until }); db.set(`joinCodes/${KEY}`, { all: false, children: ['kid1'], role: 'parents', valid: true });
let closed = false; // the new rules are not published yet
function answer({ op, path: at, data, user }) {
    const owner = user && !user.isAnonymous, device = user && db.get(`devices/${user.uid}`), joined = !!device && db.get(`joinCodes/${device.code}`)?.valid, [place, id, sub] = at.split('/');
    const read = op === 'get' || op === 'list', may = place === 'songWords' ? !closed && (owner || read && joined) : owner || (place === 'joinCodes' ? op === 'get' && user : place === 'devices' ? id === user?.uid && (op === 'get' || op === 'set' && !device)
        : place === 'children' ? joined && device.children.includes(id) && (!sub ? op === 'get' : op === 'set' && at.endsWith('_' + user.uid)) : false);
    if (!may) return { denied: true };
    if (op === 'set') db.set(at, data); if (op === 'delete') db.delete(at);
    return op === 'list' ? { list: [...db].filter(([p]) => p.startsWith(at + '/') && p.split('/').length === 2).map(([p, d]) => [p.split('/')[1], d]) } : { data: db.get(at) };
}
const SDK = {
    app: 'export const getApps=()=>[],getApp=()=>({}),initializeApp=()=>({});',
    auth: `const K='stand-in-user',me=()=>JSON.parse(localStorage.getItem(K));export const getAuth=()=>({authStateReady:async()=>{},get currentUser(){return me()}});export const signInAnonymously=async()=>{localStorage.setItem(K,JSON.stringify({uid:'parent1',isAnonymous:true}));return{user:me()}};export class GoogleAuthProvider{setCustomParameters(){}};export const signInWithPopup=async()=>{localStorage.setItem(K,JSON.stringify({uid:'owner1',isAnonymous:false}))};export const signInWithRedirect=async()=>{},getRedirectResult=async()=>null,signOut=async()=>localStorage.removeItem(K);`,
    firestore: `const call=async(op,path,data)=>{const r=await(await fetch('/stand-in',{method:'POST',body:JSON.stringify({op,path,data,user:JSON.parse(localStorage.getItem('stand-in-user'))})})).json();if(r.denied)throw Object.assign(Error('denied '+op+' '+path),{code:'permission-denied'});return r};const snap=(id,d)=>({id,exists:()=>!!d,data:()=>d});export const getFirestore=()=>({}),doc=(_,...p)=>p.join('/'),collection=(_,...p)=>p.join('/'),getDoc=async p=>snap(p.split('/').at(-1),(await call('get',p)).data),getDocs=async p=>({docs:(await call('list',p)).list.map(([id,d])=>snap(id,d))}),setDoc=(p,d)=>call('set',p,d),deleteDoc=p=>call('delete',p),onSnapshot=(p,o,next,fail)=>{let last,off=false;const look=async()=>{if(off)return;try{const one=p.split('/').length%2===0,now=one?await getDoc(p):await getDocs(p),key=JSON.stringify(one?now.data()??null:now.docs.map(d=>[d.id,d.data()]));if(!off&&key!==last){last=key;now.metadata={fromCache:false};next(now)}}catch(e){if(!off){off=true;fail?.(e)}return}setTimeout(look,250)};look();return()=>{off=true}};`
};
const srt = (...lines) => Buffer.from(lines.map((line, i) => `${i + 1}\r\n00:00:${12 + i * 2},000 --> 00:00:${13 + i * 2},500\r\n${line}\r\n`).join('\r\n'));
async function device(browser, port) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), page = await context.newPage(), errors = [], calls = [];
    // The start screen reloads the app once after signing in; WebKit reports a request cut off by that reload as an error.
    page.on('pageerror', e => { if (!/stand-in due to access control checks/.test(e.message)) errors.push(e.message); }); page.on('request', request => { if (request.url().endsWith('/stand-in')) { const asked = JSON.parse(request.postData()); calls.push(`${asked.op} ${asked.path}`); } });
    await page.route(/^https?:\/\/(?!localhost)/, route => { const url = route.request().url(), sdk = /firebase-(app|auth|firestore)\.js/.exec(url);
        if (sdk) return route.fulfill({ contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: SDK[sdk[1]] });
        return route.abort(); });
    await page.goto(`http://localhost:${port}/`); await page.waitForSelector('.speech-entry');
    return { page, errors, calls, context, words: () => page.evaluate(() => Object.fromEntries(Songs.SONGS.map(song => [song.id, SongWords.linesOf(song).length]).filter(([, n]) => n))) };
}
async function run(type, name, port) {
    for (const at of [...db.keys()]) if (/^(songWords|devices)|records/.test(at)) db.delete(at); closed = true;
    const browser = await type.launch();
    // The therapist: 013, then files named after their songs. Before signing in they stay on this device.
    const t = await device(browser, port), files = [['sisan.srt', srt('سطر أول', 'سطر ثان')], ['noel.srt', srt('سطر واحد')], ['x.srt', srt('سطر')]].map(([file, buffer]) => ({ name: file, mimeType: 'text/plain', buffer }));
    await t.page.click('.speech-entry [data-therapist]'); await t.page.fill('.speech-entry [data-key]', '013'); await t.page.waitForTimeout(700); await t.page.tap('[data-therapist]'); await t.page.fill('.voc-therapist input', '013'); await t.page.tap('.voc-therapist [type=submit]'); await t.page.tap('#open-timing');
    await t.page.setInputFiles('#timing input[type=file]', files); await t.page.waitForTimeout(300); const toast = () => t.page.locator('#toast').innerText();
    assert.match(await toast(), /2 أغانٍ.*هذا الجهاز فقط.*x\.srt/); assert.deepEqual(await t.words(), { sisan: 2, noel: 1 }); assert.equal(t.calls.length, 0, 'nothing is asked before signing in');
    // Signed in, but the new rules are not published: the words wait and nothing is lost.
    await t.page.evaluate(() => SpeechSync.signInOwner()); await t.page.evaluate(() => SpeechSync.run()); await t.page.setInputFiles('#timing input[type=file]', files.slice(0, 1)); await t.page.waitForTimeout(300); assert.match(await toast(), /القواعد/); assert.equal(await t.page.evaluate(() => !!SpeechSync.state()), true);
    closed = false; await t.page.setInputFiles('#timing input[type=file]', files.slice(0, 1)); await t.page.waitForTimeout(400); assert.match(await toast(), /كل الأجهزة/);
    assert.deepEqual([...db.keys()].filter(at => at.startsWith('songWords')), ['songWords/sisan', 'songWords/noel']); assert.equal(await t.page.evaluate(() => localStorage.getItem('songs-lines-v1')), '{}');
    await t.page.locator('#timing [data-song=sisan]').tap(); await t.page.waitForTimeout(100); assert.match(await t.page.locator('[data-lines]').innerText(), /الأسطر: 2\. تصل/); await t.page.locator('[data-lines]').scrollIntoViewIfNeeded(); await t.page.screenshot({ path: `${out}/${name}-clinic-words.png` });

    // A device that is not signed in gets no words.
    const guest = await device(browser, port); await guest.page.waitForTimeout(300); await guest.page.evaluate(() => SongWords.sync(true)); assert.deepEqual(await guest.words(), {}); assert.deepEqual(guest.calls, []);

    // The parents: the private link, the welcome card, then the words are there and the progress goes to the clinic.
    const p = await device(browser, port); await p.page.evaluate(l => { location.hash = 'k=' + /[A-HJ-NP-Z2-9]{12}/.exec(l)[0]; location.reload(); }, LINK); await p.page.waitForTimeout(1500); await p.page.waitForTimeout(1500);
    const welcome = p.page.locator('.speech-welcome button'); await p.page.screenshot({ path: `${out}/${name}-clinic-welcome.png` }); if (await welcome.count()) await welcome.first().tap(); await p.page.waitForTimeout(300); assert.equal(await p.page.locator('.speech-entry').count(), 0);
    await p.page.tap('#start'); await p.page.waitForTimeout(500); assert.deepEqual(await p.words(), { sisan: 2, noel: 1 }); assert.equal(await p.page.evaluate(() => SongsProgress.active()?.name), NAME);
    await p.page.locator('[data-song=sisan]').tap(); await p.page.tap('#open-lyrics'); await p.page.waitForTimeout(100); assert.match(await p.page.locator('#sheet').innerText(), /سطر\s+أول/); assert.ok(!await p.page.locator('#add-lines').isVisible()); assert.ok(!await p.page.locator('#open-tools').isVisible());
    await p.page.evaluate(() => { SongsProgress.saveSession({ id: 's1', date: new Date().toISOString(), song: 'sisan', lang: 'ar', watched: 90, by: 'parents', requests: {}, taps: {}, records: [] }); return SpeechSync.run(); }); await p.page.waitForTimeout(300);
    const record = db.get('children/kid1/records/songs_parent1'); assert.equal(record?.app, 'songs'); assert.equal(JSON.parse(record.data).sessions.length, 1); assert.equal(record.role, 'parents');
    // The copy stays without internet, and nothing a parent can do writes words.
    await p.context.setOffline(true); assert.deepEqual(await p.words(), { sisan: 2, noel: 1 }); await p.context.setOffline(false); assert.ok(!p.calls.some(call => /^(set|delete) songWords/.test(call)));

    // The therapist removes one song's words (two taps): they leave the database.
    const drop = t.page.locator('[data-noline]'); await drop.tap(); assert.ok(db.has('songWords/sisan')); await drop.tap(); await t.page.waitForTimeout(300); assert.ok(!db.has('songWords/sisan')); assert.deepEqual(await t.words(), { noel: 1 });
    assert.deepEqual([...t.errors, ...guest.errors, ...p.errors], []); await browser.close(); console.log('ok', name);
}
server.listen(0, async () => { const { port } = server.address(); try { await run(chromium, 'chromium', port); await run(webkit, 'webkit', port); } catch (error) { console.error(error); process.exitCode = 1; } server.close(); process.exit(); });
