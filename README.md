# يلا نغني · Yalla Sing

Songs from YouTube with picture cards (AAC style), three at a time along the song, for speech and language therapy.

- Add a song: one entry in `assets/songs.js`, pictures in `assets/pictures.js`, voices in `assets/audio/<lang>/<card>.m4a`.
- Word times: therapist tools, «توقيت الكلمات», tap along, «نسخ التوقيت», then paste into `assets/songs.js`.
- Build the offline list after any change: `npm run build`. Test: `npm test` (a stand-in plays YouTube's part).
- The words page shows every line with a square card for each card word; the other words come from the same .srt. Without it, only the cards show.
- Songs always stream from YouTube's own player; nothing is downloaded or placed over it. The repo holds no lyrics: the big lyric line comes from an .srt the therapist adds on their own device.

Before publishing: replace the temporary Mac voices with recordings; add the app (`songs` → `songs-children-v1`) to every copy of `speech-sync.js` and `accounts.js`, the reports dashboard, `apps/apps.json` and the tools page (Language).

- `lyrics/<song id>.srt` (not in git): the songs' words beside the app on this computer; the lyric line and the words page read them by themselves. A file added in «توقيت الكلمات» on a device wins over it.
- `assets/auto-plan.js`: every child starts with three goals the app can measure; an achieved goal (3 sessions in a row at 80%) adds the next. A goal the therapist removed is not added again (`child.planAuto`).
- Sessions carry `by` (therapist when the lock is open, else parents); the report shows both sides.
