/* Small SVG drawings of the recurring cast, so the site matches the Gemini clips. */
(function () {
  const INK = "#1A2238";

  // mood: "calm" | "shock" | "wait" | "happy"
  function bot(color, mood, label) {
    mood = mood || "calm";
    const eyes = {
      calm:  '<circle cx="23" cy="30" r="5" fill="#fff"/><circle cx="41" cy="30" r="5" fill="#fff"/><circle cx="24" cy="31" r="2.2" fill="' + INK + '"/><circle cx="42" cy="31" r="2.2" fill="' + INK + '"/>',
      happy: '<path d="M18 31 q5 -6 10 0 M36 31 q5 -6 10 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
      shock: '<circle cx="23" cy="30" r="6.5" fill="#fff"/><circle cx="41" cy="30" r="6.5" fill="#fff"/><circle cx="23" cy="30" r="1.8" fill="' + INK + '"/><circle cx="41" cy="30" r="1.8" fill="' + INK + '"/>',
      wait:  '<path d="M18 31 h10 M36 31 h10" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>'
    }[mood];
    const mouth = {
      calm:  '<path d="M27 41 h10" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>',
      happy: '<path d="M26 40 q6 5 12 0" stroke="' + INK + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
      shock: '<ellipse cx="32" cy="42" rx="3.2" ry="4" fill="' + INK + '"/>',
      wait:  '<path d="M26 42 q3 -2 6 0 q3 2 6 0" stroke="' + INK + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    }[mood];
    return (
      '<svg class="bot" viewBox="0 0 64 84" role="img" aria-label="' + (label || "robot") + '">' +
        '<line x1="32" y1="4" x2="32" y2="14" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="32" cy="5" r="4" fill="' + color + '" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<rect x="8" y="14" width="48" height="38" rx="9" fill="' + color + '" stroke="' + INK + '" stroke-width="3"/>' +
        eyes + mouth +
        '<rect x="16" y="56" width="32" height="20" rx="5" fill="' + color + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<line x1="22" y1="76" x2="22" y2="82" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="42" y1="76" x2="42" y2="82" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function cabinet(locked) {
    return (
      '<svg class="cabinet" viewBox="0 0 70 84" role="img" aria-label="database' + (locked ? ", locked" : "") + '">' +
        '<rect x="6" y="4" width="58" height="76" rx="6" fill="' + INK + '"/>' +
        '<rect x="13" y="12" width="44" height="18" rx="3" fill="#2C3A5C"/>' +
        '<rect x="13" y="34" width="44" height="18" rx="3" fill="#FFE45C"/>' +
        '<circle cx="35" cy="43" r="4.5" fill="#D62839"/>' +
        '<rect x="13" y="56" width="44" height="18" rx="3" fill="#2C3A5C"/>' +
        (locked ? '<g transform="translate(46 -2)"><rect x="0" y="12" width="20" height="16" rx="3" fill="#FBFCFD" stroke="' + INK + '" stroke-width="2.5"/><path d="M4 12 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="' + INK + '" stroke-width="2.5"/></g>' : "") +
      '</svg>'
    );
  }

  window.Cast = {
    T1: "#12907F",
    T2: "#EE7A1A",
    bot: bot,
    t1: function (m) { return bot("#12907F", m, "T1, the teal robot"); },
    t2: function (m) { return bot("#EE7A1A", m, "T2, the orange robot"); },
    cabinet: cabinet
  };
})();
