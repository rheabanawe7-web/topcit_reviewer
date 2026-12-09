/* Episode page: header + the Watch section (scenes). */
(function () {
  const params = new URLSearchParams(location.search);
  const ep = window.EPISODES.find(function (e) { return e.id === params.get("id"); }) || window.EPISODES[3];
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

  if (ep.simulator) {
    document.getElementById("play").hidden = false;
  } else {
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

  function render(i) {
    const scene = ep.scenes[i];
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
      '<details class="prompt-box"><summary>Gemini prompt for this scene</summary><pre>' + escapeHtml(promptFor(scene)) + "</pre></details>" +
      '<div class="scene-nav">' +
        (i > 0 ? '<button class="btn btn-quiet" type="button" data-go="' + (i - 1) + '">Previous scene</button>' : "<span></span>") +
        (i < ep.scenes.length - 1 ? '<button class="btn btn-primary" type="button" data-go="' + (i + 1) + '">Next scene</button>' : '<a class="btn btn-primary" href="' + (ep.simulator ? "#play" : "#prove") + '">' + (ep.simulator ? "On to the simulator" : "On to the questions") + "</a>") +
      "</div>";

    const video = stage.querySelector("video");
    const caption = stage.querySelector(".caption");
    const unfilmed = stage.querySelector(".unfilmed");
    video.addEventListener("error", function () { video.hidden = true; unfilmed.hidden = false; }, { once: true });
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
  render(0);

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
