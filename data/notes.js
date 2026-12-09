/* ------------------------------------------------------------------
   Study notes shown under each scene's takeaway.
   Keyed by episode id; the list order matches that episode's scenes.

   Each note can have:
     explain: [paragraph, paragraph]       plain-language explanation
     example: { text, code }               a worked example (code is optional)
     table:   [[header...], [row...], ...] optional comparison table
     terms:   [[term, meaning], ...]       key terms to memorize
     trap:    "..."                        the confusion exam items exploit
------------------------------------------------------------------- */
window.NOTES = {
  "2-1": [
    {
      explain: [
        "Before databases, each office kept its own files. The registrar, accounting and the library might each store a student's address separately. This file-processing approach causes data redundancy (the same fact stored many times) and data inconsistency (the copies stop agreeing).",
        "A DBMS stores each fact once, in one integrated database that every application shares. It also controls who can see what, enforces rules, lets many users work at the same time, and handles backup and recovery."
      ],
      example: {
        text: "A student moves from Baguio to La Trinidad and updates her address at the registrar. Accounting's own file still says Baguio, so her statement of account goes to the old house. With one shared STUDENT table, a single update fixes it for every office."
      },
      terms: [
        ["Data redundancy", "The same data stored in more than one place."],
        ["Data inconsistency", "Copies of the same data that no longer match."],
        ["Data independence", "Applications keep working when the way data is stored or structured changes."],
        ["DBMS", "Software that creates, controls and gives shared access to a database (MySQL, Oracle, PostgreSQL)."]
      ],
      trap: "Redundancy is the cause and inconsistency is the result. If a question describes copies that disagree, it's asking about inconsistency."
    },
    {
      explain: [
        "The ANSI/SPARC architecture splits a database into three levels, so one level can change without breaking the others. The external level is what each user or application sees (its views). The conceptual level is the complete logical design for the whole organization: every table, relationship and constraint. The internal level is physical storage: files, record layouts and indexes.",
        "The mappings between the levels give you data independence. Physical data independence means you can change storage (add an index, move to an SSD) without touching the conceptual schema. Logical data independence means you can change the conceptual schema (add a column or table) without rewriting users' views."
      ],
      example: {
        text: "The cashier's view shows only StudentID and Balance. The registrar's view shows grades. Both are built on the same conceptual schema, which is stored internally as indexed files on disk."
      },
      terms: [
        ["External schema", "A user's or application's view of the data. Also called a subschema."],
        ["Conceptual schema", "The whole database's logical structure. There is only one."],
        ["Internal schema", "How the data is physically stored and indexed."],
        ["Physical data independence", "Changing storage without changing the conceptual schema."],
        ["Logical data independence", "Changing the conceptual schema without changing external views."]
      ],
      trap: "Physical independence is easier to achieve than logical independence. Adding an index is a physical change. Adding or splitting a table is a logical change."
    },
    {
      explain: [
        "A super key is any set of columns whose values are unique for every row, even if it includes extra columns. A candidate key is a minimal super key: remove any column and it stops being unique. The candidate key you choose becomes the primary key, and the remaining ones are alternate keys.",
        "Three integrity rules protect the data. Entity integrity: no part of a primary key may be NULL. Referential integrity: a foreign key must match an existing primary key in the referenced table, or be NULL. Domain integrity: every value must fit the column's type and allowed range."
      ],
      example: {
        text: "Inserting an ENROLLMENT row for StudentID 2299999 when no such student exists violates referential integrity. Inserting a STUDENT with no StudentID violates entity integrity.",
        code: "STUDENT(StudentID PK, Email UNIQUE, Name)\nCOURSE(CourseCode PK, Title)\nENROLLMENT(StudentID FK -> STUDENT,\n           CourseCode FK -> COURSE,\n           Grade)\n           PK = (StudentID, CourseCode)"
      },
      terms: [
        ["Super key", "Any column set that uniquely identifies a row."],
        ["Candidate key", "A minimal super key. StudentID and Email are both candidates above."],
        ["Primary key", "The candidate key chosen as the main identifier."],
        ["Alternate key", "A candidate key that wasn't chosen as primary (Email above)."],
        ["Composite key", "A key made of two or more columns (StudentID + CourseCode)."],
        ["Foreign key", "A column that refers to another table's primary key."]
      ],
      trap: "Every candidate key is a super key, but not every super key is a candidate key. {StudentID, Name} is unique, so it's a super key, but it isn't minimal."
    }
  ],

  "2-2": [
    {
      explain: [
        "A table is in First Normal Form (1NF) when every cell holds a single, atomic value and there are no repeating groups. A cell like “P01, P02” breaks 1NF. So do columns like Phone1, Phone2 and Phone3.",
        "To fix it, give each value its own row, or move the repeating group into a separate table linked by a foreign key. Normalization exists to prevent anomalies: problems when inserting, updating or deleting data that's stored more than once."
      ],
      example: {
        text: "One order with two products, stored in a single cell, can't be searched or counted properly. Splitting it into a second table gives one row per product.",
        code: "Before (not 1NF):\nORDER(OrderID, Customer, Products)\n  1001 | Ana | \"P01, P02\"\n\nAfter (1NF):\nORDER(OrderID, Customer)\n  1001 | Ana\nORDER_ITEM(OrderID, ProductID)\n  1001 | P01\n  1001 | P02"
      },
      terms: [
        ["Atomic value", "A value that can't be split into meaningful smaller parts in the table."],
        ["Repeating group", "Several values of the same kind in one row, in one cell or across numbered columns."],
        ["Insertion anomaly", "You can't add one fact without also adding another, unrelated one."],
        ["Update anomaly", "One change has to be made in many rows, and missing one causes inconsistency."],
        ["Deletion anomaly", "Deleting one fact accidentally deletes another."]
      ],
      trap: "Numbered columns like Phone1, Phone2 still count as a repeating group, even though each cell holds only one value."
    },
    {
      explain: [
        "Second Normal Form (2NF) means 1NF plus no partial dependency. A partial dependency is when a non-key column depends on only part of a composite primary key. That can only happen when the primary key has two or more columns.",
        "To fix it, move the column, along with the part of the key it depends on, into its own table."
      ],
      example: {
        text: "In REGISTRATION the key is {StudentID, CourseCode}. StudentName depends only on StudentID, and CourseTitle depends only on CourseCode. Only Grade depends on the whole key.",
        code: "Before:\nREGISTRATION(StudentID, CourseCode, StudentName, CourseTitle, Grade)\n\nAfter (2NF):\nSTUDENT(StudentID, StudentName)\nCOURSE(CourseCode, CourseTitle)\nREGISTRATION(StudentID, CourseCode, Grade)"
      },
      terms: [
        ["Functional dependency", "A → B: knowing A tells you exactly one value of B."],
        ["Full functional dependency", "B depends on the whole composite key, not just part of it."],
        ["Partial dependency", "B depends on only part of a composite key."]
      ],
      trap: "A table in 1NF whose primary key is a single column is automatically in 2NF, because there's no “part” of the key to depend on."
    },
    {
      explain: [
        "Third Normal Form (3NF) means 2NF plus no transitive dependency. A transitive dependency is when a non-key column depends on another non-key column instead of directly on the key: Key → A → B.",
        "To fix it, move B into a new table where A is the key. A classic rule of thumb: every non-key column must depend on “the key, the whole key, and nothing but the key”."
      ],
      example: {
        text: "EmployeeID → DepartmentID → DepartmentName. If a department is renamed, every employee row in it must be edited: an update anomaly.",
        code: "Before:\nEMPLOYEE(EmployeeID, Name, DepartmentID, DepartmentName)\n\nAfter (3NF):\nEMPLOYEE(EmployeeID, Name, DepartmentID)\nDEPARTMENT(DepartmentID, DepartmentName)"
      },
      terms: [
        ["Transitive dependency", "A non-key column determined by another non-key column."],
        ["BCNF", "A stricter 3NF: every determinant must be a candidate key."],
        ["Denormalization", "Deliberately adding redundancy back to make frequent reads faster."]
      ],
      trap: "The “key, whole key, nothing but the key” rule maps to 1NF (the key), 2NF (the whole key) and 3NF (nothing but the key)."
    }
  ],

  "2-3": [
    {
      explain: [
        "SQL runs a SELECT in a different logical order from the one it's written in: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.",
        "WHERE filters individual rows before any grouping. HAVING filters whole groups after GROUP BY. ORDER BY sorts the final result, and it's ascending (ASC) unless you write DESC."
      ],
      example: {
        text: "List third-year BSIT students alphabetically, then count students per program but only show programs with more than 100.",
        code: "SELECT Name, YearLevel\nFROM STUDENT\nWHERE Program = 'BSIT' AND YearLevel = 3\nORDER BY Name;\n\nSELECT Program, COUNT(*) AS Total\nFROM STUDENT\nGROUP BY Program\nHAVING COUNT(*) > 100;"
      },
      terms: [
        ["DML", "Data Manipulation Language: SELECT, INSERT, UPDATE, DELETE."],
        ["DDL", "Data Definition Language: CREATE, ALTER, DROP, TRUNCATE."],
        ["DCL", "Data Control Language: GRANT, REVOKE."],
        ["TCL", "Transaction Control Language: COMMIT, ROLLBACK, SAVEPOINT."]
      ],
      trap: "A condition on an aggregate, like COUNT(*) > 100, can't go in WHERE. It belongs in HAVING. And to test for NULL, write IS NULL, never = NULL."
    },
    {
      explain: [
        "A trigger is code the DBMS runs automatically when an INSERT, UPDATE or DELETE happens on a table. A BEFORE trigger can check or adjust the change. An AFTER trigger can log it or update other tables.",
        "A stored procedure is similar saved code, but it runs only when someone calls it by name. A view is a saved SELECT that behaves like a virtual table. Views are useful for hiding sensitive columns and simplifying complex joins."
      ],
      example: {
        text: "Every salary change is written to an audit table automatically, so nobody can change a salary without leaving a trace.",
        code: "CREATE TRIGGER trg_salary_audit\nAFTER UPDATE ON EMPLOYEE\nFOR EACH ROW\nINSERT INTO SALARY_LOG (EmpID, OldSalary, NewSalary, ChangedAt)\nVALUES (OLD.EmpID, OLD.Salary, NEW.Salary, NOW());"
      },
      terms: [
        ["Trigger", "Runs automatically on a data change event."],
        ["Stored procedure", "Named code you run with CALL or EXEC."],
        ["View", "A virtual table defined by a saved query."],
        ["OLD / NEW", "Inside a trigger: the row before and after the change."]
      ],
      trap: "Automatic and event-driven means trigger. Called on purpose by name means stored procedure."
    },
    {
      explain: [
        "A transaction groups several statements into one unit of work. COMMIT makes all of its changes permanent. ROLLBACK cancels all of them and puts the data back the way it was before the transaction started.",
        "SAVEPOINT marks a spot inside a transaction, so you can roll back only the part after it. Many tools run in autocommit mode, where each statement is committed on its own unless you start a transaction."
      ],
      example: {
        text: "A ₱500 transfer must change both accounts or neither. If the second UPDATE fails, ROLLBACK returns the ₱500 to account A.",
        code: "START TRANSACTION;\nUPDATE ACCOUNT SET Balance = Balance - 500 WHERE AcctNo = 'A';\nUPDATE ACCOUNT SET Balance = Balance + 500 WHERE AcctNo = 'B';\nCOMMIT;   -- or ROLLBACK; if anything went wrong"
      },
      terms: [
        ["Transaction", "A sequence of operations treated as one unit."],
        ["COMMIT", "Make the transaction's changes permanent."],
        ["ROLLBACK", "Undo the transaction's changes."],
        ["SAVEPOINT", "A named point you can roll back to without undoing everything."]
      ],
      trap: "If the system crashes between the two UPDATEs, atomicity guarantees neither survives. Account A does not lose ₱500."
    }
  ],

  "2-4": [
    {
      explain: [
        "ACID describes what a reliable transaction guarantees. Atomicity: all of its operations happen, or none do. Consistency: it moves the database from one valid state to another, so every constraint still holds. Isolation: transactions running at the same time don't see each other's unfinished work. Durability: once committed, the change survives crashes and power loss.",
        "The DBMS delivers these with specific mechanisms. The log and rollback give atomicity. Constraints and triggers give consistency. Locking or multiversioning gives isolation. Write-ahead logging and backups give durability."
      ],
      example: {
        text: "You send ₱500 through an e-wallet. Atomicity: you're never debited without the receiver being credited. Consistency: total money in the system stays the same. Isolation: someone checking the balance mid-transfer doesn't see a half-done state. Durability: after “Sent”, a server restart doesn't undo it."
      },
      terms: [
        ["Atomicity", "All or nothing. Mechanism: undo log, ROLLBACK."],
        ["Consistency", "Rules always hold. Mechanism: constraints, triggers."],
        ["Isolation", "No interference. Mechanism: locks, MVCC, isolation levels."],
        ["Durability", "Committed means permanent. Mechanism: write-ahead log, backups."]
      ],
      trap: "Consistency in ACID means integrity rules hold. That's different from the C in the CAP theorem, which means every node in a distributed system sees the same data."
    },
    {
      explain: [
        "A dirty read happens when one transaction reads data another transaction has changed but not yet committed. If the writer rolls back, the reader has used a value that never officially existed.",
        "SQL defines four isolation levels. Each higher level prevents more anomalies, but makes transactions wait for each other more. READ COMMITTED is the lowest level that stops dirty reads, and it's the default in Oracle, PostgreSQL and SQL Server."
      ],
      table: [
        ["Isolation level", "Dirty read", "Non-repeatable read", "Phantom read"],
        ["READ UNCOMMITTED", "Possible", "Possible", "Possible"],
        ["READ COMMITTED", "Prevented", "Possible", "Possible"],
        ["REPEATABLE READ", "Prevented", "Prevented", "Possible"],
        ["SERIALIZABLE", "Prevented", "Prevented", "Prevented"]
      ],
      terms: [
        ["Dirty read", "Reading another transaction's uncommitted change."],
        ["Non-repeatable read", "Reading the same row twice and getting different values, because another transaction committed an UPDATE in between."],
        ["Isolation level", "How much a transaction is shielded from others running at the same time."]
      ],
      trap: "Dirty read means the other change was not committed. Non-repeatable read means it was committed, just in between your two reads."
    },
    {
      explain: [
        "A phantom read happens when a transaction runs the same range query twice and the second result has extra or missing rows. Another transaction inserted or deleted matching rows in between.",
        "Only SERIALIZABLE prevents phantoms in the SQL standard. It locks the range being read (or detects the conflict), not just the rows that already exist."
      ],
      example: {
        text: "T1 counts the students enrolled in IT 30 and gets 40. T2 enrolls one more student and commits. T1 counts again in the same transaction and gets 41. The new row is the phantom.",
        code: "-- T1\nSELECT COUNT(*) FROM ENROLLMENT WHERE CourseCode = 'IT30';  -- 40\n-- T2 inserts a new IT30 row and commits\nSELECT COUNT(*) FROM ENROLLMENT WHERE CourseCode = 'IT30';  -- 41"
      },
      terms: [
        ["Phantom read", "New or vanished rows in a repeated range query."],
        ["Range lock / predicate lock", "A lock on the condition (“all IT30 rows”), so new matching rows can't be inserted."]
      ],
      trap: "Phantom = rows added or removed (INSERT or DELETE). Non-repeatable read = values changed in rows you already read (UPDATE)."
    },
    {
      explain: [
        "A lost update happens when two transactions read the same value, both compute a new value from it, and the second write overwrites the first. The first transaction's change disappears without any error.",
        "There are three common fixes. Pessimistic locking: lock the row when you read it (SELECT … FOR UPDATE), so others must wait. Optimistic concurrency: keep a version number, and reject a write if the version changed since you read it. Or run the transactions at SERIALIZABLE."
      ],
      example: {
        text: "With FOR UPDATE, T2's read waits until T1 commits. T2 then reads 150 instead of 100, and the final value is the correct 120.",
        code: "START TRANSACTION;\nSELECT Balance FROM ACCOUNT WHERE AcctNo = 'A' FOR UPDATE;\nUPDATE ACCOUNT SET Balance = Balance + 50 WHERE AcctNo = 'A';\nCOMMIT;"
      },
      table: [
        ["Lock held", "Another asks for Shared (S)", "Another asks for Exclusive (X)"],
        ["Shared (S)", "Granted", "Waits"],
        ["Exclusive (X)", "Waits", "Waits"]
      ],
      terms: [
        ["Shared lock (S)", "A read lock. Many transactions can hold one on the same item."],
        ["Exclusive lock (X)", "A write lock. Only one transaction can hold it, and nobody else can read or write."],
        ["Two-phase locking (2PL)", "A growing phase that only acquires locks, then a shrinking phase that only releases them. Guarantees serializable schedules."],
        ["Strict 2PL", "Holds all exclusive locks until commit or rollback, which also prevents dirty reads."]
      ],
      trap: "Only Shared + Shared is compatible. Any combination involving an Exclusive lock makes the second transaction wait."
    },
    {
      explain: [
        "A deadlock is a cycle of transactions each waiting for a lock that another one in the cycle holds. None can continue on its own. It needs four conditions at once: mutual exclusion, hold and wait, no preemption, and circular wait.",
        "There are three ways to deal with it. Prevention: always lock items in the same fixed order, or use timestamp schemes like wait-die or wound-wait. Detection: build a wait-for graph, find a cycle, and abort one transaction (the victim). Timeouts: abort any transaction that waits too long."
      ],
      example: {
        text: "T1 locks row A and wants B. T2 locks row B and wants A. In the wait-for graph, T1 → T2 → T1 is a cycle. The DBMS rolls back the cheaper one, usually the transaction that has done the least work, and the other continues."
      },
      terms: [
        ["Wait-for graph", "Nodes are transactions. An arrow means “is waiting for”. A cycle means deadlock."],
        ["Victim", "The transaction the DBMS aborts to break the cycle."],
        ["Wait-die", "An older transaction waits for a younger one. A younger one requesting from an older one dies (is rolled back)."],
        ["Wound-wait", "An older transaction wounds (aborts) a younger lock holder. A younger one requesting from an older one waits."],
        ["Starvation", "The same transaction keeps being chosen as the victim and never finishes."]
      ],
      trap: "Both wait-die and wound-wait favor older transactions. The difference is who gets aborted: in wait-die the younger requester dies; in wound-wait the older requester wounds the younger holder."
    },
    {
      explain: [
        "A full backup copies the entire database. A differential backup copies everything changed since the last full backup, so it grows every day until the next full. An incremental backup copies only what changed since the last backup of any type, so each one is small.",
        "The trade-off is backup speed against restore effort. Incrementals are fastest to take but slowest to restore. Backups can also be hot (taken while the database is running) or cold (taken with it shut down)."
      ],
      table: [
        ["Type", "Copies", "Backup time", "To restore you need"],
        ["Full", "Everything", "Longest", "Only that full backup"],
        ["Differential", "Changes since the last full", "Grows each day", "Last full + the latest differential"],
        ["Incremental", "Changes since the last backup of any type", "Shortest", "Last full + every incremental after it, in order"]
      ],
      example: {
        text: "Full on Sunday and incrementals every night. The server crashes Thursday morning. Restore Sunday's full, then Monday's, Tuesday's and Wednesday's incrementals, in that order. With differentials instead, you'd restore Sunday's full and only Wednesday's differential."
      },
      terms: [
        ["Hot backup", "Taken while the database is online. Needs the log for a consistent copy."],
        ["Cold backup", "Taken with the database shut down. Simple and consistent, but means downtime."],
        ["Archive log", "Saved transaction logs that let you replay changes after a backup (point-in-time recovery)."]
      ],
      trap: "Restoring from incrementals needs every incremental since the last full, in order. If one is missing or corrupted, everything after it is lost."
    },
    {
      explain: [
        "The transaction log records every change before it happens: which transaction, which item, the before image (for undo) and the after image (for redo). Write-ahead logging (WAL) is the rule that the log record must reach stable storage before the changed data page does.",
        "A checkpoint periodically forces changed pages to disk and records that point in the log. After a crash, recovery starts from the last checkpoint. It REDOes transactions that committed after the checkpoint and UNDOes transactions that never committed."
      ],
      example: {
        text: "Checkpoint at 10:00. T1 commits at 10:05. T2 is still running when the power fails at 10:07. On restart: T1 is redone from the log, because its pages might not be on disk yet. T2 is undone using its before images. Anything committed before 10:00 needs nothing."
      },
      terms: [
        ["Before image", "The old value. Used to UNDO."],
        ["After image", "The new value. Used to REDO."],
        ["Checkpoint", "A point where changed pages are flushed to disk, limiting how far back recovery has to go."],
        ["Deferred update", "Changes reach the database only after commit. Recovery needs REDO only."],
        ["Immediate update", "Changes may reach the database before commit. Recovery needs both UNDO and REDO."]
      ],
      trap: "Transactions that committed before the last checkpoint need no recovery at all. Their changes were already written to disk."
    },
    {
      explain: [
        "RPO (Recovery Point Objective) is the maximum amount of data, measured in time, you can afford to lose. It decides how often you back up or replicate. RTO (Recovery Time Objective) is the maximum time the system can be down. It decides how fast your recovery setup must be.",
        "Disaster recovery sites trade cost against RTO. Availability is often calculated as MTBF ÷ (MTBF + MTTR), so shortening repair time (MTTR) raises availability."
      ],
      table: [
        ["DR site", "What's ready", "Cost", "Typical RTO"],
        ["Hot site", "Equipment and near-real-time copy of the data", "Highest", "Minutes"],
        ["Warm site", "Equipment, but data must be loaded from backups", "Medium", "Hours"],
        ["Cold site", "Space, power and network only", "Lowest", "Days"]
      ],
      example: {
        text: "Backups run nightly at midnight and the server fails at 3 PM, so 15 hours of data are lost. With nightly backups the worst case is almost 24 hours. If the business needs an RPO of 1 hour, it must back up at least hourly or replicate continuously."
      },
      terms: [
        ["RPO", "How much data you can lose, measured backward from the failure."],
        ["RTO", "How long until service is back, measured forward from the failure."],
        ["MTBF", "Mean time between failures."],
        ["MTTR", "Mean time to repair."]
      ],
      trap: "RPO looks backward (how much data is lost). RTO looks forward (how long until you're back up)."
    }
  ],

  "2-5": [
    {
      explain: [
        "Supervised learning trains on labeled examples, where every input comes with the right answer. Unsupervised learning gets no labels and finds structure by itself, such as groups of similar items. Reinforcement learning has an agent that acts in an environment and learns from rewards and penalties.",
        "Supervised learning splits into classification (predict a category) and regression (predict a number). Unsupervised learning includes clustering (group similar items) and association rules (find items that occur together)."
      ],
      table: [
        ["Type", "Learns from", "Example"],
        ["Supervised: classification", "Labeled data", "Spam or not spam"],
        ["Supervised: regression", "Labeled data", "Predicting a house price"],
        ["Unsupervised: clustering", "Unlabeled data", "Grouping customers by buying habits"],
        ["Unsupervised: association", "Unlabeled data", "“People who buy bread also buy coffee”"],
        ["Reinforcement", "Rewards and penalties", "A game-playing or robot-walking agent"]
      ],
      terms: [
        ["Feature", "An input variable the model uses (age, price, word count)."],
        ["Label", "The correct answer in supervised training data."],
        ["Agent / reward", "In reinforcement learning: the learner and the score it tries to maximize."]
      ],
      trap: "Predicting a number is regression and predicting a category is classification. Both are supervised. Clustering has no labels, so it's unsupervised."
    },
    {
      explain: [
        "Overfitting is when a model learns the training data too closely, including its noise, so it scores very well on training data but poorly on new data. Underfitting is the opposite: the model is too simple and does poorly on both.",
        "To detect it, keep separate training, validation and test sets, or use cross-validation. To fix it, get more data, use a simpler model, apply regularization, or stop training early."
      ],
      table: [
        ["Training accuracy", "Test accuracy", "Diagnosis"],
        ["High", "High", "Good fit"],
        ["High", "Low", "Overfitting (high variance)"],
        ["Low", "Low", "Underfitting (high bias)"]
      ],
      terms: [
        ["Training set", "Data the model learns from."],
        ["Test set", "Data held back to measure performance on unseen examples."],
        ["Cross-validation", "Rotating which part of the data is held back, then averaging the results."],
        ["Regularization", "A penalty on model complexity that discourages memorizing."]
      ],
      trap: "High accuracy on training data alone proves nothing. Always compare it with accuracy on data the model hasn't seen."
    },
    {
      explain: [
        "OLTP systems handle many small, fast transactions (enrollment, payments). OLAP systems analyze large amounts of historical data for decisions. That data usually sits in a data warehouse, loaded through ETL: extract from sources, transform (clean and standardize), load into the warehouse.",
        "Warehouses often use a star schema: a central fact table of measurements (sales amount, quantity) surrounded by dimension tables (time, product, branch). OLAP tools view this as a cube you can roll up, drill down, slice, dice and pivot."
      ],
      table: [
        ["Operation", "What it does", "Example"],
        ["Roll-up", "Summarize to a higher level", "Monthly sales → yearly sales"],
        ["Drill-down", "Break into more detail", "Yearly → quarterly → monthly"],
        ["Slice", "Fix one dimension to one value", "Only Q2"],
        ["Dice", "Select ranges on two or more dimensions", "Q1–Q2, Baguio and Manila branches only"],
        ["Pivot", "Rotate the view's axes", "Swap products and months"]
      ],
      terms: [
        ["OLTP vs OLAP", "Day-to-day transactions vs analysis of historical data."],
        ["ETL", "Extract, transform, load."],
        ["Fact table", "Numeric measurements of business events."],
        ["Dimension table", "Descriptive context for facts (who, what, when, where)."],
        ["Data mining", "Finding hidden patterns in large datasets (association, clustering, classification)."]
      ],
      trap: "Slice fixes a single dimension to one value. Dice picks a sub-cube using conditions on two or more dimensions."
    }
  ]
};
