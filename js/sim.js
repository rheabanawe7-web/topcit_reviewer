/* Concurrency simulator: step through a two-transaction schedule. */
window.registerSim("2-4", {
  title: "Concurrency simulator",
  intro: "Pick a schedule, then press Next step (or your right-arrow key). Guess the value of A before each write.",
  mount: function (root) {
  const C = window.Cast;

  // Each step: who acts, what they do, and the state AFTER the step.
  // db = value of A in the database, m1/m2 = each transaction's local copy,
  // lock = who holds an exclusive lock on A, wait = who is blocked, dirty = uncommitted value showing.
  const SCENARIOS = [
    {
      id: "lost",
      name: "Lost update",
      intro: "The schedule from item 20. No locks. A starts at 100.",
      expected: 120,
      steps: [
        { who: 1, act: "READ(A)", db: 100, m1: 100, m2: null, note: "T1 copies A = 100 into its own memory." },
        { who: 2, act: "READ(A)", db: 100, m1: 100, m2: 100, note: "T2 also copies 100. Neither knows the other is working on A." },
        { who: 1, act: "A = A + 50; WRITE(A)", db: 150, m1: 150, m2: 100, note: "T1 writes 150. T2's copy still says 100, and it's now out of date." },
        { who: 2, act: "A = A − 30; WRITE(A)", db: 70, m1: 150, m2: 70, note: "T2 computes 100 − 30 from its stale copy and writes 70 over T1's 150." },
        { who: 1, act: "COMMIT", db: 70, m1: 150, m2: 70, note: "T1 commits, believing A is 150." },
        { who: 2, act: "COMMIT", db: 70, m1: null, m2: null, note: "T2 commits. A is 70, but it should be 120." }
      ],
      verdict: { bad: true, title: "Lost update", text: "T1's +50 vanished because T2 wrote a value calculated from a stale read. Try the next schedule to see how a lock fixes it." }
    },
    {
      id: "locked",
      name: "Fixed with a lock",
      intro: "Same work, but each transaction takes an exclusive lock on A before reading (two-phase locking).",
      expected: 120,
      steps: [
        { who: 1, act: "LOCK-X(A)", db: 100, m1: null, m2: null, lock: 1, note: "T1 takes an exclusive lock on A." },
        { who: 1, act: "READ(A)", db: 100, m1: 100, m2: null, lock: 1, note: "T1 reads 100." },
        { who: 2, act: "LOCK-X(A)", db: 100, m1: 100, m2: null, lock: 1, wait: 2, note: "T2 asks for the same lock. Exclusive locks aren't compatible, so T2 waits." },
        { who: 1, act: "A = A + 50; WRITE(A)", db: 150, m1: 150, m2: null, lock: 1, wait: 2, note: "T1 writes 150 while T2 is still waiting." },
        { who: 1, act: "COMMIT; UNLOCK(A)", db: 150, m1: null, m2: null, lock: null, wait: 2, note: "T1 commits and releases the lock (the shrinking phase)." },
        { who: 2, act: "LOCK-X(A) granted", db: 150, m1: null, m2: null, lock: 2, note: "Now T2 gets the lock." },
        { who: 2, act: "READ(A)", db: 150, m1: null, m2: 150, lock: 2, note: "T2 reads the fresh value, 150." },
        { who: 2, act: "A = A − 30; WRITE(A)", db: 120, m1: null, m2: 120, lock: 2, note: "T2 writes 150 − 30 = 120." },
        { who: 2, act: "COMMIT; UNLOCK(A)", db: 120, m1: null, m2: null, lock: null, note: "Both updates survived. A = 120." }
      ],
      verdict: { bad: false, title: "Correct: 120", text: "The lock forced T2 to wait for T1, so the schedule now behaves as if they ran one after the other (serializable)." }
    },
    {
      id: "dirty",
      name: "Dirty read",
      intro: "Isolation level READ UNCOMMITTED. A starts at 100.",
      expected: 100,
      steps: [
        { who: 2, act: "READ(A)", db: 100, m1: null, m2: 100, note: "T2 reads 100." },
        { who: 2, act: "A = A − 30; WRITE(A)", db: 70, m1: null, m2: 70, dirty: true, note: "T2 writes 70 but has not committed. The 70 is “dirty”." },
        { who: 1, act: "READ(A)", db: 70, m1: 70, m2: 70, dirty: true, note: "T1 reads 70. READ UNCOMMITTED allows reading data nobody has committed." },
        { who: 2, act: "ROLLBACK", db: 100, m1: 70, m2: null, note: "T2 cancels. A goes back to 100." },
        { who: 1, act: "COMMIT (decided using 70)", db: 100, m1: null, m2: null, note: "T1 finishes having acted on a value that never officially existed." }
      ],
      verdict: { bad: true, title: "Dirty read", text: "T1 trusted uncommitted data. Running at READ COMMITTED (or higher) would have made T1 see only 100." }
    }
  ];

  let sc = SCENARIOS[0], step = -1;

  root.innerHTML =
    '<div class="sim">' +
      '<div class="sim-tabs" role="tablist" aria-label="Schedules"></div>' +
      '<p class="sim-intro"></p>' +
      '<div class="sim-stage">' +
        '<div class="lane lane-t1"><div class="lane-bot"></div><p class="lane-name">T1</p><p class="lane-mem"></p><p class="lane-status"></p></div>' +
        '<div class="lane lane-db"><div class="lane-bot"></div><p class="lane-name">Database</p><p class="db-val" aria-live="polite"></p><p class="lane-status"></p></div>' +
        '<div class="lane lane-t2"><div class="lane-bot"></div><p class="lane-name">T2</p><p class="lane-mem"></p><p class="lane-status"></p></div>' +
      "</div>" +
      '<p class="sim-note" aria-live="polite"></p>' +
      '<div class="sim-controls">' +
        '<button type="button" class="btn btn-quiet" data-act="back">Back</button>' +
        '<button type="button" class="btn btn-primary" data-act="next">Next step</button>' +
        '<button type="button" class="btn btn-quiet" data-act="reset">Restart</button>' +
      "</div>" +
      '<table class="schedule"><caption>Schedule</caption><thead><tr><th scope="col">Step</th><th scope="col">T1</th><th scope="col">T2</th></tr></thead><tbody></tbody></table>' +
      '<div class="verdict" hidden></div>' +
    "</div>";

  const tabs = root.querySelector(".sim-tabs");
  SCENARIOS.forEach(function (s) {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.textContent = s.name;
    b.addEventListener("click", function () { sc = s; step = -1; draw(); });
    tabs.appendChild(b);
  });

  root.querySelector('[data-act="next"]').addEventListener("click", function () { if (step < sc.steps.length - 1) { step++; draw(); } });
  root.querySelector('[data-act="back"]').addEventListener("click", function () { if (step > -1) { step--; draw(); } });
  root.querySelector('[data-act="reset"]').addEventListener("click", function () { step = -1; draw(); });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea")) return;
    if (root.offsetParent === null) return; // simulator not on screen
    const r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === "ArrowRight") root.querySelector('[data-act="next"]').click();
    if (e.key === "ArrowLeft") root.querySelector('[data-act="back"]').click();
  });

  function draw() {
    tabs.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-selected", SCENARIOS[i] === sc ? "true" : "false"); });
    root.querySelector(".sim-intro").textContent = sc.intro;

    const s = step >= 0 ? sc.steps[step] : { db: 100, m1: null, m2: null, note: "Press Next step to begin. Predict what each transaction will see." };
    const last = step === sc.steps.length - 1;
    const bad = last && sc.verdict.bad;

    function mood(n) {
      if (s.wait === n) return "wait";
      if (bad && n === 1 && sc.id === "lost") return "shock";
      if (bad && n === 1 && sc.id === "dirty") return "shock";
      if (last && !sc.verdict.bad) return "happy";
      return step >= 0 && s.who === n ? "happy" : "calm";
    }
    root.querySelector(".lane-t1 .lane-bot").innerHTML = C.t1(mood(1));
    root.querySelector(".lane-t2 .lane-bot").innerHTML = C.t2(mood(2));
    root.querySelector(".lane-db .lane-bot").innerHTML = C.cabinet(!!s.lock);

    root.querySelector(".lane-t1 .lane-mem").textContent = s.m1 == null ? "No copy of A" : "My copy of A: " + s.m1;
    root.querySelector(".lane-t2 .lane-mem").textContent = s.m2 == null ? "No copy of A" : "My copy of A: " + s.m2;
    root.querySelector(".lane-t1 .lane-status").textContent = s.wait === 1 ? "Waiting for the lock" : (s.lock === 1 ? "Holds the lock" : "");
    root.querySelector(".lane-t2 .lane-status").textContent = s.wait === 2 ? "Waiting for the lock" : (s.lock === 2 ? "Holds the lock" : "");
    root.querySelector(".lane-db .lane-status").textContent = s.dirty ? "Uncommitted value" : (s.lock ? "A is locked by T" + s.lock : "");

    const dv = root.querySelector(".db-val");
    dv.textContent = "A = " + s.db;
    dv.className = "db-val" + (s.dirty ? " is-dirty" : "") + (bad ? " is-bad" : "") + (last && !sc.verdict.bad ? " is-good" : "");
    root.querySelector(".lane-t1").classList.toggle("acting", step >= 0 && s.who === 1);
    root.querySelector(".lane-t2").classList.toggle("acting", step >= 0 && s.who === 2);

    root.querySelector(".sim-note").textContent = s.note;

    const tb = root.querySelector("tbody");
    tb.innerHTML = sc.steps.map(function (st, i) {
      const cls = i === step ? ' class="now"' : (i > step ? ' class="later"' : "");
      return "<tr" + cls + "><td>" + (i + 1) + "</td><td>" + (st.who === 1 ? st.act : "") + "</td><td>" + (st.who === 2 ? st.act : "") + "</td></tr>";
    }).join("");

    root.querySelector('[data-act="next"]').disabled = last;
    root.querySelector('[data-act="back"]').disabled = step < 0;

    const v = root.querySelector(".verdict");
    v.hidden = !last;
    v.className = "verdict " + (sc.verdict.bad ? "is-bad" : "is-good");
    v.innerHTML = "<h3>" + sc.verdict.title + "</h3><p>Final A = " + s.db + ". Expected " + sc.expected + ". " + sc.verdict.text + '</p><p class="verdict-next"><a href="#practice">Go to the practice questions</a></p>';
  }

  draw();
  }
});
