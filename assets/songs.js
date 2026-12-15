/* The songs. Adding a song = one entry here + its pictures (pictures.js) + its voices (assets/audio/<lang>/<card>.m4a).
 * Only card words are kept, never the lyrics.
 *   cards:  [id, word, kind]  kind colours the frame: n noun, v action, j describing word, s social word.
 *   lines:  where each line starts (seconds): «again» goes back to the current line.
 *   events: [card, light on, the word starts, light off, 'light'] in seconds, in song order. They are shown three at a time.
 *           'light' marks words between the stops of the big-card mode; the mode that waits for the child stops at every word.
 * Line times are exact (Arabic: the video's own Arabic captions; English: the video's captions, then LRCLIB's synced
 * lines + 6.1 s). Where a word falls inside its line is an estimate; «توقيت الكلمات» can fine-tune it. */
((root) => {
    'use strict';
    const verse = t => [['walking', t, t + 2.45, t + 3], ['hop', t + 3.06, t + 5.5, t + 6.3], ['running', t + 6.42, t + 8.85, t + 9.55], ['stopping', t + 9.64, t + 12.1, t + 12.95]];
    // Near the end the same verse comes twice as fast.
    const fast = t => [['walking', t, t + 1.2, t + 1.65, 'light'], ['hop', t + 1.7, t + 2.9, t + 3.15, 'light'], ['running', t + 3.25, t + 4.4, t + 4.85, 'light'], ['stopping', t + 4.95, t + 6.1, t + 6.5, 'light']];
    const SONGS = [
        {
            id: 'bisi', lang: 'ar', title: 'عندي بيسي', by: 'Lila TV', video: 'CJ2NHUEJqwk', start: 11, cover: 'sisi',
            cards: [['bisi', 'بيسي', 'n'], ['sisi', 'سيسي', 'n'], ['abyad', 'أبيض', 'j'], ['follow', 'بتلحقني', 'v'], ['hide', 'بتخبا', 'v'], ['peek', 'بتطل', 'v'], ['baqa', 'بقا', 's'],
                ['school', 'مدرستي', 'n'], ['meet', 'بتلاقيني', 'v'], ['stay', 'بتبقى', 'v'], ['trip', 'مشوار', 'n'], ['field', 'الحقلة', 'n'], ['far', 'فار', 'n'], ['smack', 'قتلي', 'n'], ['kbar', 'كبار', 'j'], ['tedhak', 'تضحكلي', 'v'], ['bravo', 'برافو', 's'],
                ['walk', 'نمشي', 'v'], ['shop', 'دكانة', 'n'], ['corner', 'الكوع', 'n'], ['aswad', 'الأسود', 'j'], ['run', 'ركضت', 'v'], ['hug', 'غلت', 'v'], ['shame', 'عيب', 's']],
            lines: [12.7, 17.5, 22.4, 26.9, 32.1, 36.7, 39.1, 44.2, 49.1, 54, 66.1, 71, 76, 80.4],
            events: [['bisi', 13.1, 13.1, 13.7, 'light'], ['sisi', 14.3, 14.3, 15.1], ['abyad', 15.9, 15.9, 17.2, 'light'], ['follow', 17.5, 17.5, 18.4, 'light'], ['hide', 18.5, 18.5, 19.6, 'light'], ['peek', 19.8, 19.8, 20.5, 'light'],
                ['baqa', 21.2, 21.2, 22.3], ['bisi', 22.8, 22.8, 23.3, 'light'], ['sisi', 23.9, 23.9, 24.5], ['abyad', 25.4, 25.4, 26.8, 'light'], ['follow', 26.9, 26.9, 28.1, 'light'], ['hide', 28.3, 28.3, 29.7, 'light'],
                ['peek', 29.8, 29.8, 30.6, 'light'], ['baqa', 31.1, 31.1, 31.9], ['school', 33.6, 33.6, 34.5], ['meet', 34.6, 34.6, 36, 'light'], ['stay', 38.1, 38.1, 39], ['trip', 40.8, 40.8, 41.7, 'light'],
                ['field', 43.2, 43.2, 44.1], ['far', 45.9, 45.9, 46.6], ['smack', 48.2, 48.2, 49, 'light'], ['kbar', 50.9, 50.9, 51.5, 'light'], ['tedhak', 51.8, 51.8, 52.7], ['bravo', 54, 54, 54.7, 'light'],
                ['sisi', 55.1, 55.1, 56], ['walk', 67.3, 67.3, 68.1, 'light'], ['shop', 69.2, 69.2, 70.3], ['corner', 72.5, 72.5, 73.3, 'light'], ['aswad', 74.7, 74.7, 75.8], ['run', 76, 76, 77, 'light'],
                ['hug', 78.2, 78.2, 79.3], ['shame', 80.6, 80.6, 81.5, 'light'], ['sisi', 81.8, 81.8, 82.8]]
        },
        {
            id: 'sisan', lang: 'ar', title: 'هالصيصان شو حلوين', by: 'Lila TV', video: 'HA9yaY-Wf7g', start: 10, end: 90, cover: 'sisan',
            cards: [['sisan', 'هالصيصان', 'n'], ['hilwin', 'حلوين', 'j'], ['ummhun', 'امهن', 'n', ['امن']], ['mabsutin', 'مبسوطين', 'j'], ['may', 'مي', 'n'], ['khay', 'خي', 's'], ['ras', 'راسهن', 'n'], ['shukr', 'شكروا', 'v'], ['mamnunin', 'ممنونين', 'j'],
                ['bikhafu', 'بخافوا', 'v'], ['la', 'لا', 's'], ['shafu', 'شافوا', 'v'], ['farhanin', 'فرحانين', 'j', ['فرحاننين']], ['tetam', 'بتطعميهن', 'v'], ['tesqi', 'بتسقيهن', 'v'], ['tahmi', 'بتحميهن', 'v'], ['jnah', 'جناحها', 'n'], ['dafyanin', 'دفيانين', 'j'],
                ['reesh', 'ريش', 'n'], ['rabee', 'الربيع', 'n', ['هالربيع']], ['ashqar', 'أشقر', 'j'], ['ahmar', 'أحمر', 'j'], ['mlawnin', 'ملوّنين', 'j'], ['jdid', 'جديد', 'j'], ['eid', 'عيد', 'n'], ['sawa', 'سوا', 's'], ['hawa', 'الهوا', 'n']],
            lines: [11.6, 15.9, 20.7, 25.1, 30, 34.9, 39.5, 43.8, 48.7, 53, 57.6, 62, 67, 71.1, 76, 80.4],
            events: [['sisan', 11.7, 11.7, 12.6, 'light'], ['hilwin', 14.1, 14.1, 15], ['ummhun', 17.5, 17.5, 18.2, 'light'], ['mabsutin', 18.3, 18.3, 19.3], ['may', 21.5, 21.5, 22.1], ['khay', 23.5, 23.5, 24.1],
                ['ras', 25.9, 25.9, 26.6, 'light'], ['shukr', 26.8, 26.8, 27.5, 'light'], ['mamnunin', 28.2, 28.2, 29.2], ['bikhafu', 30.5, 30.5, 31.3, 'light'], ['la', 31.4, 31.4, 32.4], ['shafu', 33, 33, 33.8, 'light'],
                ['la', 33.9, 33.9, 34.8], ['ummhun', 34.9, 34.9, 35.5, 'light'], ['farhanin', 37.2, 37.2, 38.2], ['tetam', 39.5, 39.5, 40.9, 'light'], ['tesqi', 41.6, 41.6, 42.9], ['tahmi', 43.9, 43.9, 44.9, 'light'],
                ['jnah', 45.5, 45.5, 46.5, 'light'], ['dafyanin', 46.8, 46.8, 47.8], ['reesh', 48.7, 48.7, 49.2, 'light'], ['rabee', 51.3, 51.3, 52.4], ['ashqar', 53.5, 53.5, 54.2, 'light'], ['ahmar', 54.8, 54.8, 55.5, 'light'],
                ['mlawnin', 55.9, 55.9, 56.9], ['jdid', 58.6, 58.6, 59.5, 'light'], ['eid', 60.5, 60.5, 61.2], ['sawa', 62.6, 62.6, 63.2, 'light'], ['hawa', 63.9, 63.9, 64.5, 'light'], ['farhanin', 64.9, 64.9, 65.9],
                ['sisan', 67.1, 67.1, 68.3, 'light'], ['hilwin', 69.5, 69.5, 70.3], ['ummhun', 73, 73, 73.8, 'light'], ['mabsutin', 74, 74, 75], ['may', 77.2, 77.2, 78.1], ['khay', 78.9, 78.9, 79.5],
                ['ras', 81.2, 81.2, 81.9, 'light'], ['shukr', 82.1, 82.1, 82.8, 'light'], ['mamnunin', 83.5, 83.5, 84.4]]
        },
        {
            id: 'walking', lang: 'en', title: 'Walking Walking', by: 'Super Simple Songs', video: 'P-uznC3AmaE', start: 14, cover: 'walking',
            cards: [['walking', 'walking', 'v'], ['hop', 'hop', 'v'], ['running', 'running', 'v'], ['stopping', 'stop', 'v'], ['tiptoe', 'tiptoe', 'v'], ['jump', 'jump', 'v'], ['swimming', 'swimming', 'v'], ['sleep', 'sleep', 'v'], ['wake', 'wake up', 'v']],
            lines: [19.4, 22.5, 25.8, 29, 32.5, 35.5, 38.9, 42.1, 45.4, 51.9, 58.5, 64.9, 72.8, 79.6, 86.1],
            events: [...verse(19.4), ...verse(32.46), ['tiptoe', 45.4, 50.2, 51.4], ['jump', 51.9, 56.8, 58], ['swimming', 58.5, 63.3, 64.6], ['sleep', 64.9, 69.8, 71.6], ['wake', 72.8, 72.8, 74], ...fast(79.6), ...fast(86.1)]
        }
    ];
    // The same three request cards under every song. «go» takes the place of «stop» while the song is not playing.
    const REQUESTS = { ar: { again: 'مرة ثانية', stop: 'توقف', play: 'يلا', slow: 'أبطأ' }, en: { again: 'again', stop: 'stop', play: 'go', slow: 'slow down' } };
    // The card for a sung word, the longest match first; a card's fourth item holds other spellings.
    const bare = text => String(text).normalize('NFKC').replace(/[\u064b-\u0652\u0640.,!?،؟]/g, '').toLowerCase();
    // Only joined letters (و، ب، ال…) may come before a card's word: «وبتسقيهن» fits, «لبسوا» is not «سوا».
    const fits = (heard, word) => heard === word || word.length > 2 && heard.endsWith(word) && /^[وف]?[بلعك]?(هال|ال|ل|ه)?$/.test(heard.slice(0, -word.length));
    const cardIn = (song, word) => { const heard = bare(word); return song.cards.map(card => [card, Math.max(0, ...[card[1], ...(card[3] || [])].map(bare).map(w => fits(heard, w) ? w.length : 0))]).filter(found => found[1]).sort((a, b) => b[1] - a[1])[0]?.[0]; };
    // The speed button: each press moves to the next one.
    const SPEEDS = [{ rate: 1, pic: 'rabbit', ar: 'سرعة عادية', en: 'Normal speed' }, { rate: .75, pic: 'butterfly', ar: 'أبطأ قليلاً', en: 'A little slower' }, { rate: .5, pic: 'slow', ar: 'بطيء', en: 'Slow' }];
    const api = { SPEEDS, SONGS, cardIn, REQUESTS, find: id => SONGS.find(song => song.id === id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.Songs = api;
})(globalThis);
