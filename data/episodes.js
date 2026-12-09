/* ------------------------------------------------------------------
   Episode data for the CERTi3.14 Data Management reviewer.

   Each team member owns one episode (same split as the written reviewer).
   To add your section, copy the shape of episode "2-4" below:
     - scenes:    the animated explainers (one Gemini clip each)
     - questions: the 20 reviewer items with answers and explanations

   Question types
     MC  = multiple choice      -> give "choices" and "answer" (index, 0 = a)
     ID  = identification       -> give "accept" (list of accepted answers)
     SIT = situational          -> give "model" (model answer, shown on reveal)
     IBT = simulation task      -> give "model" (model answer, shown on reveal)
------------------------------------------------------------------- */

/* The style sheet pasted at the top of every Gemini prompt.
   Keep it identical for every clip so all episodes look like one series. */
window.STYLE_BIBLE =
  "Style: 2D flat vector animation for an educational explainer. Clean, thick dark-navy outlines, flat colors, " +
  "pale blue-grey background, uncluttered composition. Recurring characters: T1 is a small boxy robot painted teal " +
  "with round white eyes and a single antenna. T2 is the same robot painted orange. The database is a large, friendly " +
  "navy filing cabinet with one glowing drawer marked by a red circle. Absolutely no written words, letters or numbers " +
  "anywhere in the frame. Static camera, one continuous shot. Light, playful music, no voiceover.";

