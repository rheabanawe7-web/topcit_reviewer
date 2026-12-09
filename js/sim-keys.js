/* 2.1 Key finder: pick columns and see whether they form a key. */
window.registerSim("2-1", {
  title: "Key finder",
  intro: "Click columns to build a set of attributes. The finder checks whether that set can identify every row, and whether it's minimal. Find both candidate keys.",
  mount: function (root) {
    const esc = window.simEsc;
    const COLS = ["StudentID", "Name", "Email", "DeptCode"];
    const ROWS = [
      ["2023-001", "Ana Cruz", "ana@school.edu", "CS"],
      ["2023-002", "Ben Reyes", "ben@school.edu", "IT"],
      ["2023-003", "Carl Dizon", "carl@school.edu", "CS"],
      ["2023-004", "Ana Cruz", "ana.c2@school.edu", "IS"],
      ["2023-005", "Dina Lim", "dina@school.edu", "IT"],
      ["2023-006", "Eli Santos", "eli@school.edu", "CS"]
    ];
    // Columns the business rules guarantee are unique (not just in today's rows).
    const RULE_UNIQUE = ["StudentID", "Email"];
    const GOALS = [["StudentID"], ["Email"]];

    let picked = [];
    const found = {};

    root.innerHTML =
      '<div class="sim">' +
        '<div class="kf-stats"><p><strong>Degree</strong> ' + COLS.length + ' <span>(columns)</span></p><p><strong>Cardinality</strong> ' + ROWS.length + ' <span>(rows)</span></p></div>' +
        '<p class="kf-label" id="kf-l">Columns in your set</p>' +
        '<div class="kf-cols" role="group" aria-labelledby="kf-l"></div>' +
        '<div class="kf-table-wrap"><table class="kf-table"><thead></thead><tbody></tbody></table></div>' +
        '<div class="verdict kf-verdict" aria-live="polite"></div>' +
        '<div class="kf-goals"><h4>Goal: find both candidate keys</h4><ul></ul></div>' +
      "</div>";

    const colsEl = root.querySelector(".kf-cols");
    COLS.forEach(function (c) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = c; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        picked = picked.indexOf(c) >= 0 ? picked.filter(function (x) { return x !== c; }) : picked.concat(c);
        picked.sort(function (a, z) { return COLS.indexOf(a) - COLS.indexOf(z); });
        draw();
      });
      colsEl.appendChild(b);
    });

    function isUnique(set) {
      if (!set.length) return false;
      const seen = {};
      for (let r = 0; r < ROWS.length; r++) {
        const k = set.map(function (c) { return ROWS[r][COLS.indexOf(c)]; }).join("\u0001");
        if (seen[k] !== undefined) return false;
        seen[k] = r;
      }
      return true;
    }
    function duplicates(set) {
      const groups = {};
      ROWS.forEach(function (row, r) {
        const k = set.map(function (c) { return row[COLS.indexOf(c)]; }).join("\u0001");
        (groups[k] = groups[k] || []).push(r);
      });
      const out = [];
      Object.keys(groups).forEach(function (k) { if (groups[k].length > 1) out.push(groups[k]); });
      return out;
    }

    function draw() {
      colsEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", picked.indexOf(b.textContent) >= 0 ? "true" : "false"); });
      root.querySelector("thead").innerHTML = "<tr>" + COLS.map(function (c) {
        return '<th scope="col"' + (picked.indexOf(c) >= 0 ? ' class="on"' : "") + ">" + c + "</th>";
      }).join("") + "</tr>";

      const dups = picked.length ? duplicates(picked) : [];
      const dupRows = {}; dups.forEach(function (g) { g.forEach(function (r) { dupRows[r] = true; }); });
      root.querySelector("tbody").innerHTML = ROWS.map(function (row, r) {
        return "<tr" + (dupRows[r] ? ' class="dup"' : "") + ">" + row.map(function (v, c) {
          return "<td" + (picked.indexOf(COLS[c]) >= 0 ? ' class="on"' : "") + ">" + esc(v) + "</td>";
        }).join("") + "</tr>";
      }).join("");

      const v = root.querySelector(".kf-verdict");
      const name = "{" + picked.join(", ") + "}";
      if (!picked.length) {
        v.className = "verdict kf-verdict"; v.innerHTML = "<h3>Pick at least one column</h3><p>A key is a set of one or more columns.</p>";
      } else if (!isUnique(picked)) {
        const g = dups[0];
        v.className = "verdict kf-verdict is-bad";
        v.innerHTML = "<h3>" + esc(name) + " is not a key</h3><p>Rows " + g.map(function (r) { return r + 1; }).join(" and ") +
          " have the same value" + (picked.length > 1 ? "s" : "") + " for " + esc(picked.join(" + ")) + ", so this set can't tell them apart. Those rows are highlighted.</p>";
      } else {
        const smaller = picked.filter(function (c) { return isUnique(picked.filter(function (x) { return x !== c; })); });
        const ruleSafe = picked.some(function (c) { return RULE_UNIQUE.indexOf(c) >= 0; });
        if (smaller.length) {
          v.className = "verdict kf-verdict is-warn";
          v.innerHTML = "<h3>" + esc(name) + " is a super key, but not a candidate key</h3><p>It's unique, but not minimal. Remove " + esc(smaller.join(" or ")) + " and it's still unique. A candidate key has no extra columns.</p>";
        } else if (!ruleSafe) {
          v.className = "verdict kf-verdict is-warn";
          v.innerHTML = "<h3>" + esc(name) + " is unique in these 6 rows, but it isn't a safe key</h3><p>Nothing stops two students with the same name from joining the same department next semester. Keys come from the rules of the data, not from whatever rows happen to be there today.</p>";
        } else {
          v.className = "verdict kf-verdict is-good";
          v.innerHTML = "<h3>" + esc(name) + " is a candidate key</h3><p>Every row has a different value, and no column can be removed. " +
            (picked[0] === "StudentID" ? "This is the natural choice for the primary key." : "If StudentID is the primary key, this becomes an alternate key. Give it a UNIQUE constraint.") + "</p>";
          found[picked.join(",")] = true;
        }
      }

      root.querySelector(".kf-goals ul").innerHTML = GOALS.map(function (g) {
        const ok = found[g.join(",")];
        return "<li" + (ok ? ' class="done"' : "") + ">" + (ok ? "Found: {" + g.join(", ") + "}" : "Candidate key " + (GOALS.indexOf(g) + 1) + ": not found yet") + "</li>";
      }).join("");
    }
    draw();
  }
});
