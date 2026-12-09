/* TOPCIT mock exam: intro → timed exam → results with self-marking. */
(function () {
  const X = window.EXAM;
  const root = document.getElementById("exam");
  const KEY = "certi314-exam-v1";
  const L = "①②③④";
  let st = load() || blank();
  let pos = 0, timerId = null;

  function blank() { return { answers: {}, flags: {}, self: {}, startedAt: null, finishedAt: null, timed: true }; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* in-memory only */ } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().replace(/[()\s.]+/g, " ").replace(/\s+/g, " ").trim(); }

  // ---------- grading ----------
  function grade(i) {
    const it = X.items[i], a = st.answers[i];
    if (it.type === "WRITTEN") return st.self[i] || "pending";
    if (a === undefined || a === "" || (Array.isArray(a) && a.every(function (v) { return !v; }))) return "wrong";
    if (it.type === "MC") return a === it.answer ? "right" : "wrong";
    if (it.type === "ID") {
      if (it.set) {
        const got = a.split(/,|\band\b/i).map(norm).filter(Boolean).sort();
        const want = it.accept.map(norm).sort();
        return JSON.stringify(got) === JSON.stringify(want) ? "right" : "wrong";
      }
      return it.accept.some(function (x) { return norm(x) === norm(a); }) ? "right" : "wrong";
    }
    if (it.type === "BLANKS") {
      return it.blanks.every(function (b, k) { return b.accept.some(function (x) { return norm(x) === norm((a || [])[k]); }); }) ? "right" : "wrong";
    }
    return "wrong";
  }
  function answered(i) {
    const a = st.answers[i];
    if (a === undefined || a === "") return false;
    if (Array.isArray(a)) return a.some(function (v) { return v; });
    return true;
  }

  // ---------- shared bits ----------
  function figure(it) {
    let h = "";
    if (it.code) h += '<pre class="q-code"><code>' + esc(it.code) + "</code></pre>";
    if (it.table) h += '<table class="q-table"><thead><tr>' + it.table[0].map(function (c) { return '<th scope="col">' + esc(c) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + it.table.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
    if (it.note) h += '<p class="ex-note">' + esc(it.note) + "</p>";
    if (it.parts) h += '<ol class="parts">' + it.parts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>";
    return h;
  }
  function typeLabel(it) { return { MC: "Multiple choice", ID: "Short answer", BLANKS: "Fill in the blanks", WRITTEN: "Written" }[it.type]; }

  // ---------- intro ----------
  function intro() {
    stopTimer();
    const counts = {};
    X.items.forEach(function (it) { counts[it.area] = (counts[it.area] || 0) + 1; });
    const inProgress = st.startedAt && !st.finishedAt;
    root.innerHTML =
      '<section class="ex-intro">' +
        '<h1 class="ep-title">TOPCIT mock exam</h1>' +
        '<p class="lede">Twenty items across all six TOPCIT areas, in the styles the real test uses: multiple choice, short answers and written tasks. Take it in one sitting, like the real thing.</p>' +
        '<dl class="ex-facts"><div><dt>20</dt><dd>items</dd></div><div><dt>' + X.minutes + '</dt><dd>minutes</dd></div><div><dt>6</dt><dd>TOPCIT areas</dd></div></dl>' +
        '<div class="ex-how">' +
          "<p>Multiple-choice and short-answer items are checked automatically. For written items, you'll compare your answer with a model answer after you submit, then mark it yourself. Your answers are saved in this browser, so you can close the tab and continue later.</p>" +
        "</div>" +
        '<h2 class="ex-h">What it covers</h2><ul class="ex-areas">' + Object.keys(X.areas).map(function (k) {
          return "<li><span>" + esc(X.areas[k]) + "</span><span>" + (counts[k] || 0) + " item" + (counts[k] === 1 ? "" : "s") + "</span></li>";
        }).join("") + "</ul>" +
        '<div class="hero-actions">' +
          (inProgress
            ? '<button type="button" class="btn btn-primary" data-go="resume">Continue where you left off</button><button type="button" class="btn btn-quiet" data-go="restart">Start over</button>'
            : st.finishedAt
              ? '<button type="button" class="btn btn-primary" data-go="results">See your last results</button><button type="button" class="btn btn-quiet" data-go="restart">Retake the exam</button>'
              : '<button type="button" class="btn btn-primary" data-go="timed">Start the ' + X.minutes + '-minute exam</button><button type="button" class="btn btn-quiet" data-go="untimed">Start without a timer</button>') +
        "</div>" +
      "</section>";
    root.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        const g = b.dataset.go;
        if (g === "restart") { st = blank(); save(); intro(); return; }
        if (g === "results") { results(); return; }
        if (g === "timed" || g === "untimed") { st = blank(); st.timed = g === "timed"; st.startedAt = Date.now(); save(); }
        pos = 0; take();
      });
    });
  }

  // ---------- taking ----------
  function take() {
    root.innerHTML =
      '<div class="ex-bar">' +
        '<p class="ex-progress" aria-live="polite"></p>' +
        '<p class="ex-timer" aria-live="off"></p>' +
        '<button type="button" class="btn btn-primary btn-small" data-act="submit">Submit exam</button>' +
      "</div>" +
      '<ol class="dots ex-dots" aria-label="Items"></ol>' +
      '<article class="card ex-card"></article>';
    root.querySelector('[data-act="submit"]').addEventListener("click", function () {
      const left = X.items.filter(function (_, i) { return !answered(i); }).length;
      const box = root.querySelector(".ex-card");
      box.innerHTML = '<h2 class="ex-h">Submit the exam?</h2><p>' + (left ? "You still have <strong>" + left + " unanswered item" + (left === 1 ? "" : "s") + "</strong>. They'll count as wrong." : "Every item has an answer.") +
        " After you submit, you can't change your answers.</p>" +
        '<div class="card-nav"><button type="button" class="btn btn-quiet" data-act="back">Keep working</button><button type="button" class="btn btn-primary" data-act="confirm">Submit and see results</button></div>';
      box.querySelector('[data-act="back"]').addEventListener("click", draw);
      box.querySelector('[data-act="confirm"]').addEventListener("click", finish);
    });
    startTimer();
    draw();
  }

  function draw() {
    const n = X.items.length;
    const done = X.items.filter(function (_, i) { return answered(i); }).length;
    root.querySelector(".ex-progress").textContent = "Item " + (pos + 1) + " of " + n + ". " + done + " answered.";
    root.querySelector(".ex-dots").innerHTML = X.items.map(function (_, i) {
      return '<li><button type="button" class="dot' + (answered(i) ? " answered" : "") + (st.flags[i] ? " flagged" : "") + '"' + (i === pos ? ' aria-current="true"' : "") +
        ' data-q="' + i + '" aria-label="Item ' + (i + 1) + (answered(i) ? ", answered" : "") + (st.flags[i] ? ", flagged" : "") + '">' + (i + 1) + "</button></li>";
    }).join("");
    root.querySelectorAll(".ex-dots button").forEach(function (b) { b.addEventListener("click", function () { pos = +b.dataset.q; draw(); }); });

    const it = X.items[pos], a = st.answers[pos];
    let input = "";
    if (it.type === "MC") {
      input = '<fieldset class="choices"><legend class="sr">Choose one</legend>' + it.choices.map(function (c, k) {
        return '<button type="button" class="choice' + (a === k ? " is-chosen" : "") + '" aria-pressed="' + (a === k) + '" data-k="' + k + '"><span class="letter">' + L[k] + "</span><span>" + esc(c) + "</span></button>";
      }).join("") + "</fieldset>";
    } else if (it.type === "ID") {
      input = '<label class="free-label" for="ex-in">Your answer</label><input id="ex-in" autocomplete="off" spellcheck="false" value="' + esc(a || "") + '">';
    } else if (it.type === "BLANKS") {
      input = it.blanks.map(function (b, k) {
        return '<div class="ex-blank"><label for="ex-b' + k + '">' + esc(b.label) + '</label><input id="ex-b' + k + '" data-b="' + k + '" autocomplete="off" value="' + esc((a || [])[k] || "") + '"></div>';
      }).join("");
    } else {
      input = '<label class="free-label" for="ex-ta">Your answer</label><textarea id="ex-ta" rows="9">' + esc(a || "") + "</textarea>";
    }

    const card = root.querySelector(".ex-card");
    card.innerHTML =
      '<header class="card-head"><span class="qtype ex-type-' + it.type + '">' + typeLabel(it) + "</span><span>" + esc(X.areas[it.area]) + "</span></header>" +
      '<p class="q">' + (pos + 1) + ". " + esc(it.q) + "</p>" + figure(it) + input +
      '<nav class="card-nav">' +
        '<button type="button" class="btn btn-quiet" data-nav="-1"' + (pos === 0 ? " disabled" : "") + ">Previous</button>" +
        '<button type="button" class="btn btn-quiet btn-small ex-flag" aria-pressed="' + !!st.flags[pos] + '" data-act="flag">' + (st.flags[pos] ? "Flagged for review" : "Flag for review") + "</button>" +
        (pos < n - 1 ? '<button type="button" class="btn btn-primary" data-nav="1">Next item</button>' : '<button type="button" class="btn btn-primary" data-act="submit2">Review and submit</button>') +
      "</nav>";

    card.querySelectorAll(".choice").forEach(function (b) {
      b.addEventListener("click", function () { st.answers[pos] = +b.dataset.k; save(); draw(); card.querySelector('[data-k="' + b.dataset.k + '"]').focus(); });
    });
    const inp = card.querySelector("#ex-in, #ex-ta");
    if (inp) inp.addEventListener("input", function () { st.answers[pos] = inp.value; save(); refreshDots(); });
    card.querySelectorAll("[data-b]").forEach(function (el) {
      el.addEventListener("input", function () {
        const arr = (st.answers[pos] || []).slice(); arr[+el.dataset.b] = el.value; st.answers[pos] = arr; save(); refreshDots();
      });
    });
    card.querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () { pos += +b.dataset.nav; draw(); root.querySelector(".ex-bar").scrollIntoView({ block: "nearest" }); });
    });
    card.querySelector('[data-act="flag"]').addEventListener("click", function () { st.flags[pos] = !st.flags[pos]; save(); draw(); });
    const s2 = card.querySelector('[data-act="submit2"]');
    if (s2) s2.addEventListener("click", function () { root.querySelector('[data-act="submit"]').click(); });
  }
  function refreshDots() {
    const b = root.querySelector('.ex-dots [data-q="' + pos + '"]');
    if (b) b.classList.toggle("answered", answered(pos));
    const n = X.items.filter(function (_, i) { return answered(i); }).length;
    root.querySelector(".ex-progress").textContent = "Item " + (pos + 1) + " of " + X.items.length + ". " + n + " answered.";
  }

  function startTimer() {
    stopTimer();
    const el = root.querySelector(".ex-timer");
    if (!st.timed) { el.textContent = "No time limit"; return; }
    function tick() {
      const left = Math.max(0, Math.round(X.minutes * 60 - (Date.now() - st.startedAt) / 1000));
      el.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + " left";
      el.classList.toggle("is-low", left <= 300);
      if (left === 0) { stopTimer(); finish(); }
    }
    tick(); timerId = setInterval(tick, 1000);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  function finish() { stopTimer(); st.finishedAt = Date.now(); save(); results(); window.scrollTo(0, 0); }

  // ---------- results ----------
  function results() {
    stopTimer();
    const g = X.items.map(function (_, i) { return grade(i); });
    const right = g.filter(function (x) { return x === "right"; }).length;
    const pending = g.filter(function (x) { return x === "pending"; }).length;
    const mins = st.finishedAt && st.startedAt ? Math.round((st.finishedAt - st.startedAt) / 60000) : null;

    const areaRows = Object.keys(X.areas).map(function (k) {
      let t = 0, r = 0;
      X.items.forEach(function (it, i) { if (it.area === k) { t++; if (g[i] === "right") r++; } });
      return { name: X.areas[k], t: t, r: r };
    });

    root.innerHTML =
      '<section class="ex-results">' +
        '<h1 class="ep-title">Your results</h1>' +
        '<p class="ex-score"><span class="ex-big">' + right + "</span> of 20 correct" + (pending ? ", with " + pending + " written item" + (pending === 1 ? "" : "s") + " still to mark" : "") + ".</p>" +
        (mins !== null ? '<p class="ex-meta">Time taken: ' + mins + " minute" + (mins === 1 ? "" : "s") + (st.timed ? " of " + X.minutes : "") + ".</p>" : "") +
        (pending ? '<p class="ex-meta">Scroll down to each written item, compare your answer with the model answer, and mark it. Your score updates as you go.</p>' : "") +
        '<h2 class="ex-h">By area</h2>' +
        '<table class="ex-area-table"><thead><tr><th scope="col">Area</th><th scope="col">Correct</th><th scope="col"><span class="sr">Bar</span></th></tr></thead><tbody>' +
          areaRows.map(function (a) {
            const pct = a.t ? Math.round(a.r / a.t * 100) : 0;
            return '<tr><th scope="row">' + esc(a.name) + "</th><td>" + a.r + " / " + a.t + '</td><td><span class="ex-meter"><span style="width:' + pct + '%"></span></span></td></tr>';
          }).join("") +
        "</tbody></table>" +
        '<h2 class="ex-h">Review every item</h2>' +
        '<ol class="ex-review">' + X.items.map(function (it, i) { return reviewItem(it, i, g[i]); }).join("") + "</ol>" +
        '<div class="hero-actions"><button type="button" class="btn btn-primary" data-go="restart">Retake the exam</button><a class="btn btn-quiet" href="index.html#episodes">Back to the episodes</a></div>' +
      "</section>";

    root.querySelectorAll("[data-self]").forEach(function (b) {
      b.addEventListener("click", function () {
        st.self[+b.dataset.i] = b.dataset.self; save();
        const y = window.scrollY; results(); window.scrollTo(0, y);
        const d = root.querySelector('[data-item="' + b.dataset.i + '"]'); if (d) d.open = true;
      });
    });
    root.querySelector('[data-go="restart"]').addEventListener("click", function () { st = blank(); save(); intro(); window.scrollTo(0, 0); });
  }

  function yourAnswer(it, i) {
    const a = st.answers[i];
    if (!answered(i)) return "<em>No answer</em>";
    if (it.type === "MC") return L[a] + " " + esc(it.choices[a]);
    if (it.type === "BLANKS") return it.blanks.map(function (b, k) { return esc(b.label) + " " + esc((a || [])[k] || "—"); }).join("<br>");
    return esc(a).replace(/\n/g, "<br>");
  }
  function correctAnswer(it) {
    if (it.type === "MC") return L[it.answer] + " " + esc(it.choices[it.answer]);
    return esc(it.model).replace(/\n/g, "<br>");
  }

  function reviewItem(it, i, gr) {
    const label = { right: "Correct", wrong: "Wrong", pending: "To mark" }[gr];
    return '<li><details class="ex-ri ex-' + gr + '" data-item="' + i + '"' + (gr === "pending" ? " open" : "") + ">" +
      "<summary><span class=\"ex-chip\">" + label + "</span><span class=\"ex-ri-q\">" + (i + 1) + ". " + esc(it.q.length > 110 ? it.q.slice(0, 107) + "…" : it.q) + "</span></summary>" +
      '<div class="ex-ri-body">' +
        '<p class="q">' + esc(it.q) + "</p>" + figure(it) +
        (it.type === "MC" ? '<ol class="ex-ri-choices">' + it.choices.map(function (c, k) { return "<li" + (k === it.answer ? ' class="is-answer"' : "") + ">" + L[k] + " " + esc(c) + "</li>"; }).join("") + "</ol>" : "") +
        '<div class="ex-compare"><div><h4>Your answer</h4><p>' + yourAnswer(it, i) + "</p></div><div><h4>" + (it.type === "WRITTEN" ? "Model answer" : "Correct answer") + "</h4><p>" + correctAnswer(it) + "</p></div></div>" +
        (it.why ? '<p class="ex-why">' + esc(it.why) + "</p>" : "") +
        (it.flag ? '<p class="ex-flagnote">' + esc(it.flag) + "</p>" : "") +
        (it.type === "WRITTEN" ? '<div class="self-row"><span>How did yours compare?</span>' +
          '<button type="button" class="btn btn-small' + (st.self[i] === "right" ? " btn-primary" : "") + '" data-self="right" data-i="' + i + '">I had the key points</button>' +
          '<button type="button" class="btn btn-small' + (st.self[i] === "wrong" ? " btn-primary" : " btn-quiet") + '" data-self="wrong" data-i="' + i + '">I missed something</button></div>' : "") +
      "</div></details></li>";
  }

  if (st.finishedAt) results(); else intro();
})();
