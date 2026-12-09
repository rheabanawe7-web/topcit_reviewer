/* 2.3 SQL sandbox: a real SQLite database running in the browser (sql.js). */
window.registerSim("2-3", {
  title: "SQL sandbox",
  intro: "A real database runs in your browser. Pick a task, write the SQL, and press Run (or Ctrl+Enter). The sandbox checks your result automatically. You can't break anything: Reset data starts over.",
  mount: function (root) {
    const esc = window.simEsc;
    const SEED =
      "CREATE TABLE Students (StudentID INTEGER PRIMARY KEY, Name TEXT NOT NULL, Course TEXT);" +
      "INSERT INTO Students VALUES (1001,'Ana Cruz','BSIT'),(1002,'Ben Reyes','BSCS'),(1003,'Carl Dizon','BSIT'),(1004,'Dina Lim','BSIS'),(1005,'Eli Santos','BSIT'),(1006,'Fe Ramos','BSCS'),(1007,'Gio Tan','BSIT');" +
      "CREATE TABLE Products (ProductID INTEGER PRIMARY KEY, ProductName TEXT, Price INTEGER);" +
      "INSERT INTO Products VALUES (1,'Mouse',350),(2,'Keyboard',750),(3,'Monitor',4500),(4,'USB Cable',150);" +
      "CREATE TABLE LibraryBooks (BookID INTEGER PRIMARY KEY, Title TEXT, AvailableCopies INTEGER);" +
      "INSERT INTO LibraryBooks VALUES (24,'Database System Concepts',2),(25,'Fundamentals of Database Systems',1),(26,'SQL in 10 Minutes',0);";
    const SCHEMA = [
      ["Students", "StudentID, Name, Course"],
      ["Products", "ProductID, ProductName, Price"],
      ["LibraryBooks", "BookID, Title, AvailableCopies"]
    ];
    const TASKS = [
      { title: "List the names of all BSIT students.", kind: "select", ordered: false,
        ref: "SELECT Name FROM Students WHERE Course = 'BSIT';",
        hint: "SELECT the Name column FROM Students, and filter with WHERE. Text goes in single quotes." },
      { title: "Fix the broken query so it lists BSIT students' names.", kind: "select", ordered: false,
        start: "SELECT Name Students\nWHERE Course = 'BSIT';",
        ref: "SELECT Name FROM Students WHERE Course = 'BSIT';",
        hint: "Something is missing between the column and the table name." },
      { title: "Show products that cost more than 500, cheapest first, with their prices.", kind: "select", ordered: true,
        ref: "SELECT ProductName, Price FROM Products WHERE Price > 500 ORDER BY Price ASC;",
        hint: "Use WHERE Price > 500, then ORDER BY Price. Ascending is the default." },
      { title: "Count how many students are in each course.", kind: "select", ordered: false,
        ref: "SELECT Course, COUNT(*) FROM Students GROUP BY Course;",
        hint: "GROUP BY Course, and SELECT Course with COUNT(*)." },
      { title: "Change student 1005's course to BSCS, without changing anyone else.", kind: "state", table: "Students",
        ref: "UPDATE Students SET Course = 'BSCS' WHERE StudentID = 1005;",
        hint: "UPDATE … SET … WHERE. Forget the WHERE and every student becomes BSCS." },
      { title: "Lend one copy of book 25, but only if a copy is available.", kind: "state", table: "LibraryBooks",
        ref: "UPDATE LibraryBooks SET AvailableCopies = AvailableCopies - 1 WHERE BookID = 25 AND AvailableCopies >= 1;",
        hint: "Subtract 1 from AvailableCopies. The WHERE needs two conditions joined with AND." }
    ];

    let SQL = null, db = null, task = 0;
    const solved = {};

    root.innerHTML =
      '<div class="sim">' +
        '<div class="sql-layout">' +
          '<div class="sql-main">' +
            '<div class="sql-task"></div>' +
            '<label class="sr" for="sql-ed">SQL editor</label>' +
            '<textarea id="sql-ed" class="sql-ed" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>' +
            '<div class="sim-controls">' +
              '<button type="button" class="btn btn-primary" data-act="run" disabled>Loading database…</button>' +
              '<button type="button" class="btn btn-quiet" data-act="hint">Hint</button>' +
              '<button type="button" class="btn btn-quiet" data-act="answer">Show answer</button>' +
              '<button type="button" class="btn btn-quiet" data-act="reset">Reset data</button>' +
            "</div>" +
            '<div class="sql-out" aria-live="polite"></div>' +
          "</div>" +
          '<aside class="sql-side">' +
            '<h4>Tasks</h4><ol class="sql-tasks"></ol>' +
            '<h4>Tables</h4><ul class="sql-schema">' + SCHEMA.map(function (t) {
              return '<li><button type="button" class="linkish" data-peek="' + t[0] + '">' + t[0] + "</button><span>" + t[1] + "</span></li>";
            }).join("") + "</ul>" +
          "</aside>" +
        "</div>" +
      "</div>";

    const ed = root.querySelector(".sql-ed");
    const out = root.querySelector(".sql-out");
    const runBtn = root.querySelector('[data-act="run"]');

    function fresh() { const d = new SQL.Database(); d.run(SEED); return d; }
    function query(d, sql) {
      const res = d.exec(sql);
      return res.length ? res[res.length - 1] : null;
    }
    function tableDump(d, t) { const r = query(d, "SELECT * FROM " + t + " ORDER BY 1;"); return JSON.stringify(r ? r.values : []); }
    function sameRows(a, b, ordered) {
      if (!a || !b) return false;
      if (a.columns.length !== b.columns.length) return false;
      const x = a.values.map(function (r) { return JSON.stringify(r); });
      const y = b.values.map(function (r) { return JSON.stringify(r); });
      if (!ordered) { x.sort(); y.sort(); }
      return JSON.stringify(x) === JSON.stringify(y);
    }

    function drawTasks() {
      root.querySelector(".sql-tasks").innerHTML = TASKS.map(function (t, i) {
        return '<li><button type="button" class="sql-tbtn' + (solved[i] ? " done" : "") + '" aria-current="' + (i === task) + '" data-task="' + i + '">' +
          (solved[i] ? '<span class="tick" aria-label="solved">✓</span>' : "") + esc(t.title) + "</button></li>";
      }).join("");
      root.querySelectorAll("[data-task]").forEach(function (b) {
        b.addEventListener("click", function () { pick(+b.dataset.task); ed.focus(); });
      });
    }
    function pick(i) {
      task = i;
      const t = TASKS[i];
      root.querySelector(".sql-task").innerHTML = "<p class=\"sql-tnum\">Task " + (i + 1) + " of " + TASKS.length + '</p><p class="sql-ttitle">' + esc(t.title) + "</p>";
      ed.value = t.start || "";
      out.innerHTML = "";
      drawTasks();
    }

    function table(res) {
      if (!res) return "";
      return '<div class="sql-res"><table><thead><tr>' + res.columns.map(function (c) { return '<th scope="col">' + esc(c) + "</th>"; }).join("") +
        "</tr></thead><tbody>" + res.values.map(function (r) {
          return "<tr>" + r.map(function (v) { return "<td>" + (v === null ? '<em>NULL</em>' : esc(v)) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
    }

    function run() {
      if (!db) return;
      const sql = ed.value.trim();
      if (!sql) { out.innerHTML = '<p class="sql-msg">Type a SQL statement first.</p>'; return; }
      let res, err = null;
      try { res = query(db, sql); } catch (e) { err = e.message; }
      if (err) {
        const noFrom = /^\s*select/i.test(sql) && !/\bfrom\b/i.test(sql);
        out.innerHTML = '<div class="verdict is-bad"><h3>SQL error</h3><p><code>' + esc(err) + "</code></p>" +
          (noFrom ? "<p>Your SELECT has no FROM, so SQL doesn't know which table to read. Without FROM, “Students” is read as a new name for the Name column.</p>" : friendly(err)) + "</div>";
        return;
      }
      const changed = db.getRowsModified();
      let html = res ? '<p class="sql-msg">' + res.values.length + " row" + (res.values.length === 1 ? "" : "s") + "</p>" + table(res)
                     : '<p class="sql-msg">Done. ' + changed + " row" + (changed === 1 ? "" : "s") + " changed.</p>";
      html += check(res);
      out.innerHTML = html;
    }

    function friendly(err) {
      if (/no such column: (\w+)/i.test(err)) return "<p>Check the spelling of the column. The Tables list on the right shows every column name.</p>";
      if (/no such table/i.test(err)) return "<p>Check the table name: Students, Products or LibraryBooks.</p>";
      if (/syntax error/i.test(err)) return "<p>Look for a missing keyword (FROM, WHERE), a missing comma, or an unclosed quote.</p>";
      return "";
    }

    function check(res) {
      const t = TASKS[task];
      let ok = false, msg = "";
      if (t.kind === "select") {
        const exp = query(fresh(), t.ref);
        ok = sameRows(res, exp, t.ordered);
        if (!ok && res && exp && res.columns.length === exp.columns.length && t.ordered) {
          const x = res.values.map(JSON.stringify).sort().join(), y = exp.values.map(JSON.stringify).sort().join();
          if (x === y) msg = "Right rows, wrong order. Check your ORDER BY.";
        }
        if (!ok && !msg && res && exp && res.columns.length !== exp.columns.length) msg = "You returned " + res.columns.length + " column" + (res.columns.length === 1 ? "" : "s") + ", but the task needs " + exp.columns.length + ".";
        if (!ok && !msg && res) msg = "The rows don't match what the task asks for yet.";
        if (!res) return "";
      } else {
        const d = fresh(); d.run(t.ref);
        ok = tableDump(db, t.table) === tableDump(d, t.table);
        if (!ok) msg = "The " + t.table + " table isn't in the expected state. If you changed the wrong rows, press Reset data and try again.";
      }
      if (ok) {
        solved[task] = true; drawTasks();
        const next = TASKS.findIndex(function (_, i) { return !solved[i]; });
        return '<div class="verdict is-good"><h3>Task ' + (task + 1) + " solved</h3><p>" +
          (task === 5 ? "Now try the same statement for book 26, which has 0 copies. It should change 0 rows. " : "") +
          (next >= 0 ? '<button type="button" class="linkish" data-next="' + next + '">Go to task ' + (next + 1) + "</button>" : "All six tasks done.") + "</p></div>";
      }
      return msg ? '<div class="verdict is-warn"><h3>Not yet</h3><p>' + esc(msg) + "</p></div>" : "";
    }

    out.addEventListener("click", function (e) {
      const b = e.target.closest("[data-next]");
      if (b) { pick(+b.dataset.next); ed.focus(); }
    });
    runBtn.addEventListener("click", run);
    ed.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    root.querySelector('[data-act="hint"]').addEventListener("click", function () {
      out.innerHTML = '<div class="verdict"><h3>Hint</h3><p>' + esc(TASKS[task].hint) + "</p></div>";
    });
    root.querySelector('[data-act="answer"]').addEventListener("click", function () {
      ed.value = TASKS[task].ref.replace(/ (FROM|WHERE|GROUP BY|ORDER BY|SET) /g, "\n$1 ");
      out.innerHTML = '<p class="sql-msg">Answer filled in. Press Run to see it work.</p>';
    });
    root.querySelector('[data-act="reset"]').addEventListener("click", function () {
      if (!SQL) return; db = fresh(); out.innerHTML = '<p class="sql-msg">Data reset to the original rows.</p>';
    });
    root.querySelectorAll("[data-peek]").forEach(function (b) {
      b.addEventListener("click", function () { ed.value = "SELECT * FROM " + b.dataset.peek + ";"; run(); });
    });

    pick(0);
    // Load sql.js only when the sandbox is opened.
    const s = document.createElement("script");
    s.src = "vendor/sqljs/sql-wasm.js";
    s.onload = function () {
      window.initSqlJs({ locateFile: function (f) { return "vendor/sqljs/" + f; } }).then(function (lib) {
        SQL = lib; db = fresh();
        runBtn.disabled = false; runBtn.textContent = "Run";
      }, function () { runBtn.textContent = "Couldn't load the database"; });
    };
    s.onerror = function () { runBtn.textContent = "Couldn't load the database"; };
    document.head.appendChild(s);
  }
});
