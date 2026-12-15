# يلا نغني · Yalla Sing

Songs from YouTube with picture cards (AAC style), three at a time along the song, for speech and language therapy.

- Add a song: one entry in `assets/songs.js`, pictures in `assets/pictures.js`, voices in `assets/audio/<lang>/<card>.m4a`.
- A card's word may be several words («بابا نويل»); other spellings heard in the song go in its fourth item. «ما اسمكَ» and «ما اسمكِ» are two cards: the one written exactly like the sung word wins.
- The last group of three may hold one or two cards, and a word may come twice in a group (شكراً، عفواً، شكراً): cards light by place, not by name.
- Word times: therapist tools, «توقيت الكلمات», tap along, «نسخ التوقيت», then paste into `assets/songs.js`.
- Build the offline list after any change: `npm run build`. Test: `npm test` (a stand-in plays YouTube's part).
- The words page shows every line with a square card for each card word; the other words come from the same .srt. Without it, only the cards show.
- Songs always stream from YouTube's own player; nothing is downloaded or placed over it.
- The repo holds no lyrics. The words (`lyrics/<song id>.srt`, not in git) go to the clinic's private database (`songWords/<song id>`, `assets/song-words.js`): therapist tools, «توقيت الكلمات», «اختر ملفات الترجمة», choose all the files at once on a device signed in with the clinic account. Every signed-in device fetches them and keeps a copy; parents can read them only while the child's account is valid. The rule is in the clinic's Firestore rules, kept outside the repositories.
- On the computer that has the `lyrics/` folder, the app reads the files by itself (localhost only).
- Linked to the reports page: `songs` → `songs-children-v1` in `assets/speech-sync.js`, the reports dashboard, `apps/apps.json` and the tools page.
- `npm test` also plays the clinic link with a stand-in database (`tests/clinic.cjs`).
- Still to do: recordings in place of the temporary Mac voices.

- `assets/auto-plan.js`: every child starts with three goals the app can measure; an achieved goal (3 sessions in a row at 80%) adds the next. A goal the therapist removed is not added again (`child.planAuto`).
- Sessions carry `by` (therapist when the lock is open, else parents); the report shows both sides.
