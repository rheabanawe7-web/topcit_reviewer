/* Episode page: header + the Watch section (scenes). */
(function () {
  const params = new URLSearchParams(location.search);
  const ep = window.EPISODES.find(function (e) { return e.id === params.get("id"); }) || window.EPISODES[0];
  window.CURRENT_EP = ep;
  document.title = ep.number + " " + ep.title + ": CERTi3.14 TOPCIT reviewer";

  // Header with previous / next episode
  const idx = window.EPISODES.indexOf(ep);
  const prev = window.EPISODES[idx - 1], next = window.EPISODES[idx + 1];
  document.getElementById("ep-head").innerHTML =
    '<p class="ep-kicker">Episode ' + ep.number + " of the Data Management reviewer</p>" +
    '<h1 class="ep-title">' + ep.title + "</h1>" +
    '<p class="lede">' + ep.summary + "</p>" +
    '<p class="ep-byline">Written by ' + ep.owner + "</p>" +
    '<nav class="ep-pager" aria-label="Other episodes">' +
      (prev ? '<a href="episode.html?id=' + prev.id + '">Previous: ' + prev.number + " " + prev.title + "</a>" : "<span></span>") +
      (next ? '<a href="episode.html?id=' + next.id + '">Next: ' + next.number + " " + next.title + "</a>" : "") +
    "</nav>";

  const sim = window.SIMS && window.SIMS[ep.id];
  if (!sim) {
    const p = document.querySelector('[data-needs="simulator"]');
    if (p) p.remove();
  }

  // ---------- Scenes ----------
  const index = document.getElementById("scene-index");
  const stage = document.getElementById("scene-stage");

  function promptFor(scene) {
    return window.STYLE_BIBLE + "\n\nScene: " + scene.action + "\n\nLength: 8 seconds. Aspect ratio 16:9.";
  }

  function clipPath(i) {
    return "media/" + ep.id + "/scene-" + String(i + 1).padStart(2, "0") + ".mp4";
  }

  const heading = document.getElementById("watch-h");
  const panels = {
    practice: { el: document.getElementById("practice"), btn: document.getElementById("practice-btn"), heading: "Practice" },
    simulator: { el: document.getElementById("simulator"), btn: document.getElementById("sim-btn"), heading: "Simulator" }
  };
  panels.practice.btn.querySelector("span:last-child").textContent = "Questions" + (ep.questions.length ? " (" + ep.questions.length + ")" : "");

  let simMounted = false;
  if (sim) {
    document.getElementById("sim-item").hidden = false;
    panels.simulator.btn.querySelector("span:last-child").textContent = sim.title;
    document.getElementById("sim-title").textContent = sim.title;
    document.getElementById("sim-intro").textContent = sim.intro;
  }

  function hideAll() {
    stage.hidden = true;
    Object.keys(panels).forEach(function (k) { panels[k].el.hidden = true; panels[k].btn.setAttribute("aria-current", "false"); });
    index.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-current", "false"); });
  }

  // Show the simulator or the practice questions in the main area.
  function showPanel(name, scroll) {
    if (name === "simulator" && !sim) return;
    hideAll();
    const p = panels[name];
    p.el.hidden = false; p.btn.setAttribute("aria-current", "true");
    heading.textContent = p.heading;
    stage.querySelectorAll("video").forEach(function (v) { v.pause(); });
    if (name === "simulator" && !simMounted) { sim.mount(document.getElementById("sim")); simMounted = true; }
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
    if (scroll) document.getElementById("watch").scrollIntoView({ behavior: "smooth" });
  }
  window.showPanel = showPanel;
  panels.practice.btn.addEventListener("click", function () { showPanel("practice"); });
  panels.simulator.btn.addEventListener("click", function () { showPanel("simulator"); });
  window.addEventListener("hashchange", function () {
    const h = location.hash.slice(1);
    if (panels[h]) showPanel(h, true);
  });

  function render(i) {
    const scene = ep.scenes[i];
    hideAll();
    stage.hidden = false;
    heading.textContent = "Watch";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    index.querySelectorAll("button").forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });

    stage.innerHTML =
      '<div class="frame">' +
        '<div class="frame-bar"><span>Scene ' + (i + 1) + " of " + ep.scenes.length + "</span><span>" + scene.title + "</span></div>" +
        '<div class="frame-screen">' +
          '<video playsinline controls preload="metadata" src="' + clipPath(i) + '"></video>' +
          '<p class="caption" aria-live="off"></p>' +
          '<div class="unfilmed" hidden>' +
            '<div class="unfilmed-cast">' + window.Cast.t1("wait") + window.Cast.cabinet(false) + window.Cast.t2("wait") + "</div>" +
            "<p><strong>This scene hasn't been filmed yet.</strong> Copy the prompt, paste it into Gemini's video tool, then save the clip as <code>" + clipPath(i) + "</code>.</p>" +
            '<button class="btn btn-small" type="button" data-copy>Copy Gemini prompt</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="takeaway"><h3>Takeaway</h3><p>' + scene.takeaway + "</p></div>" +
      notesHtml((window.NOTES && window.NOTES[ep.id] || [])[i]) +
      '<details class="prompt-box" hidden><summary>Gemini prompt for this scene</summary><pre>' + escapeHtml(promptFor(scene)) + "</pre></details>" +
      '<div class="scene-nav">' +
        (i > 0 ? '<button class="btn btn-quiet" type="button" data-go="' + (i - 1) + '">Previous scene</button>' : "<span></span>") +
        (i < ep.scenes.length - 1 ? '<button class="btn btn-primary" type="button" data-go="' + (i + 1) + '">Next scene</button>' : (sim ? '<button class="btn btn-primary" type="button" data-panel="simulator">On to the simulator</button>' : '<button class="btn btn-primary" type="button" data-panel="practice">On to the questions</button>')) +
      "</div>";

    const video = stage.querySelector("video");
    const caption = stage.querySelector(".caption");
    const unfilmed = stage.querySelector(".unfilmed");
    video.addEventListener("error", function () {
      video.hidden = true; unfilmed.hidden = false;
      stage.querySelector(".prompt-box").hidden = false; // the prompt is only needed until the clip exists
    }, { once: true });
    if (scene.labels) {
      const sync = function () {
        let text = "";
        scene.labels.forEach(function (l) { if (video.currentTime >= l[0]) text = l[1]; });
        caption.textContent = text;
        caption.classList.toggle("on", !!text);
      };
      video.addEventListener("timeupdate", sync);
      video.addEventListener("seeked", sync);
    }
    stage.querySelector("[data-copy]").addEventListener("click", function (e) { copy(promptFor(scene), e.target); });
    stage.querySelectorAll("[data-panel]").forEach(function (b) {
      b.addEventListener("click", function () { showPanel(b.dataset.panel, true); panels[b.dataset.panel].btn.focus(); });
    });
    stage.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { render(+b.dataset.go); index.querySelectorAll("button")[+b.dataset.go].focus(); });
    });
  }

  ep.scenes.forEach(function (s, i) {
    const li = document.createElement("li");
    li.innerHTML = '<button type="button"><span class="si-num">' + (i + 1) + "</span><span>" + s.title + "</span></button>";
    li.querySelector("button").addEventListener("click", function () { render(i); });
    index.appendChild(li);
  });
  const startPanel = location.hash.slice(1);
  render(0);
  if (panels[startPanel]) showPanel(startPanel);

  function notesHtml(n) {
    if (!n) return "";
    let h = '<section class="notes" aria-label="Study notes">';
    h += '<div class="notes-main">' + (n.explain || []).map(function (p) { return "<p>" + p + "</p>"; }).join("");
    if (n.example) {
      h += '<div class="note-example"><h4>Example</h4><p>' + n.example.text + "</p>" +
        (n.example.code ? "<pre><code>" + escapeHtml(n.example.code) + "</code></pre>" : "") + "</div>";
    }
    if (n.table) {
      h += '<div class="note-table"><table><thead><tr>' + n.table[0].map(function (c) { return '<th scope="col">' + c + "</th>"; }).join("") +
        "</tr></thead><tbody>" + n.table.slice(1).map(function (r) {
          return "<tr>" + r.map(function (c, k) { return k === 0 ? '<th scope="row">' + c + "</th>" : "<td>" + c + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
    }
    h += "</div>";
    h += '<aside class="notes-side">';
    if (n.terms) {
      h += '<div><h4>Key terms</h4><dl class="terms">' + n.terms.map(function (t) { return "<dt>" + t[0] + "</dt><dd>" + t[1] + "</dd>"; }).join("") + "</dl></div>";
    }
    if (n.trap) h += '<div class="trap"><h4>Exam trap</h4><p>' + n.trap + "</p></div>";
    h += "</aside></section>";
    return h;
  }

  function copy(text, btn) {
    const done = function () { const o = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = o; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    else fallback();
    function fallback() {
      const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
      t.remove();
    }
  }

  function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  window.escapeHtml = escapeHtml;
})();
