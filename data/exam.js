/* ------------------------------------------------------------------
   TOPCIT mock exam: the 20 items from the CERTi3.14 sample exam.
   Where the original showed a picture, the picture is written out as
   text or a table. Where the original didn't list all four choices,
   the missing distractors were written for this site.

   Types
     MC      choices + answer (index, 0 = first)
     ID      accept: [...]  (set: true = any order, comma-separated)
     BLANKS  blanks: [{ label, accept: [...] }, ...]
     WRITTEN parts + model answer; students mark themselves after submitting
------------------------------------------------------------------- */
window.EXAM = {
  title: "TOPCIT mock exam",
  minutes: 60,
  areas: {
    sw: "Software development",
    data: "Data management",
    arch: "Systems and networks",
    sec: "Information security",
    biz: "IT business and service management",
    comm: "Technical communication and project management"
  },
  items: [
    { area: "sw", type: "MC",
      q: "The code below is meant to set every value in the array to 10 (Java). Which marked line compiles without errors?",
      code: "class Example1 {\n  public static void main (String args[]) // Ⓐ\n    int arrNum = { 1, 2, 3, 4, 5, 6 };   // Ⓑ\n    for (int nIndex[] = 0; nIndex < arrNum.length; nIndex++) { // Ⓒ\n      arrNum *= 10;                       // Ⓓ\n      System.out.println(arr[nIndex]);\n    }\n  }\n}",
      choices: ["Ⓐ", "Ⓑ", "Ⓒ", "Ⓓ"], answer: 0,
      why: "Ⓐ is a valid main method header. Ⓑ declares arrNum as int instead of int[]. Ⓒ declares the loop counter as an array. Ⓓ can't multiply a whole array; each element needs an index: arrNum[nIndex] *= 10." },

    { area: "sw", type: "MC",
      q: "Three conditions must be met for the best UX. Ⓐ is how deeply users are satisfied with the product. Ⓑ is a condition under which users can use it efficiently throughout. Ⓒ is a condition under which users can achieve their task effectively. Which terms fill Ⓐ, Ⓑ, Ⓒ?",
      note: "Candidates: Value, Effect, Findable, Usability, Reliability, Usefulness, Accessible",
      choices: ["Value, Usability, Usefulness", "Usefulness, Accessible, Value", "Effect, Reliability, Findable", "Value, Findable, Effect"], answer: 0,
      why: "Satisfaction = Value. Efficient use = Usability. Getting the task done = Usefulness. Findable is about locating content, Reliability about consistent performance, Accessible about users with disabilities." },

    { area: "sw", type: "WRITTEN",
      q: "Answer the questions using the UML class diagram.",
      code: "Person (Name: String, Age: Integer; getName(), getAge())\n   1 ──── drinks ──── *\nBeverage (Water: Integer; Addwater())\n   △ generalization\n   ├── Tea (Teabag: String; getTea())\n   └── Coffee (Milk: Boolean, Sugar: Integer, Coffee: String; getCoffee())",
      parts: ["Explain the multiplicity of Person and Beverage. (15 points)", "Explain the relationship between Beverage, Tea and Coffee. (15 points)"],
      model: "1. The association “drinks” has multiplicity 1 at the Person end and * at the Beverage end. Each Beverage is associated with exactly one Person, and one Person can be associated with zero or more Beverages.\n2. Generalization (inheritance). Beverage is the superclass; Tea and Coffee are subclasses. They inherit Water and Addwater() and add their own attributes and methods. It's an “is-a” relationship: Tea is a Beverage, Coffee is a Beverage." },

    { area: "sw", type: "WRITTEN",
      q: "Students at a youth camp sit in a circle: seat 1 (Hong), 4 (Ryu), 3 (Kim), 2 (Kang), back to 1. Each handbook records the student's name (x.data) and the seats on their left (x.llink) and right (x.rlink). This is a circular doubly linked list.",
      table: [["Seat", "Left (llink)", "Name (data)", "Right (rlink)"], ["3", "2", "Kim Ryu-Shin", "4"]],
      parts: ["Write pseudocode for deleteNode(x) that keeps the circle intact when student x leaves. returnNode(x) discards x's handbook. (20 points)", "Write pseudocode for insertNode(position, name) when a late student sits on the right of the student at position. getNode() hands out a new handbook. (20 points)"],
      model: "1. deleteNode(x)\n     x.llink.rlink ← x.rlink\n     x.rlink.llink ← x.llink\n     returnNode(x)\n   end deleteNode\n\n2. insertNode(position, name)\n     newNode ← getNode()\n     newNode.data ← name\n     newNode.llink ← position\n     newNode.rlink ← position.rlink\n     position.rlink.llink ← newNode\n     position.rlink ← newNode\n   end insertNode\n\nOrder matters in insertNode: set position.rlink.llink before overwriting position.rlink." },

    { area: "data", type: "MC",
      q: "The DBMS evolved as shown. Which choice best describes Ⓐ and Ⓑ?",
      code: "Hierarchical DBMS → Network DBMS → (Ⓐ) DBMS → (Ⓑ) DBMS\n                         Object-oriented DBMS ──┘",
      choices: [
        "Ⓐ: data is organized as a tree of parent–child records. Ⓑ: Object-relational",
        "Ⓐ: records are connected through links (pointers). Ⓑ: Object-oriented",
        "Ⓐ: the model is simple and easy to understand, and SQL is standardized. Ⓑ: Object-relational",
        "Ⓐ: the model uses entity types, relationships and attributes. Ⓑ: Hierarchical"
      ], answer: 2,
      why: "Ⓐ is the relational DBMS (simple tables, standardized SQL). Combining it with object-oriented ideas gives the object-relational DBMS (Ⓑ). A tree is hierarchical, linked records are the network model, and entities/relationships/attributes describe the ER model." },

    { area: "data", type: "ID", set: true,
      q: "An ERD shows Student (supertype) with attributes Class (identifier) and name, and subtypes Undergraduate (Grade) and Graduate (Course name, Full-time Y/N). If Student, Undergraduate and Graduate are each a table, list every attribute of the Undergraduate table, separated by commas.",
      accept: ["class", "name", "grade"], model: "Class, name, Grade",
      why: "A subtype table keeps the supertype's key (Class) and, in this design, the inherited name, plus its own attribute (Grade)." },

    { area: "arch", type: "MC",
      q: "A client is connected to the internet through two network interfaces. Its application must keep exchanging data with myserver.com even if one of the two networks fails. Which transport-layer protocol fits? (It uses a 4-way handshake to set up an association.)",
      choices: ["TCP (Transmission Control Protocol)", "UDP (User Datagram Protocol)", "RTP (Real-time Transport Protocol)", "SCTP (Stream Control Transmission Protocol)"], answer: 3,
      why: "SCTP supports multihoming (several IP addresses per endpoint) and fails over between paths. It sets up associations with a 4-way handshake, while TCP uses a 3-way handshake." },

    { area: "sec", type: "WRITTEN",
      q: "There are three access control models that protect data by allowing only authorized users access.",
      parts: ["Which model suits an organization researching high-tech space technology that needs very strong security? Explain its features. (15 points)", "Which model suits an organization that values work efficiency over security because its structure and authorizations change often? Explain its features. (15 points)"],
      model: "1. Mandatory Access Control (MAC). Access is decided by a central security policy using security labels and clearances. Users can't change permissions themselves, which gives strict control over sensitive data.\n2. Role-Based Access Control (RBAC). Permissions are attached to roles (positions), and users get roles. When the organization changes, you update roles or role assignments instead of each user's permissions, which is efficient.\n(The third model is DAC, discretionary access control, where the data owner grants access.)" },

    { area: "arch", type: "WRITTEN",
      q: "A Java TCP client connects to a server and prints the message it receives. Fill in the blanks.",
      code: "Socket socket = new Socket();\n[ ⓐ ]\nsocket.connect(socketAddress, 1000 * 60);\n[ ⓑ ]\nreader = new BufferedReader(new InputStreamReader(socket.getInputStream()));\nString message = reader.readLine();\nSystem.out.println(message);\n...\nfinally {\n  try { [ ⓒ ] } catch (IOException e) { }\n}",
      parts: ["ⓐ The server runs at 210.183.8.56 and waits on port 9090. (10 points)", "ⓑ Time out if the server sends nothing for 60 seconds while reading. (20 points)", "ⓒ Release the socket's resources. (20 points)"],
      model: "ⓐ socketAddress = new InetSocketAddress(\"210.183.8.56\", 9090);\nⓑ socket.setSoTimeout(60 * 1000);\nⓒ socket.close();" },

    { area: "biz", type: "MC",
      q: "Which statement about ITIL (IT Infrastructure Library) is incorrect?",
      choices: [
        "ITIL is a framework of best practices for IT service management, first developed by the UK government.",
        "ITIL organizes IT service management around the service lifecycle, from strategy and design to operation and continual improvement.",
        "Many IT service providers have participated in its development and supplementation to make the library applicable to their service environments.",
        "ITIL isn't a mandatory standard. Organizations adapt its guidance, and ISO/IEC 20000 is the related certifiable standard."
      ], answer: 2,
      why: "ITIL was created and is maintained by a single owner (originally the UK government's CCTA, now AXELOS/PeopleCert), not built up by many service providers." },

    { area: "data", type: "ID",
      q: "Name the solution: a framework that stores and processes petabyte-scale data across many ordinary computers acting as both storage and processors. Demand grew with SNS and mobile services, and it is the best-known big-data platform for processing at low cost.",
      accept: ["hadoop", "apache hadoop"], model: "Apache Hadoop",
      why: "Hadoop combines HDFS (distributed storage) with MapReduce/YARN (distributed processing) on clusters of commodity hardware." },

    { area: "comm", type: "MC",
      q: "Which statement about preparing a science and technology document is incorrect?",
      choices: [
        "Select subject: decide the major issue the document addresses, and pick one aspect to assert after reviewing it from several perspectives.",
        "Prepare draft: write a draft as quickly as possible, since it's generally assumed the draft will be revised later.",
        "Introduction: suggest the research problem, the countermeasure and its theoretical background in the future tense.",
        "Correction: critical reading skill is needed, and a relatively long time should be spent on this step."
      ], answer: 2,
      why: "An introduction states the problem and its background as established facts, in the present and past tense. Future tense belongs in a plan or proposal." },

    { area: "comm", type: "MC",
      q: "Which explanation of a business graph is incorrect?",
      choices: [
        "Broken line graph: useful for showing change over time, such as monthly sales.",
        "Pie graph: useful for showing each item's share of the whole; causal relationships between items are easy to find.",
        "Histogram: shows a frequency distribution as columns, so the data can be read at a glance; good for comparing by class interval.",
        "Radar graph: divides a circle evenly by the number of evaluation items and links the points, so the balance between items is visible at a glance."
      ], answer: 1,
      why: "A pie chart shows proportions only. It says nothing about cause and effect between items." },

    { area: "comm", type: "WRITTEN",
      q: "Explain the communication pattern from a member's point of view for each of the three networks.",
      code: "Vertical chain:     A – B – C – D – E\nWheel:              A at the centre, linked to B, C, D, E\nAll-channel:        every member linked to every other member",
      parts: ["Vertical chain type", "Wheel type", "Entirely connected (all-channel) type"],
      model: "Vertical chain: each member talks only to the one above and below. Information moves slowly through levels and can get distorted; strong hierarchy and limited access to information.\nWheel: one central member (A) is the hub. A has the most information and control; the others depend entirely on A. Fast for simple tasks, but restrictive for the periphery.\nEntirely connected: everyone talks to everyone directly. Communication is open and decentralized, with equal access to information, high collaboration and good decisions on complex problems, but it can be slower to coordinate." },

    { area: "comm", type: "MC",
      q: "Which is the critical path? (Durations are in days.)",
      table: [["Activity", "Duration", "Comes after"], ["A", "2", "Start"], ["B", "3", "A"], ["C", "4", "B"], ["D", "2", "Start"], ["E", "1", "B, D"], ["F", "3", "B, E, H, I"], ["G", "3", "Start"], ["H", "2", "D, G"], ["I", "5", "H"]],
      note: "C, F and I lead to End.",
      choices: ["A – B – E – F", "D – E – F", "D – H – I – F", "G – H – I – F"], answer: 3,
      why: "Path lengths: A-B-E-F = 9, D-E-F = 6, D-H-I-F = 12, G-H-I-F = 13. The critical path is the longest one, so G-H-I-F at 13 days." },

    { area: "comm", type: "MC",
      q: "You use Earned Value Analysis to control project costs. Which choice best explains the Cost Performance Index (CPI)?",
      choices: [
        "Measures schedule performance; calculated by subtracting planned value from earned value.",
        "Measures cost performance; calculated by subtracting actual cost from earned value.",
        "Judges the actual cost of the work against the value of the work completed; calculated by dividing earned value by actual cost.",
        "Judges actual progress against planned progress; calculated by dividing earned value by planned value."
      ], answer: 2,
      why: "CPI = EV ÷ AC. The first choice is schedule variance (EV − PV), the second is cost variance (EV − AC), and the fourth is the schedule performance index (SPI = EV ÷ PV).",
      flag: "The original answer key marks choice 4, but choice 4 describes SPI. Check this item with your professor." },

    { area: "comm", type: "BLANKS",
      q: "Quality cost spent to prevent defects from the very beginning is called Ⓐ. Quality cost spent to test and inspect products, parts and purchased materials is called Ⓑ. The cost incurred when quality control fails is the cost of failure, made up of internal and external failure cost.",
      blanks: [{ label: "Ⓐ", accept: ["prevention cost", "prevention", "prevention costs"] }, { label: "Ⓑ", accept: ["appraisal cost", "appraisal", "appraisal costs", "inspection cost"] }],
      model: "Ⓐ Prevention cost. Ⓑ Appraisal cost.",
      why: "Cost of quality = prevention + appraisal (cost of conformance) + internal and external failure (cost of non-conformance)." },

    { area: "data", type: "WRITTEN",
      q: "Company A is rebuilding its customer management system. From the interview: one full backup every Friday night only; no differential and no archive-log backups; the backup is on an external disk in the same server room; only one backup file, overwritten weekly; restores are never tested; backups aren't encrypted; no automatic monitoring; no assigned backup owner; no documented RTO or RPO.",
      parts: ["Analyze the problems of the current backup policy. (30 points)", "Suggest the best backup method for the new system in terms of full, differential and archive-log backups. (30 points)"],
      model: "1. Up to a week of data can be lost, because there's only one full backup on Friday. Without archive logs there's no point-in-time recovery after an accidental delete. The backup sits in the same room as the database, so a fire, theft or ransomware attack can destroy both. Only one version is kept, restores are untested, files are unencrypted (personal data leak risk), failures go unnoticed, nobody owns the process, and there's no RTO or RPO to design for.\n2. Full backup once a week (e.g. Sunday). Differential backup every day from Monday to Saturday. Archive-log backups frequently, e.g. every 15 minutes during business hours. To recover: restore the latest full, then the latest differential, then apply archive logs up to the required time. Also: encrypt backups, store copies off-site, keep several versions, monitor jobs automatically, test restores regularly, and assign an owner with defined RTO/RPO." },

    { area: "data", type: "WRITTEN",
      q: "Hotel S is building a room-reservation system. Room types have a view and a nightly rate; each room has a number, location and phone. Customers reserve with name, phone, planned check-in date, stay length and room type. At check-in, registration data is created and a room is assigned. Accounting creates a billing number, issues a tax invoice and accepts up to 3 payments.",
      parts: ["Design the data model: list the entities with their primary and foreign keys. (50 points)", "Write SQL listing rooms whose total room rate was over 3,000,000 KRW for check-ins in July 2014, excluding additional charges. (20 points)"],
      model: "1. ROOM_TYPE(RoomTypeID PK, RoomChoice, RoomView, NightlyRate, StandardPersons, MaximumPersons, AdditionalPersonCharge)\nROOM(RoomID PK, RoomNumber, Location, Phone, RoomTypeID FK)\nCUSTOMER(CustomerID PK, CustomerName, PhoneNumber)\nRESERVATION(ReservationID PK, CustomerID FK, RoomTypeID FK, PlannedCheckInDate, StayDays, NumberOfPersons)\nREGISTRATION(RegistrationID PK, ReservationID FK, RoomID FK, ActualCheckInDate, ActualCheckOutDate, ActualNumberOfPersons)\nBILLING(BillingID PK, RegistrationID FK, RoomCharge, AdditionalPersonCharge, TotalAmount, TaxInvoiceNumber)\nPAYMENT(PaymentID PK, BillingID FK, PaymentSequence 1–3, PaymentDate, PaymentAmount)\n\n2. SELECT r.RoomNumber,\n       SUM(DATEDIFF(DAY, rg.ActualCheckInDate, rg.ActualCheckOutDate) * rt.NightlyRate) AS TotalRoomRate\nFROM REGISTRATION rg\nJOIN ROOM r ON rg.RoomID = r.RoomID\nJOIN ROOM_TYPE rt ON r.RoomTypeID = rt.RoomTypeID\nWHERE rg.ActualCheckInDate >= '2014-07-01'\n  AND rg.ActualCheckInDate < '2014-08-01'\nGROUP BY r.RoomNumber\nHAVING SUM(DATEDIFF(DAY, rg.ActualCheckInDate, rg.ActualCheckOutDate) * rt.NightlyRate) > 3000000\nORDER BY TotalRoomRate DESC;",
      note: "The original also asks for an activity diagram across customer, reservation and accounting. Practise that one on paper." },

    { area: "arch", type: "WRITTEN",
      q: "Company L is building a next-generation system. Pattern candidates: Observer, Strategy, MVC, Pipes & Filters, Repositories, Obj. Requirements: separate the user page, data processing and business logic; easy to change; centrally managed. Performance: 60 TPS for the whole task, 300 logged-in users, 100 active users, response time 3 s, CPU under 70%. BCP: RTO 0, RPO 0.",
      parts: ["Pick an architecture pattern and explain its process flow. (40 points)", "Give the transaction request interval for the performance test with its equation, and explain how TPS relates to response time. (30 points)", "Which disaster-recovery type is needed? Give the target availability when MTBF = 100,000 hours and MTTR = 1 hour. (30 points)"],
      model: "1. MVC. The View takes user input and passes the request to the Controller. The Controller validates it, controls the flow and calls the Model. The Model runs the business logic and reads or updates the database, then returns the result to the Controller. The Controller picks a View, which shows the result.\n2. Request interval = 1 ÷ TPS. System-wide: 1 ÷ 60 ≈ 0.0167 s per request. Per active user: 60 ÷ 100 = 0.6 TPS, so one request every 1 ÷ 0.6 ≈ 1.67 s. TPS = active users ÷ average response time, so for a fixed number of users, longer response times mean lower TPS; once resources saturate, queues grow and throughput stops rising.\n3. An active-active hot site with real-time synchronous replication (needed for RTO = 0 and RPO = 0). Availability = MTBF ÷ (MTBF + MTTR) × 100 = 100,000 ÷ 100,001 × 100 ≈ 99.999%." }
  ]
};