window.EPISODES = [
  {
    id: "2-1",
    number: "2.1",
    title: "Understanding data and databases",
    owner: "Rhea Banawe",
    status: "production",
    summary: "What a database is, the three-level architecture, keys, integrity rules, and when NoSQL wins.",
    scenes: [
      { title: "Spreadsheet chaos", takeaway: "Separate files per branch let the same customer drift into three different addresses. A DBMS keeps one integrated, shared copy.",
        action: "Three small paper folders each hold a picture of the same customer with a different house drawn next to her. The folders argue. The navy filing cabinet arrives, gathers all three into one drawer, and a single house remains.",
        labels: [[0, "Separate files: same customer, three addresses"], [3.5, "The DBMS gathers them into one place"], [7, "One shared, consistent copy"]] },
      { title: "The three levels", takeaway: "External = each user's view. Conceptual = the whole database for everyone. Internal = how it sits on disk.",
        action: "A three-storey glass building. On the top floor, several robots look through differently shaped windows. The middle floor shows one complete blueprint. The basement shows stacked storage boxes. The camera stays still while lights turn on floor by floor, top to bottom.",
        labels: [[0, "External level: each user's own view"], [3.5, "Conceptual level: the whole database"], [7, "Internal level: how it's stored on disk"]] },
      { title: "Keys and integrity", takeaway: "A primary key can never be empty (entity integrity). A foreign key must point to a real row or be NULL (referential integrity).",
        action: "Rows are drawn as train carriages. Each carriage has a unique badge on its door. One carriage arrives with no badge and is stopped by a gate. Another carriage holds a rope tied to a carriage that does not exist; the rope falls slack and a red light blinks." }
    ],
    questions: []
  },
  {
    id: "2-2",
    number: "2.2",
    title: "Database design",
    owner: "Anica Reign Gutierrez",
    status: "production",
    summary: "Conceptual, logical and physical design, ERDs, relationship types, and normalization up to 3NF.",
    scenes: [
      { title: "1NF: one item per drawer", takeaway: "Every cell holds one value. A list like “P01, P02” in a single field breaks first normal form.",
        action: "A drawer is crammed with several items tangled together. A teal robot untangles them and places each item into its own small drawer, one per drawer, in a neat row." },
      { title: "2NF: belong to the whole key", takeaway: "If a column depends on only part of a composite key (StudentName on StudentID), split it into its own table.",
        action: "A key made of two halves glued together, one teal and one orange. Some boxes are tied to both halves; one box is tied only to the teal half. The teal robot unties that box and carries it to a new, separate shelf." },
      { title: "3NF: no gossip through a middleman", takeaway: "EmployeeID → DepartmentID → DepartmentName is transitive. Move DepartmentName into a Department table.",
        action: "Three robots stand in a line passing a small envelope from the first to the second to the third. A new shelf appears and the third robot steps out of the line to stand beside it, so the envelope only travels one step." }
    ],
    questions: []
  },
  {
    id: "2-3",
    number: "2.3",
    title: "Database programming",
    owner: "Carl Anslly Dampil",
    status: "production",
    summary: "SELECT, INSERT, UPDATE, WHERE and ORDER BY, plus views, stored procedures, triggers and transactions.",
    scenes: [
      { title: "WHERE is a sieve", takeaway: "WHERE keeps only the rows that match the condition. ORDER BY then lines up what survived.",
        action: "Colored balls pour into a kitchen sieve held by the teal robot. Only the orange balls fall through into a bowl below, then they roll into a neat line from smallest to largest." },
      { title: "The trigger is a motion sensor", takeaway: "A trigger runs by itself when INSERT, UPDATE or DELETE happens on its table, perfect for audit logs.",
        action: "A hallway with a motion-sensor lamp. Whenever the orange robot walks past a drawer and changes something inside, the lamp flashes and a small camera beside it takes a photo automatically." },
      { title: "COMMIT or ROLLBACK", takeaway: "COMMIT makes changes permanent. ROLLBACK undoes everything since the transaction started.",
        action: "The teal robot carries a stack of blocks across a bridge. Halfway, the bridge cracks. Time rewinds smoothly and every block flies back to where it started, untouched." }
    ],
    questions: []
  },
  {
    id: "2-4",
    number: "2.4",
    title: "Database operations",
    owner: "Shaniel Gail Gonzales",
    status: "ready",
    summary: "Transactions, concurrency problems, locking, recovery, backups, indexes and disaster metrics.",
    scenes: [
      {
        title: "ACID, the vault crew",
        takeaway: "Atomicity: all or nothing. Consistency: rules always hold. Isolation: transactions don't see each other's half-done work. Durability: committed data survives a crash.",
        action: "Four robots guard a bank vault. The first robot carries a whole crate across in one go, refusing to leave half of it behind. The second checks a scale stays balanced. The third wears big noise-cancelling headphones. The fourth stands calmly as the lights flicker off and on, and the vault is still full.",
        labels: [[0, "Atomicity: the whole crate or nothing"], [2.5, "Consistency: the scale stays balanced"], [4.5, "Isolation: no peeking at others' work"], [6.5, "Durability: survives the blackout"]]
      },
      {
        title: "Dirty read, the rumor",
        takeaway: "T1 reads a value T2 hasn't committed. T2 rolls back, so T1 acted on something that never officially existed. READ COMMITTED prevents it.",
        action: "The orange robot scribbles a change on a note and pins it to the glowing drawer, but keeps one hand on it. The teal robot reads the note and walks away excited. The orange robot pulls the note back off and crumples it. The teal robot freezes, confused.",
        labels: [[0, "T2 writes but has not committed"], [3, "T1 reads the uncommitted value"], [5.5, "T2 rolls back"], [7, "T1 believed a value that never existed"]]
      },
      {
        title: "Phantom read, the ghost row",
        takeaway: "Run the same range query twice and new rows appear, because someone inserted them in between. Only SERIALIZABLE stops phantoms.",
        action: "The teal robot counts a row of identical cards on a table, pointing at each one. It looks away for a moment. A translucent ghost-like card slides into the row. The teal robot counts again and jumps back, startled.",
        labels: [[0, "T1 counts the rows"], [3, "T2 inserts a new row"], [5.5, "Same query, extra row: a phantom"]]
      },
      {
        title: "Lost update, two editors",
        takeaway: "Both read 100. T1 writes 150, then T2 writes 70 from its stale copy. T1's work vanishes. Fix it with an exclusive lock.",
        action: "Teal and orange robots each copy the drawing on a whiteboard onto their own small notepad. The teal robot adds a star to the whiteboard. Then the orange robot wipes the whiteboard and redraws it from its own notepad, and the star disappears. The teal robot looks at the board in disbelief.",
        labels: [[0, "Both read A = 100"], [3, "T1 writes 150"], [5, "T2 writes 70 from its old copy"], [7, "T1's +50 is lost"]]
      },
      {
        title: "Deadlock in the hallway",
        takeaway: "T1 holds A and waits for B; T2 holds B and waits for A. Neither moves. The DBMS detects the cycle and aborts one victim, or you avoid it with a fixed lock order or timeouts.",
        action: "A narrow hallway. The teal robot holds a red box and reaches for a blue box behind the orange robot. The orange robot holds the blue box and reaches for the red one. Both stop and tap their feet. A referee robot walks in, gently takes the orange robot's box and sends it back to the start.",
        labels: [[0, "T1 holds A, wants B"], [2, "T2 holds B, wants A"], [4, "Nobody can move: deadlock"], [6, "The DBMS aborts a victim"]]
      },
      {
        title: "Backups, the photo albums",
        takeaway: "Full: everything. Differential: everything since the last full. Incremental: everything since the last backup of any kind. Restore = latest full, then latest differential, then the logs.",
        action: "A shelf of photo albums. A thick album is placed first. Next to it, a medium album that grows a little thicker each day. Separately, a row of thin booklets is added one per day. A robot rebuilds a scrapbook using the thick album, then only the newest medium album.",
        labels: [[0, "Full backup (Sunday)"], [2.5, "Differential: changes since the full"], [5, "Incremental: changes since any backup"], [7, "Restore: full, then latest differential"]]
      },
      {
        title: "Write the diary first (WAL)",
        takeaway: "Write-ahead logging: the log record reaches stable storage before the data page does. After a crash, REDO committed work and UNDO uncommitted work.",
        action: "The teal robot writes a line in a small diary, locks the diary in a safe, and only then moves a block onto a shelf. The lights go out. When they come back, the robot reads the diary and puts back the blocks that were finished, while removing a half-placed block.",
        labels: [[0, "Log first, data second"], [3.5, "Crash"], [5, "REDO committed, UNDO uncommitted"]]
      },
      {
        title: "RPO and RTO",
        takeaway: "RPO: how much data (measured in time) you can afford to lose. RTO: how long you can afford to be down.",
        action: "A large clock face behind the filing cabinet. A storm cloud strikes. The clock hand swings backward a small distance, then the hand jumps forward while a robot rushes to restart the cabinet, and the drawer glows again.",
        labels: [[0, "Disaster"], [2.5, "RPO: how far back you lose data"], [5, "RTO: how long until you're back up"]]
      }
    ],
    simulator: true,
    questions: [
      { type: "MC", q: "Which ACID property guarantees that a transaction runs completely or not at all?",
        choices: ["Atomicity", "Consistency", "Isolation", "Durability"], answer: 0,
        why: "Atomicity treats the transaction as one indivisible unit. Either every statement takes effect or none does." },
      { type: "ID", q: "Which ACID property guarantees that committed changes survive system failures?",
        accept: ["durability"], model: "Durability",
        why: "Once COMMIT returns, the change is recorded in the log on stable storage and survives crashes." },
      { type: "MC", q: "T1 reads data that T2 has updated but not yet committed, and T2 later rolls back. What is this problem called?",
        choices: ["Lost update", "Dirty read", "Phantom read", "Non-repeatable read"], answer: 1,
        why: "Reading uncommitted (“dirty”) data is a dirty read. T1 used a value that was never committed." },
      { type: "MC", q: "A transaction runs the same range query twice and gets new rows the second time because another transaction inserted them. What is this called?",
        choices: ["Dirty read", "Lost update", "Phantom read", "Deadlock"], answer: 2,
        why: "New rows appearing in a repeated range query are phantoms. Existing rows changing would be a non-repeatable read." },
      { type: "MC", q: "What is the lowest isolation level that prevents dirty reads?",
        choices: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"], answer: 1,
        why: "READ COMMITTED only lets you see committed data. It still allows non-repeatable reads and phantoms." },
      { type: "MC", q: "Under the SQL standard, which isolation level prevents dirty reads, non-repeatable reads, and phantoms?",
        choices: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"], answer: 3,
        why: "SERIALIZABLE is the only standard level that blocks all three. Its results match some serial order of the transactions." },
      { type: "ID", q: "Which locking protocol has a growing phase, where locks are acquired, followed by a shrinking phase, where locks are released?",
        accept: ["two-phase locking", "two phase locking", "2pl", "2-phase locking", "two-phase locking (2pl)"], model: "Two-phase locking (2PL)",
        why: "Once a transaction releases any lock it may not acquire new ones. This guarantees conflict-serializable schedules." },
      { type: "SIT", q: "T1 holds a lock on row A and waits for row B. T2 holds a lock on row B and waits for row A. Name this situation and give two ways to handle it.",
        model: "Deadlock. (1) Detection: the DBMS builds a wait-for graph, finds the cycle, and aborts one transaction (the victim) so the other can continue. (2) Prevention: make every transaction lock rows in the same fixed order, or use lock timeouts or schemes like wait-die / wound-wait.",
        why: "A cycle in the wait-for graph means nobody can proceed until someone is rolled back." },
      { type: "MC", q: "Which lock combination is compatible?",
        choices: ["Shared + Shared", "Shared + Exclusive", "Exclusive + Exclusive", "Exclusive + Shared"], answer: 0,
        why: "Many readers can share a row. Any combination involving an exclusive (write) lock conflicts." },
      { type: "ID", q: "What is the recovery rule called that requires log records to be written to stable storage before the corresponding data pages?",
        accept: ["write-ahead logging", "write ahead logging", "wal", "write-ahead log", "write-ahead logging (wal)"], model: "Write-ahead logging (WAL)",
        why: "Writing the log first means the DBMS can always redo or undo a change after a crash." },
      { type: "MC", q: "After a crash, how should the DBMS handle transactions that were committed after the last checkpoint, and transactions that were never committed?",
        choices: ["Undo / Redo", "Redo / Undo", "Ignore / Redo", "Redo / Ignore"], answer: 1,
        why: "Committed work after the checkpoint might not be on disk yet, so REDO it. Uncommitted work must not survive, so UNDO it." },
      { type: "ID", q: "What type of backup copies only the data that changed since the last backup of any type?",
        accept: ["incremental", "incremental backup"], model: "Incremental backup",
        why: "Differential = since the last full backup. Incremental = since the last backup of any type." },
      { type: "SIT", q: "A company takes a full backup every Sunday and a differential backup every night. The server crashes on Thursday morning. Which backups do you restore, and in what order?",
        model: "Restore Sunday's full backup first, then only the most recent differential (Wednesday night's). Each differential already contains every change since Sunday, so Monday's and Tuesday's are not needed. If transaction logs exist, apply them afterwards to recover up to the crash.",
        why: "Differentials are cumulative from the last full backup, so you only need the newest one." },
      { type: "MC", q: "Which index structure do most RDBMSs use by default because it supports both equality and range searches?",
        choices: ["Hash index", "B+ tree", "Bitmap index", "Linked list"], answer: 1,
        why: "B+ tree leaves are sorted and linked, so they handle = as well as <, > and BETWEEN. Hash indexes only do equality." },
      { type: "SIT", q: "SELECT * FROM EMPLOYEE WHERE YEAR(hire_date) = 2024; runs slowly even though hire_date has an index. Why, and how would you rewrite it?",
        model: "Wrapping the indexed column in a function (YEAR) stops the optimizer from using the index, so it scans every row. Rewrite it as a range on the bare column:\nSELECT * FROM EMPLOYEE\nWHERE hire_date >= '2024-01-01' AND hire_date < '2025-01-01';",
        why: "Conditions on the raw column are “sargable”: the index can seek straight to the range." },
      { type: "ID", q: "What is the plan the optimizer generates to show how it will run a query, viewed with commands like EXPLAIN, called?",
        accept: ["execution plan", "query plan", "query execution plan", "explain plan"], model: "Execution plan (query plan)",
        why: "EXPLAIN shows the chosen access paths, join order and estimated costs." },
      { type: "MC", q: "What is a disadvantage of adding many indexes to a table?",
        choices: ["Slower SELECT queries", "Slower INSERT/UPDATE/DELETE and more storage", "Loss of data integrity", "More deadlocks on reads"], answer: 1,
        why: "Every index must be updated on each write and takes up disk space. Reads usually get faster, not slower." },
      { type: "ID", q: "What is the technique called where the rows of a table are split across several database servers based on a key, such as customer region?",
        accept: ["sharding", "horizontal partitioning", "horizontal sharding"], model: "Sharding (horizontal partitioning)",
        why: "Each server holds a slice of the rows, chosen by the shard key." },
      { type: "MC", q: "Which metric defines the maximum acceptable amount of data loss, measured in time, after a disaster?",
        choices: ["RTO", "RPO", "MTBF", "SLA"], answer: 1,
        why: "RPO = Recovery Point Objective (how much data). RTO = Recovery Time Objective (how long you're down)." },
      { type: "IBT", q: "Analyze this schedule (A = 100 at the start). Try it in the simulator above first.",
        table: [["Step", "T1", "T2"], ["1", "READ(A) → 100", ""], ["2", "", "READ(A) → 100"], ["3", "A = A + 50; WRITE(A)", ""], ["4", "", "A = A − 30; WRITE(A)"], ["5", "COMMIT", ""], ["6", "", "COMMIT"]],
        parts: ["What is the final value of A?", "What should it be?", "Name the anomaly.", "Propose a fix."],
        model: "a. 70. T2 overwrites T1's 150 with its own result.\nb. 120 (100 + 50 − 30).\nc. Lost update.\nd. Have each transaction take an exclusive lock on A before reading it (e.g. SELECT … FOR UPDATE under two-phase locking), or run at SERIALIZABLE. T2 then waits, reads 150, and writes 120.",
        why: "Both transactions computed from the same stale read, so the second write erased the first." }
    ]
  },
  {
    id: "2-5",
    number: "2.5",
    title: "AI and data analytics",
    owner: "Rhea, Anica, Carl and Shaniel",
    status: "production",
    summary: "Supervised, unsupervised and reinforcement learning, overfitting, bias, ETL, OLAP and data mining.",
    scenes: [
      { title: "Three ways to learn", takeaway: "Supervised: labeled examples. Unsupervised: find groups with no labels. Reinforcement: rewards and penalties.",
        action: "Three small rooms side by side. In the first, a teacher robot holds up picture cards with answers on the back. In the second, a robot sorts a pile of mixed shapes into groups with no help. In the third, a robot walks a maze and gets a glowing star at the exit." },
      { title: "Overfitting", takeaway: "Memorizing the training data perfectly but failing on new data is overfitting.",
        action: "A robot memorizes the exact path through one maze, step by step. A new maze appears with a slightly different layout. The robot walks the old path and bumps into a wall." },
      { title: "OLAP on a cube", takeaway: "Roll-up: zoom out (quarters to a year). Drill-down: zoom in (quarters to months). Slice: fix one value (only Q2). Dice: pick a sub-cube.",
        action: "A big glowing cube made of smaller blocks. The cube merges into one big block, then splits back into many tiny blocks, then a single thin slice slides out of it, then a smaller cube is lifted out of a corner." }
    ],
    questions: []
  }
];
