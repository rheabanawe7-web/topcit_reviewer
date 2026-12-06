(function () {
  // Storyboard strip in the hero
  const C = window.Cast;
  const art = {
    read:    '<div class="mini">' + C.t1("calm") + '<span class="val">100</span>' + C.t2("calm") + '</div>',
    t1write: '<div class="mini">' + C.t1("happy") + '<span class="val val-t1">150</span>' + C.t2("calm") + '</div>',
    t2write: '<div class="mini">' + C.t1("calm") + '<span class="val val-t2">70</span>' + C.t2("happy") + '</div>',
    lost:    '<div class="mini">' + C.t1("shock") + '<span class="val val-bad">70?</span>' + C.t2("calm") + '</div>'
  };
  document.querySelectorAll("[data-art]").forEach(function (el) { el.innerHTML = art[el.dataset.art]; });

  // Episode list
  const list = document.getElementById("ep-list");
  window.EPISODES.forEach(function (ep) {
    const total = ep.questions.length;
    const s = window.Progress.summary(ep.id, total);
    const ready = ep.status === "ready";
    const li = document.createElement("li");
    li.className = "ep-row" + (ready ? " is-ready" : "");
    li.innerHTML =
      '<span class="ep-num">' + ep.number + "</span>" +
      '<div class="ep-body">' +
        '<h3><a href="episode.html?id=' + ep.id + '">' + ep.title + "</a></h3>" +
        "<p>" + ep.summary + "</p>" +
        '<p class="ep-meta">' + ep.scenes.length + " scenes" + (total ? ", " + total + " practice items" : "") + ". Written by " + ep.owner + ".</p>" +
      "</div>" +
      '<div class="ep-state">' +
        (ready
          ? (s.done
              ? '<span class="score">' + s.right + "/" + total + '</span><span class="score-label">correct so far</span>'
              : '<span class="badge badge-ready">Ready</span>')
          : '<span class="badge">In production</span>') +
      "</div>";
    list.appendChild(li);
  });
})();
