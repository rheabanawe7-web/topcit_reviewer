/* 2.5 OLAP cube: roll up, drill down, slice, dice and pivot 2025 sales (reviewer 2.5 #20). */
window.registerSim("2-5", {
  title: "OLAP cube explorer",
  intro: "This is the 2025 sales data from item 20, split by month and by branch. Use the buttons to roll up, drill down, slice, dice and pivot, and watch what each operation does to the table.",
  mount: function (root) {
    const esc = window.simEsc;
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const TOTAL = [35, 40, 45, 45, 50, 55, 40, 42, 48, 55, 60, 85];      // thousands of pesos
    const BAGUIO = [14, 16, 18, 18, 20, 22, 16, 17, 19, 22, 24, 34];
    const BRANCHES = ["Baguio", "Manila"];
    const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
    function value(m, b) { return (b === "Baguio" ? BAGUIO[m] : TOTAL[m] - BAGUIO[m]) * 1000; }
    function qOf(m) { return QUARTERS[Math.floor(m / 3)]; }
    const LEVELS = ["year", "quarter", "month"];
    const LEVEL_NAME = { year: "Year", quarter: "Quarter", month: "Month" };

    const st = { level: "quarter", slice: null, dice: null, pivot: false };
    const done = { a: false, b: false, c: false, d: false };
    let log = "Starting view: total sales by quarter, as in the item 20 table.";

    root.innerHTML =
      '<div class="sim">' +
        '<div class="olap-ops">' +
          '<button type="button" class="btn btn-small" data-op="up">Roll up</button>' +
          '<button type="button" class="btn btn-small" data-op="down">Drill down</button>' +
          '<span class="olap-group"><label for="olap-slice">Slice</label><select id="olap-slice"><option value="">Pick a quarter</option>' +
            QUARTERS.map(function (q) { return "<option>" + q + "</option>"; }).join("") + "</select></span>" +
          '<button type="button" class="btn btn-small" data-op="dice-open" aria-expanded="false">Dice…</button>' +
          '<button type="button" class="btn btn-small" data-op="pivot">Pivot</button>' +
          '<button type="button" class="btn btn-small btn-quiet" data-op="reset">Reset</button>' +
        "</div>" +
        '<fieldset class="olap-dice" hidden><legend>Dice: keep only these</legend>' +
          '<div class="olap-dice-row"><span>Quarters</span>' + QUARTERS.map(function (q) { return '<label><input type="checkbox" name="dq" value="' + q + '" checked> ' + q + "</label>"; }).join("") + "</div>" +
          '<div class="olap-dice-row"><span>Branches</span>' + BRANCHES.map(function (b) { return '<label><input type="checkbox" name="db" value="' + b + '" checked> ' + b + "</label>"; }).join("") + "</div>" +
          '<button type="button" class="btn btn-small btn-primary" data-op="dice">Apply dice</button>' +
        "</fieldset>" +
        '<p class="olap-log" aria-live="polite"></p>' +
        '<p class="olap-state"></p>' +
        '<div class="olap-table-wrap"></div>' +
        '<div class="kf-goals"><h4>Item 20 tasks</h4><ul class="olap-goals"></ul></div>' +
      "</div>";

    function timeMembers() {
      let months = MONTHS.map(function (_, i) { return i; });
      if (st.slice) months = months.filter(function (m) { return qOf(m) === st.slice; });
      if (st.dice) months = months.filter(function (m) { return st.dice.quarters.indexOf(qOf(m)) >= 0; });
      if (st.level === "month") return months.map(function (m) { return { label: MONTHS[m], months: [m] }; });
      if (st.level === "quarter") {
        return QUARTERS.map(function (q) { return { label: q, months: months.filter(function (m) { return qOf(m) === q; }) }; })
          .filter(function (g) { return g.months.length; });
      }
      return [{ label: "2025", months: months }];
    }
    function branches() { return st.dice ? st.dice.branches : BRANCHES; }
    function sum(ms, bs) { let t = 0; ms.forEach(function (m) { bs.forEach(function (b) { t += value(m, b); }); }); return t; }
    function peso(n) { return "₱" + n.toLocaleString("en-US"); }

    function draw() {
      const T = timeMembers(), B = branches();
      const rows = st.pivot ? B.map(function (b) { return { label: b, b: [b] }; }) : T.map(function (t) { return { label: t.label, m: t.months }; });
      const cols = st.pivot ? T.map(function (t) { return { label: t.label, m: t.months }; }) : B.map(function (b) { return { label: b, b: [b] }; });
      const allM = [].concat.apply([], T.map(function (t) { return t.months; }));
      function cell(r, c) { return sum(r.m || c.m, r.b || c.b); }
      let max = 0; rows.forEach(function (r) { cols.forEach(function (c) { max = Math.max(max, cell(r, c)); }); });

      const corner = st.pivot ? "Branch \\ " + LEVEL_NAME[st.level] : LEVEL_NAME[st.level] + " \\ Branch";
      let html = '<table class="olap-table"><thead><tr><th scope="col">' + esc(corner) + "</th>" +
        cols.map(function (c) { return '<th scope="col">' + esc(c.label) + "</th>"; }).join("") + '<th scope="col">Total</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        let rt = 0;
        html += '<tr><th scope="row">' + esc(r.label) + "</th>" + cols.map(function (c) {
          const v = cell(r, c); rt += v;
          return '<td><span class="olap-bar" style="width:calc((100% - 1.4rem) * ' + (max ? (v / max).toFixed(3) : 0) + ')"></span><span class="olap-v">' + peso(v) + "</span></td>";
        }).join("") + '<td class="olap-tot">' + peso(rt) + "</td></tr>";
      });
      html += '</tbody><tfoot><tr><th scope="row">Total</th>' + cols.map(function (c) {
        return '<td class="olap-tot">' + peso(sum(c.m || allM, c.b || B)) + "</td>";
      }).join("") + '<td class="olap-tot olap-grand">' + peso(sum(allM, B)) + "</td></tr></tfoot></table>";
      root.querySelector(".olap-table-wrap").innerHTML = html;

      root.querySelector(".olap-log").textContent = log;
      const bits = ["Level: " + LEVEL_NAME[st.level]];
      if (st.slice) bits.push("Slice: " + st.slice + " only");
      if (st.dice) bits.push("Dice: " + st.dice.quarters.join("+") + " × " + st.dice.branches.join("+"));
      if (st.pivot) bits.push("Pivoted");
      root.querySelector(".olap-state").textContent = bits.join(". ") + ".";
      root.querySelector('[data-op="up"]').disabled = st.level === "year";
      root.querySelector('[data-op="down"]').disabled = st.level === "month";
      root.querySelector("#olap-slice").value = st.slice || "";

      if (st.level === "year" && !st.slice && !st.dice) done.d = true;
      const goals = [
        ["a", "a. Combine quarterly sales into a yearly total (roll-up)"],
        ["b", "b. Move from quarterly totals to monthly details (drill-down)"],
        ["c", "c. Select only the data for Quarter 2 (slice)"],
        ["d", "d. See the total sales for 2025 (roll-up to Year)"]
      ];
      root.querySelector(".olap-goals").innerHTML = goals.map(function (g) {
        return "<li" + (done[g[0]] ? ' class="done"' : "") + ">" + g[1] + "</li>";
      }).join("");
    }

    root.querySelector('[data-op="up"]').addEventListener("click", function () {
      const from = st.level; st.level = LEVELS[LEVELS.indexOf(st.level) - 1];
      if (from === "quarter") done.a = true;
      log = "Roll-up: " + LEVEL_NAME[from] + " → " + LEVEL_NAME[st.level] + ". Detail is summed into a coarser level, so there are fewer, bigger numbers.";
      draw();
    });
    root.querySelector('[data-op="down"]').addEventListener("click", function () {
      const from = st.level; st.level = LEVELS[LEVELS.indexOf(st.level) + 1];
      if (from === "quarter") done.b = true;
      log = "Drill-down: " + LEVEL_NAME[from] + " → " + LEVEL_NAME[st.level] + ". The same totals are broken into finer detail.";
      draw();
    });
    root.querySelector("#olap-slice").addEventListener("change", function (e) {
      const q = e.target.value || null;
      st.slice = q; st.dice = null;
      if (q && st.level === "year") st.level = "quarter";
      if (q === "Q2") done.c = true;
      log = q ? "Slice: the Time dimension is fixed to " + q + ". One dimension, one value, so the cube is cut into a single slice." : "Slice removed.";
      draw();
    });
    const diceBox = root.querySelector(".olap-dice");
    root.querySelector('[data-op="dice-open"]').addEventListener("click", function (e) {
      diceBox.hidden = !diceBox.hidden; e.currentTarget.setAttribute("aria-expanded", String(!diceBox.hidden));
    });
    root.querySelector('[data-op="dice"]').addEventListener("click", function () {
      const qs = [].slice.call(root.querySelectorAll('[name="dq"]:checked')).map(function (i) { return i.value; });
      const bs = [].slice.call(root.querySelectorAll('[name="db"]:checked')).map(function (i) { return i.value; });
      if (!qs.length || !bs.length) { log = "Pick at least one quarter and one branch to dice."; draw(); return; }
      st.dice = { quarters: qs, branches: bs }; st.slice = null;
      if (st.level === "year") st.level = "quarter";
      log = "Dice: conditions on two dimensions at once (" + qs.join(", ") + " and " + bs.join(", ") + "). The result is a smaller sub-cube.";
      diceBox.hidden = true; root.querySelector('[data-op="dice-open"]').setAttribute("aria-expanded", "false");
      draw();
    });
    root.querySelector('[data-op="pivot"]').addEventListener("click", function () {
      st.pivot = !st.pivot;
      log = "Pivot: rows and columns swap. The numbers are the same; only the view rotates.";
      draw();
    });
    root.querySelector('[data-op="reset"]').addEventListener("click", function () {
      st.level = "quarter"; st.slice = null; st.dice = null; st.pivot = false;
      root.querySelectorAll(".olap-dice input").forEach(function (i) { i.checked = true; });
      log = "Reset to sales by quarter.";
      draw();
    });

    draw();
  }
});
