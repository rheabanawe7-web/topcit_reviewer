/* Prove section: the 20 practice items, one at a time. */
(function () {
  const ep = window.CURRENT_EP;
  const root = document.getElementById("quiz");
  const P = window.Progress;
  const esc = window.escapeHtml;
  const LETTERS = "abcd";

  if (!ep.questions.length) {
    root.innerHTML =
      '<div class="empty">' +
        "<p><strong>" + ep.owner + " is writing these 20 items.</strong> Until they're in, the matching questions are in section " + ep.number + " of the written reviewer.</p>" +
        '<p>Want to help? Add them to <code>data/episodes.js</code> using episode 2.4 as the pattern.</p>' +
      "</div>";
    return;
  }

  let order = ep.questions.map(function (_, i) { return i; });
  let pos = 0;

  root.innerHTML =
    '<div class="quiz-top">' +
      '<p class="quiz-score" aria-live="polite"></p>' +
      '<div class="quiz-tools">' +
        '<button type="button" class="btn btn-quiet btn-small" data-mode="missed">Retry only missed</button>' +
        '<button type="button" class="btn btn-quiet btn-small" data-mode="all">All 20</button>' +
        '<button type="button" class="btn btn-quiet btn-small" data-mode="clear">Clear my results</button>' +
      "</div>" +
    "</div>" +
    '<ol class="dots" aria-label="Items"></ol>' +
    '<article class="card" aria-live="polite"></article>';

  const card = root.querySelector(".card");
  const dots = root.querySelector(".dots");

  root.querySelector('[data-mode="all"]').addEventListener("click", function () { order = ep.questions.map(function (_, i) { return i; }); pos = 0; draw(); });
  root.querySelector('[data-mode="missed"]').addEventListener("click", function () {
    const m = ep.questions.map(function (_, i) { return i; }).filter(function (i) { return P.get(ep.id, i) !== "right"; });
    if (!m.length) { flash("Nothing to retry. Every item is marked correct."); return; }
    order = m; pos = 0; draw();
  });
  root.querySelector('[data-mode="clear"]').addEventListener("click", function () { P.clear(ep.id); order = ep.questions.map(function (_, i) { return i; }); pos = 0; draw(); });

  function flash(msg) { root.querySelector(".quiz-score").textContent = msg; }

  function score() {
    const s = P.summary(ep.id, ep.questions.length);
    root.querySelector(".quiz-score").textContent = s.done
      ? s.right + " of " + s.total + " correct. " + (s.total - s.done) + " not tried yet."
      : "20 items. Your results are saved in this browser.";
    dots.innerHTML = ep.questions.map(function (q, i) {
      const st = P.get(ep.id, i);
      const cur = order[pos] === i ? ' aria-current="true"' : "";
      return '<li><button type="button" data-q="' + i + '" class="dot ' + (st || "") + '"' + cur + ' aria-label="Item ' + (i + 1) + (st ? ", " + (st === "right" ? "correct" : "missed") : "") + '">' + (i + 1) + "</button></li>";
    }).join("");
    dots.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        const i = +b.dataset.q;
        if (order.indexOf(i) === -1) order = ep.questions.map(function (_, k) { return k; });
        pos = order.indexOf(i); draw();
      });
    });
  }

  function draw() {
    score();
    const i = order[pos], q = ep.questions[i];
    let body = "";
    if (q.table) {
      body += '<table class="q-table"><thead><tr>' + q.table[0].map(function (h) { return '<th scope="col">' + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
        q.table.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
    }
    if (q.parts) body += '<ol class="parts" type="a">' + q.parts.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ol>";

    let answer = "";
    if (q.type === "MC") {
      answer = '<fieldset class="choices"><legend class="sr">Choose one</legend>' + q.choices.map(function (c, k) {
        return '<button type="button" class="choice" data-k="' + k + '"><span class="letter">' + LETTERS[k] + "</span><span>" + esc(c) + "</span></button>";
      }).join("") + "</fieldset>";
    } else if (q.type === "ID") {
      answer = '<form class="id-form"><label for="id-in">Your answer</label><div class="id-row"><input id="id-in" autocomplete="off" spellcheck="false"><button class="btn btn-primary" type="submit">Check</button></div></form>';
    } else {
      answer = '<label for="free" class="free-label">Write your answer first, then compare</label><textarea id="free" rows="5"></textarea><button type="button" class="btn btn-primary" data-reveal>Show the model answer</button>';
    }

    card.innerHTML =
      '<header class="card-head"><span class="qtype qtype-' + q.type + '">' + q.type + "</span><span>Item " + (i + 1) + " of " + ep.questions.length + "</span></header>" +
      qHtml(q.q) + body + answer +
      '<div class="feedback" hidden></div>' +
      '<nav class="card-nav">' +
        '<button type="button" class="btn btn-quiet" data-nav="-1"' + (pos === 0 ? " disabled" : "") + ">Previous</button>" +
        '<button type="button" class="btn btn-quiet" data-nav="1"' + (pos === order.length - 1 ? " disabled" : "") + ">Next item</button>" +
      "</nav>";

    card.querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () { pos += +b.dataset.nav; draw(); card.querySelector(".q").scrollIntoView({ block: "nearest" }); });
    });

    const fb = card.querySelector(".feedback");
    function show(ok, html) {
      fb.hidden = false;
      fb.className = "feedback " + (ok === true ? "is-right" : ok === false ? "is-wrong" : "");
      fb.innerHTML = html;
    }

    if (q.type === "MC") {
      card.querySelectorAll(".choice").forEach(function (b) {
        b.addEventListener("click", function () {
          const k = +b.dataset.k, ok = k === q.answer;
          card.querySelectorAll(".choice").forEach(function (x) {
            x.disabled = true;
            if (+x.dataset.k === q.answer) x.classList.add("is-answer");
            else if (x === b) x.classList.add("is-picked");
          });
          P.set(ep.id, i, ok ? "right" : "wrong"); score();
          show(ok, "<h3>" + (ok ? "Correct." : "Not this one. The answer is " + LETTERS[q.answer] + ".") + "</h3><p>" + esc(q.why) + "</p>");
        });
      });
    } else if (q.type === "ID") {
      const input = card.querySelector("#id-in");
      card.querySelector(".id-form").addEventListener("submit", function (e) {
        e.preventDefault();
        const v = norm(input.value);
        if (!v) { input.focus(); return; }
        const ok = q.accept.some(function (a) { return norm(a) === v; });
        P.set(ep.id, i, ok ? "right" : "wrong"); score();
        show(ok, "<h3>" + (ok ? "Correct: " : "The answer is ") + esc(q.model) + "</h3><p>" + esc(q.why) + "</p>" +
          (ok ? "" : '<button type="button" class="btn btn-small btn-quiet" data-override>I wrote the same thing in other words</button>'));
        const o = fb.querySelector("[data-override]");
        if (o) o.addEventListener("click", function () { P.set(ep.id, i, "right"); score(); fb.className = "feedback is-right"; o.remove(); });
      });
    } else {
      card.querySelector("[data-reveal]").addEventListener("click", function (e) {
        e.target.remove();
        show(null,
          "<h3>Model answer</h3><p class=\"model\">" + esc(q.model) + "</p><p class=\"why\">" + esc(q.why) + "</p>" +
          '<p class="self">How did yours compare?</p><div class="self-row">' +
            '<button type="button" class="btn btn-small" data-self="right">I had the key points</button>' +
            '<button type="button" class="btn btn-small btn-quiet" data-self="wrong">I missed something</button></div>');
        fb.querySelectorAll("[data-self]").forEach(function (b) {
          b.addEventListener("click", function () {
            P.set(ep.id, i, b.dataset.self); score();
            fb.querySelector(".self-row").innerHTML = "<p>" + (b.dataset.self === "right" ? "Marked as correct." : "Marked to retry later.") + "</p>";
          });
        });
      });
    }
  }

  // Text after a blank line in a question is shown as code (SQL, table definitions).
  function qHtml(text) {
    const cut = text.indexOf("\n\n");
    if (cut === -1) return '<p class="q">' + esc(text) + "</p>";
    return '<p class="q">' + esc(text.slice(0, cut)) + '</p><pre class="q-code"><code>' + esc(text.slice(cut + 2)) + "</code></pre>";
  }

  function norm(s) { return s.toLowerCase().replace(/[()\s.]+/g, " ").replace(/\s+/g, " ").trim(); }

  draw();
})();
