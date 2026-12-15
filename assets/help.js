/* «كيف يعمل التطبيق؟»: a short guide for parents, and how each mark is counted. The therapist sees one more part. */
(() => {
    'use strict';
    const G = window.InterventionGoals, pic = id => window.SongPictures.svg(id);
    const TEXT = {
        ar: {
            title: 'كيف يعمل التطبيق؟', use: 'خطوات التدريب', modes: 'طرق الغناء', marks: 'كيف تُحسب النتيجة؟', tips: 'لنتيجة صحيحة', mine: 'للمعالج',
            steps: [['sisi', 'اختر أغنية واجلس قرب طفلك.'], ['play', 'شغّل الأغنية. ثلاث بطاقات تظهر تحت الفيديو، وتضيء كل بطاقة عند سماع كلمتها.'], ['again', 'من الأزرار الصغيرة: أعد السطر، أو أوقف الأغنية، أو غيّر سرعتها.'],
                ['slow', 'زر السرعة: الأرنب سرعة عادية، والفراشة أبطأ قليلاً، والسلحفاة بطيئة.'], ['bravo', 'شجّعه على كل محاولة: نظرة أو لمسة أو صوت أو كلمة.']],
            ways: [['sing', 'الأغنية مستمرة', 'يسمع الطفل والبطاقات تضيء. ابدأ بها.'], ['show', 'البطاقة الكبيرة', 'تتوقف الأغنية وتكبر البطاقة 3 ثوانٍ، ثم تكمل.'], ['wait', 'كلمة الطفل', 'تتوقف الأغنية قبل الكلمة وتنتظر. إن قالها الطفل فاضغط زر الفم، وإلا فليلمس بطاقتها.'], ['words', 'كلمات الأغنية', 'الأغنية كلها ببطاقاتها، لتغنّوا معاً بلا فيديو.']],
            counts: [['متابعة الأغنية', 'كم سمع الطفل من الأغنية. سماعها كلها = 100%.'], ['لمس البطاقات', `لمس ${G.TOUCHES} بطاقات مختلفة أثناء الأغنية = 100%. تُحسب إذا سمع نصف الأغنية أو أكثر.`], ['اختيار البطاقة', 'في «كلمة الطفل»: كم مرة لمس البطاقة الصحيحة دون أن يلمس غيرها قبلها.'], ['دون تلميح', 'أجاب قبل أن تكبر البطاقة من نفسها. التلميح يأتي بعد 5 ثوانٍ أو بعد لمسة خاطئة.'], ['بصوته', 'كم كلمة قالها بصوته، أي كم مرة ضغطت زر الفم.']],
            example: 'مثال: أجاب الطفل عن 10 كلمات، 8 منها دون تلميح. النتيجة 80%.',
            advice: ['اضغط زر الفم فقط إذا قال الطفل الكلمة أو حاول قولها.', 'دع الطفل يلمس البطاقة بنفسه.', `يلزم ${G.FEWEST} كلمات على الأقل لحساب نتيجة الكلمات.`, 'تُحفظ كل جلسة وحدها في حساب الطفل، ويتابعها المعالج.'],
            therapist: ['كل طفل يبدأ بخطة جاهزة من ثلاثة أهداف: متابعة الأغنية، ولمس البطاقات، واختيار البطاقة.', 'تتحرك نسبة الهدف بعد كل جلسة: متوسط النسبة السابقة ونتيجة الجلسة الجديدة.', 'يتحقق الهدف بعد 3 جلسات متتالية من 80% فما فوق، ثم يُضاف الهدف التالي وحده.', 'تقييمك أنت يحل محل تقدير التطبيق حتى الجلسة التالية. والهدف الذي تحذفه لا يعود.', 'أهداف الطلب والاستعمال خارج الأغنية تقيّمها أنت، فالتطبيق لا يعرف من ضغط الزر.', 'الجلسة تُسجّل لك إذا كان قفل المعالج مفتوحاً، وللأهل إذا كان مغلقاً. والتقرير يعرض الطرفين جنباً إلى جنب.']
        },
        en: {
            title: 'How does it work?', use: 'Steps', modes: 'Ways to sing', marks: 'How is the score counted?', tips: 'For a true score', mine: 'For the therapist',
            steps: [['walking', 'Choose a song and sit close to your child.'], ['play', 'Play it. Three cards appear under the video, and each one lights up when its word is sung.'], ['again', 'Use the small buttons to repeat the line, stop the song or change its speed.'],
                ['slow', 'Speed button: rabbit is normal, butterfly a little slower, turtle slow.'], ['bravo', 'Praise every try: a look, a touch, a sound or a word.']],
            ways: [['sing', 'The song keeps playing', 'The child listens and the cards light up. Start here.'], ['show', 'Big card', 'The song stops, the card grows for 3 seconds, then the song goes on.'], ['wait', "The child's word", 'The song stops before the word and waits. If the child says it, press the mouth button. If not, the child touches its card.'], ['words', 'Song words', 'The whole song with its cards, to sing together without the video.']],
            counts: [['Following the song', 'How much of the song the child heard. All of it = 100%.'], ['Touching cards', `Touching ${G.TOUCHES} different cards during the song = 100%. Counted when at least half of the song was heard.`], ['Choosing the card', "In «The child's word»: how often the child touched the right card without touching another one first."], ['Without help', 'The child answered before the card grew by itself. Help comes after 5 seconds or after a wrong touch.'], ['Saying it', 'How many words the child said aloud, so how often you pressed the mouth button.']],
            example: 'Example: the child answered 10 words, 8 of them without help. The score is 80%.',
            advice: ['Press the mouth button only when the child says the word or tries to.', 'Let the child touch the card without your hand.', `At least ${G.FEWEST} words are needed for a word score.`, "Every session is saved by itself in the child's account, and the therapist follows it."],
            therapist: ['Every child starts with a ready plan of three goals: following the song, touching cards, choosing the card.', "A goal's percentage moves after each session: the average of the old percentage and the new score.", 'A goal is achieved after 3 sessions in a row at 80% or more; the next goal is then added by itself.', "Your own rating replaces the app's estimate until the next session. A goal you remove does not come back.", 'You rate the goals for requests and for use outside the song: the app cannot know who pressed a button.', 'A session counts as yours when the therapist lock is open, and as the parents\' when it is closed. The report shows both side by side.']
        }
    };
    function render(host, lang, therapist) {
        const t = TEXT[lang], part = (title, html) => `<section class="panel"><h2>${title}</h2>${html}</section>`, list = items => `<ul class="plain-list">${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
        host.innerHTML = `<h1>${t.title}</h1>` + part(t.use, `<ol class="guide">${t.steps.map(([id, text]) => `<li>${pic(id)}<span>${text}</span></li>`).join('')}</ol>`)
            + part(t.modes, `<ul class="guide">${t.ways.map(([id, name, text]) => `<li>${pic(id)}<span><b>${name}</b>${text}</span></li>`).join('')}</ul>`)
            + part(t.marks, `<dl class="marks">${t.counts.map(([name, text]) => `<dt>${name}</dt><dd>${text}</dd>`).join('')}</dl><div class="example"><span class="track" aria-hidden="true"><i style="--c:#2f9450;width:80%"></i></span><p>${t.example}</p></div>`) + part(t.tips, list(t.advice)) + (therapist ? part(t.mine, list(t.therapist)) : '');
    }
    window.SongHelp = { render };
})();
