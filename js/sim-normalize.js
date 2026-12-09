/* 2.2 Normalization builder: split Registration into 3NF tables (reviewer 2.2 #20). */
window.registerSim("2-2", {
  title: "Normalization builder",
  intro: "Split the Registration table into 3NF. For each new table, click the columns that belong in it, then check your design. Key columns can appear in more than one table, because that's how tables link.",
  mount: function (root) {
    const esc = window.simEsc;
    const ATTRS = ["StudentID", "StudentName", "CourseID", "CourseTitle", "InstructorID", "InstructorName", "Grade"];
    const FDS = [
      ["StudentID", "StudentName"],
      ["CourseID", "CourseTitle, InstructorID"],
      ["InstructorID", "InstructorName"],
      ["StudentID, CourseID", "Grade"]
    ];
    const SOLUTION = [
      { name: "Student", cols: ["StudentID", "StudentName"], pk: "StudentID", fk: "" },
      { name: "Course", cols: ["CourseID", "CourseTitle", "InstructorID"], pk: "CourseID", fk: "InstructorID → Instructor" },
      { name: "Instructor", cols: ["InstructorID", "InstructorName"], pk: "InstructorID", fk: "" },
      { name: "Registration", cols: ["StudentID", "CourseID", "Grade"], pk: "(StudentID, CourseID)", fk: "StudentID → Student, CourseID → Course" }
    ];
    let tables = [[], [], [], []];

    root.innerHTML =
      '<div class="sim">' +
        '<div class="nb-start">' +
          '<h4>Start: one big table</h4>' +
          '<p class="nb-rel">Registration(<u>StudentID</u>, StudentName, <u>CourseID</u>, CourseTitle, InstructorID, InstructorName, Grade)</p>' +
          '<h4>Functional dependencies</h4><ul class="nb-fds">' +
            FDS.map(function (f) { return "<li><code>" + esc(f[0]) + "</code> → <code>" + esc(f[1]) + "</code></li>"; }).join("") +
          "</ul>" +
        "</div>" +
        '<div class="nb-tables"></div>' +
        '<div class="sim-controls">' +
          '<button type="button" class="btn btn-primary" data-act="check">Check my design</button>' +
          '<button type="button" class="btn btn-quiet" data-act="reset">Clear tables</button>' +
          '<button type="button" class="btn btn-quiet" data-act="solve">Show the answer</button>' +
        "</div>" +
        '<div class="verdict" hidden aria-live="polite"></div>' +
      "</div>";

    const wrap = root.querySelector(".nb-tables");
    const verdict = root.querySelector(".verdict");

    function drawTables(marks) {
      wrap.innerHTML = tables.map(function (cols, t) {
        const m = marks ? marks[t] : null;
        return '<fieldset class="nb-table' + (m ? (m.ok ? " is-good" : " is-bad") : "") + '">' +
          "<legend>Table " + (t + 1) + (m && m.ok ? ": " + m.name : "") + "</legend>" +
          '<div class="nb-chips">' + ATTRS.map(function (a) {
            return '<button type="button" class="chip" data-t="' + t + '" data-a="' + a + '" aria-pressed="' + (cols.indexOf(a) >= 0) + '">' + a + "</button>";
          }).join("") + "</div>" +
          (m ? '<p class="nb-note">' + m.note + "</p>" : "") +
        "</fieldset>";
      }).join("");
      wrap.querySelectorAll(".chip").forEach(function (b) {
        b.addEventListener("click", function () {
          const t = +b.dataset.t, a = b.dataset.a;
          tables[t] = tables[t].indexOf(a) >= 0 ? tables[t].filter(function (x) { return x !== a; }) : tables[t].concat(a);
          verdict.hidden = true;
          drawTables(null);
          wrap.querySelector('[data-t="' + t + '"][data-a="' + a + '"]').focus();
        });
      });
    }

    function same(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }
    function has(t, a) { return t.indexOf(a) >= 0; }

    function diagnose(t) {
      if (!t.length) return { ok: false, note: "Empty. Every table needs columns." };
      const match = SOLUTION.filter(function (s) { return same(s.cols, t); })[0];
      if (match) return { ok: true, name: match.name, note: "PK: " + match.pk + (match.fk ? ". FK: " + match.fk : "") + "." };
      if (has(t, "StudentName") && (has(t, "CourseID") || has(t, "Grade"))) return { ok: false, note: "StudentName depends only on StudentID. Keeping it with CourseID is a partial dependency (breaks 2NF)." };
      if ((has(t, "CourseTitle") || has(t, "InstructorID")) && has(t, "StudentID")) return { ok: false, note: "CourseTitle and InstructorID depend only on CourseID. Keeping them with StudentID is a partial dependency (breaks 2NF)." };
      if (has(t, "InstructorName") && !same(t, ["InstructorID", "InstructorName"])) return { ok: false, note: "InstructorName depends on InstructorID, not on CourseID. CourseID → InstructorID → InstructorName is a transitive dependency (breaks 3NF)." };
      if (has(t, "Grade") && !(has(t, "StudentID") && has(t, "CourseID"))) return { ok: false, note: "Grade depends on the whole key (StudentID, CourseID). It needs both columns next to it." };
      if (has(t, "CourseTitle") && !has(t, "InstructorID") && has(t, "CourseID")) return { ok: false, note: "Close. Course still needs InstructorID as a foreign key, or you lose which instructor teaches the course." };
      if (has(t, "StudentName") && !has(t, "StudentID")) return { ok: false, note: "StudentName needs StudentID, its determinant, in the same table." };
      if (has(t, "CourseTitle") && !has(t, "CourseID")) return { ok: false, note: "CourseTitle needs CourseID, its determinant, in the same table." };
      return { ok: false, note: "This combination doesn't match one dependency. Each table should hold one determinant plus exactly what it determines." };
    }

    root.querySelector('[data-act="check"]').addEventListener("click", function () {
      const marks = tables.map(diagnose);
      const used = {}; tables.forEach(function (t) { t.forEach(function (a) { used[a] = true; }); });
      const missing = ATTRS.filter(function (a) { return !used[a]; });
      const allOk = marks.every(function (m) { return m.ok; }) && !missing.length &&
        SOLUTION.every(function (s) { return tables.some(function (t) { return same(t, s.cols); }); });
      drawTables(marks);
      verdict.hidden = false;
      if (allOk) {
        verdict.className = "verdict is-good";
        verdict.innerHTML = "<h3>Correct: four tables in 3NF</h3><p>No partial dependencies and no transitive dependencies. Each fact (a student's name, a course's title, an instructor's name, a grade) is now stored exactly once.</p>";
      } else {
        verdict.className = "verdict is-bad";
        verdict.innerHTML = "<h3>Not there yet</h3><p>" + (missing.length ? "Not in any table yet: " + esc(missing.join(", ")) + ". " : "") +
          marks.filter(function (m) { return m.ok; }).length + " of 4 tables are right. Read the note under each red table.</p>";
      }
    });
    root.querySelector('[data-act="reset"]').addEventListener("click", function () { tables = [[], [], [], []]; verdict.hidden = true; drawTables(null); });
    root.querySelector('[data-act="solve"]').addEventListener("click", function () {
      tables = SOLUTION.map(function (s) { return s.cols.slice(); });
      root.querySelector('[data-act="check"]').click();
    });

    drawTables(null);
  }
});
