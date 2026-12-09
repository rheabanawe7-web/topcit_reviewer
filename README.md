# CERTi3.14 TOPCIT reviewer: Data Management, in episodes

A static website with no build step: plain HTML, CSS and JavaScript. Vercel deploys it as-is.

## Folder map

| Path | What it is |
|---|---|
| `index.html` | Home page with the episode list |
| `episode.html` | One page that shows any episode (`episode.html?id=2-4`) |
| `data/episodes.js` | Scenes, takeaways, Gemini prompts and questions |
| `data/exam.js` | The 20-item TOPCIT mock exam (`exam.html`) |
| `js/sim*.js` | The simulators, one per episode, shown under Practice in the sidebar |
| `vendor/sqljs/` | SQLite compiled for the browser (sql.js, MIT licence), used by the 2.3 SQL sandbox |
| `data/notes.js` | Study notes under each scene: explanation, example, table, key terms, exam trap |
| `media/2-4/scene-01.mp4` … | The Gemini clips. File names must match the scene number |
| `css/style.css` | All styling |
| `js/` | Page logic (scenes, simulator, quiz, saved progress) |

## Add a Gemini clip

1. Open the episode on the site and go to the scene. Click **Copy Gemini prompt**.
2. Generate the clip in Gemini and download it.
3. Rename it to `scene-01.mp4`, `scene-02.mp4` and so on (two digits), and put it in `media/<episode id>/`.
4. Commit or upload to GitHub. Vercel redeploys within about a minute.

## Add your 20 questions

Open `data/episodes.js`, find your episode, and fill in `questions: []` using episode `2-4` as the pattern.
When your episode is finished, change `status: "production"` to `status: "ready"`.

- MC: `{ type: "MC", q: "...", choices: ["a", "b", "c", "d"], answer: 0, why: "..." }` (answer 0 = a)
- ID: `{ type: "ID", q: "...", accept: ["term", "other spelling"], model: "Term", why: "..." }`
- SIT / IBT: `{ type: "SIT", q: "...", model: "model answer", why: "..." }`. IBT can also take `table` and `parts`.

## Preview on your own laptop

Double-click `index.html`, or run `npx serve .` in this folder.
