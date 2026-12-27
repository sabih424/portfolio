// Every claim on this site comes from the project's results file or my own
// notes. Each measured number carries the conditions it was measured under;
// keep them when editing.

export type Measure = {
  value: string;
  label: string;
  /** How, where and on what it was measured. Shown when the reader asks. */
  conditions: string;
};

export type Stage = { name: string; detail: string };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  image?: { src: string; alt: string; width: number; height: number; caption: string };
  /** The data path, drawn as a diagram on the case study page. */
  flow: Stage[];
  measures: Measure[];
  decisions: { title: string; body: string }[];
  testing: string;
  limits: string[];
  /** Public repository link. Left out while the repo is private. */
  repo?: string;
  playground?: { href: string; label: string };
};

export const PROJECTS: Project[] = [
  {
    slug: "ledgerlite",
    repo: "https://github.com/sabih424/ledgerlite",
    name: "LedgerLite",
    kind: "Personal project, full-stack",
    summary:
      "A budgeting app for bank CSV exports. A Java Spring Boot REST API on PostgreSQL parses each export into integer cents, skips rows it has already imported, sorts spending into categories with merchant rules, and reports each month against budgets. A React and TypeScript screen imports files, edits budgets and fixes categories.",
    stack: ["Java 21", "Spring Boot 4", "React 19", "TypeScript", "PostgreSQL 17", "Flyway", "Docker Compose", "GitHub Actions"],
    image: {
      src: "/work/ledgerlite.png",
      alt: "LedgerLite's month view: income, spending and uncategorized totals, spending per category with budget buttons, and the month's transactions with a category picker on each row.",
      width: 1424,
      height: 900,
      caption: "The month view after the benchmark import. The amounts come from the generated test file, not a real bank account.",
    },
    flow: [
      { name: "Bank CSV", detail: "flexible headers, quoted fields, three date formats" },
      { name: "Parser", detail: "amounts to integer cents; bad lines reported by number" },
      { name: "Row keys", detail: "SHA-256 of date, description, cents and occurrence" },
      { name: "PostgreSQL", detail: "unique key column, INSERT ... ON CONFLICT DO NOTHING, 1,000 rows per batch" },
      { name: "Rules", detail: "merchant patterns by priority, then longest match" },
      { name: "React UI", detail: "monthly summary, budgets, recategorize" },
    ],
    measures: [
      {
        value: "6.21 s",
        label: "to import a 100,000-row CSV",
        conditions:
          "Generated 100,000-row file (3.3 MB), end-to-end HTTP upload timed by scripts/bench.mjs on Dec 15 2026. One laptop (i7-14650HX, 32 GB), API and PostgreSQL in Docker Desktop, empty database. About 16,100 rows a second. The 500 planted bad rows were all rejected and reported by line number.",
      },
      {
        value: "0",
        label: "rows added when the same file is imported again",
        conditions: "Re-importing the same 100,000-row file added 0 of the 99,500 stored rows; all were caught as duplicates. Same run and laptop as the import.",
      },
      {
        value: "9.07 ms",
        label: "p95 for the monthly summary API",
        conditions: "GET /api/summary, 2,000 requests from 8 concurrent clients after 100 warm-up requests, over 99,500 stored rows, 0 errors. Same laptop; client and server shared the CPU.",
      },
      {
        value: "88",
        label: "tests, all passing",
        conditions: "50 JUnit unit tests, 12 JUnit integration tests on a real PostgreSQL 17 through Testcontainers, and 26 Vitest and React Testing Library tests. GitHub Actions runs both suites.",
      },
    ],
    decisions: [
      {
        title: "Money is integer cents",
        body: "Amounts are parsed with BigDecimal into whole cents and never touch a double. Anything with more than two decimal places is rejected instead of silently rounded.",
      },
      {
        title: "A re-import adds nothing, but two real coffees stay two",
        body: "Each row's key is a SHA-256 of its date, lowercase description, cents and its occurrence number among identical rows in the same file. Two $2.10 purchases on the same day get keys ending in 1 and 2, so both are kept; importing that file again produces the same two keys, so neither is added twice.",
      },
      {
        title: "Let the database decide what is new",
        body: "The key column is UNIQUE and rows go in with INSERT ... ON CONFLICT DO NOTHING in batches of 1,000. Checking first and inserting after would leave a gap where two imports could both decide a row is new.",
      },
      {
        title: "Plain JDBC instead of JPA",
        body: "The queries are a handful of inserts and aggregate reports, so JdbcClient with SQL written out was simpler to read and test than mapping entities.",
      },
    ],
    testing:
      "The integration tests start a real PostgreSQL 17 container, so imports, re-imports, overlapping files, budgets, paging and error responses are tested against the same database the app uses.",
    limits: [
      "All the numbers come from one laptop and a generated file. They show how the code behaves, not what it would handle in production.",
      "The test data is synthetic, so the share of transactions the rules categorize says nothing about real bank exports and is not reported.",
    ],
    playground: { href: "/playground#reimport", label: "Try the re-import check" },
  },
  {
    slug: "fraud-detection-api",
    name: "Real-time fraud detection API",
    kind: "Personal project, machine learning and backend",
    summary:
      "A service that scores card transactions for fraud as they happen. It keeps a running history for each card, scores each transaction with an XGBoost model, and explains its scores with SHAP values: on every HTTP response, and for flagged transactions on the stream. Transactions arrive one at a time over HTTP or as a stream through Redis Streams, where flagged ones are written to an alerts stream.",
    stack: ["Python", "FastAPI", "XGBoost", "SHAP", "Redis Streams", "Docker Compose", "locust"],
    flow: [
      { name: "Transaction", detail: "HTTP POST /score, or a Redis stream" },
      { name: "Card history", detail: "Redis, read and updated atomically by a Lua script" },
      { name: "Features", detail: "velocity over 1 h and 24 h, amount against the card's history" },
      { name: "XGBoost", detail: "965 trees, threshold chosen on validation data" },
      { name: "TreeSHAP", detail: "the reasons behind each score" },
      { name: "Alerts", detail: "flagged transactions written to an alerts stream" },
    ],
    measures: [
      {
        value: "0.975",
        label: "PR-AUC on a held-out six months",
        conditions:
          "Test period Jun 21 to Dec 31 2020: 555,719 simulated transactions (Sparkov data), never used for training, early stopping or the threshold. Logistic regression scored 0.294 on the same period. Simulated data scores much higher than real bank data would.",
      },
      {
        value: "0.873 to 0.975",
        label: "PR-AUC gained from per-card velocity and history features",
        conditions: "Same XGBoost setup with and without the velocity and amount-against-history features, same test period. At each model's own threshold, false positives fell from 299 to 40 and missed fraud from 469 to 223.",
      },
      {
        value: "12,382 /s",
        label: "transactions scored through Redis Streams",
        conditions: "All 555,719 test-period transactions pushed in time order and scored by one consumer in batches of 200, in Docker Compose on one laptop (i7-14650HX). The streamed alerts matched the offline test results exactly: 1,922 true and 40 false.",
      },
      {
        value: "5 ms",
        label: "p95 for the HTTP API at 904 requests a second",
        conditions: "locust with 4 users and no wait, 1 minute, 53,319 requests, 0 failures, SHAP reasons on every response. 4 uvicorn workers in Docker on the same laptop as the load generator. At 50 users the p95 rose to 45 ms with the workers saturated.",
      },
    ],
    decisions: [
      {
        title: "Split by time, not at random",
        body: "Training used Jan 2019 to Mar 2020, validation the next three months, and the test the last six. A random split would let the model learn from the future of the same cards it is tested on.",
      },
      {
        title: "PR-AUC instead of ROC-AUC",
        body: "Only 0.52% of transactions are fraud. Logistic regression scored 0.973 ROC-AUC but 0.294 PR-AUC on the test period, so ROC-AUC hid how many false alarms it raised.",
      },
      {
        title: "SHAP only where it matters on the stream",
        body: "Exact TreeSHAP over 965 trees takes about 2.4 ms of the 3 to 4 ms a single score costs, so the stream consumer computes reasons only for flagged transactions. The HTTP API returns them on every response.",
      },
      {
        title: "One feature code path for training and serving",
        body: "Training computes card history over the whole dataset at once; serving computes it one transaction at a time from Redis. A test checks the two give the same feature values, and the streamed alerts matching the offline results confirms it.",
      },
    ],
    testing:
      "25 tests, including a hand-worked velocity example, a no-look-ahead check, SHAP values that add up to the model output and match the shap library, and a regression test that replays 2,047 test-period transactions from 4 cards.",
    limits: [
      "The data is simulated (Sparkov, CC0), so the model scores are far higher than real bank data would give.",
      "The load generator ran on the same laptop as the service, so they shared the CPU.",
    ],
  },
  {
    slug: "stm32-sensor-dashboard",
    repo: "https://github.com/sabih424/stm32-sensor-dashboard",
    name: "STM32 sensor-to-cloud dashboard",
    kind: "Personal project, embedded firmware",
    summary:
      "Bare-metal C firmware for an STM32F401, emulated in Renode, reads a BME280 sensor over interrupt-driven I2C at 50 Hz, frames each sample with a sequence number, a board timestamp and a CRC-16, and streams it out of the UART with DMA. A Python gateway checks every frame and publishes to MQTT; a FastAPI service stores readings in TimescaleDB, checks alert thresholds, and pushes them to a live dashboard. The unmodified firmware runs in the Renode emulator; it has not run on a physical board.",
    stack: ["C", "STM32F401", "Renode", "I2C", "UART with DMA", "MQTT", "Python", "FastAPI", "TimescaleDB"],
    image: {
      src: "/work/stm32-dashboard.jpg",
      alt: "Live dashboard for the emulated sensor node: temperature, humidity and pressure charts for the last 60 seconds, 50 frames a second, 0 CRC errors, and an alert log showing a temperature alert raised and cleared.",
      width: 800,
      height: 322,
      caption: "The live dashboard with the board running in Renode. A scripted scenario pushes the temperature past 30 °C, which raises an alert and then clears it.",
    },
    flow: [
      { name: "TIM2 interrupt", detail: "fixed 50 Hz sample clock" },
      { name: "I2C state machine", detail: "interrupt-driven burst read of the BME280" },
      { name: "Frame", detail: "sequence, board time, payload, CRC-16" },
      { name: "UART + DMA", detail: "1 KiB ring drained without the CPU" },
      { name: "Gateway", detail: "CRC check, gap count, MQTT publish" },
      { name: "TimescaleDB", detail: "batch COPY, alert rules, WebSocket after commit" },
    ],
    measures: [
      {
        value: "49.999 Hz",
        label: "sample rate held by the firmware (Renode emulation)",
        conditions: "In Renode emulation: 30,000 intervals in 600.007 s of board time, measured from the firmware's own timestamp in each frame. Run on Dec 11 2026.",
      },
      {
        value: "3.0 ms",
        label: "p95 from the gateway to the dashboard (Renode emulation)",
        conditions:
          "3.02 ms over 30,001 readings, from the gateway reading a frame's last byte to a WebSocket client receiving it, after the TimescaleDB commit. Renode emulation plus the real host pipeline on one laptop. The emulated UART hop is not included. The p99 was 24 ms and was not investigated.",
      },
      {
        value: "0 %",
        label: "packet loss over 30,001 readings (Renode emulation)",
        conditions: "No sequence numbers missing and no duplicates across the 10-minute run, with 0 CRC errors and 0 firmware drops. Renode emulation.",
      },
      {
        value: "102",
        label: "tests, all passing",
        conditions: "17 C unit tests under AddressSanitizer and UBSan, 79 Python tests for the gateway and backend, 1 integration test with real Mosquitto and TimescaleDB, 4 Robot Framework tests run headless in Renode, and 1 socket smoke test.",
      },
    ],
    decisions: [
      {
        title: "Bare metal, no busy-waiting",
        body: "A timer interrupt sets the sample clock, an interrupt-driven I2C state machine reads the sensor, and DMA drains the UART buffer. The main loop sleeps with WFI whenever there is nothing to do.",
      },
      {
        title: "The CRC covers the header too",
        body: "A corrupted length or sequence number is caught, not just a corrupted reading. On a CRC failure the decoder drops one byte and rescans, so a good frame that starts inside a bad one is still found.",
      },
      {
        title: "Count firmware loss and link loss separately",
        body: "The sequence number only advances when a frame is sent, so a gap means loss on the link or the host. Samples the firmware had to skip are counted in their own field.",
      },
      {
        title: "One golden frame for C and Python",
        body: "The same 28 bytes are asserted in the C tests and the Python tests, so the encoder and the decoder cannot drift apart. The playground on this site checks against the same bytes.",
      },
    ],
    testing:
      "The firmware runs in Renode in CI-style headless tests, so the same ELF that talks to the gateway is exercised by Robot Framework tests without a board.",
    limits: [
      "The board is emulated. The firmware never ran on a physical Nucleo, so there is no current-draw or real-timing figure.",
      "While processing the run, the first version of the measurement script mixed a test device's 2 readings into the sequence count and reported 1,866 lost frames. The script was fixed to measure one device and the summary was recomputed from the raw log.",
    ],
    playground: { href: "/playground#frame", label: "Build and corrupt a frame" },
  },
  {
    slug: "ci-fix-bot",
    repo: "https://github.com/sabih424/ci-fix-bot",
    name: "CI Fix Bot",
    kind: "Personal project, developer tools",
    summary:
      "A GitHub Action that diagnoses failed Python CI runs on pull requests and suggests fixes that can be applied in one click. Before anything reaches the language model, a deterministic filter and classifier cuts the CI log down to what matters, and every suggested fix is checked by re-running the failing check.",
    stack: ["TypeScript", "Node.js", "GitHub Actions", "Python", "Docker", "Vitest"],
    flow: [
      { name: "Failed CI run", detail: "on a pull request" },
      { name: "Log filter", detail: "deterministic filter and classifier" },
      { name: "Language model", detail: "sees the shortened log only" },
      { name: "Proposed fix", detail: "guards against prompt injection and secret leaks" },
      { name: "Re-run", detail: "the check runs again to verify the fix" },
      { name: "Suggestion", detail: "one-click fix on the pull request" },
    ],
    measures: [
      {
        value: "92.8%",
        label: "of 120 seeded CI failures fixed",
        conditions: "On a benchmark of 120 deliberately seeded CI failures, with 100% precision; each check was re-run to verify the fix. These were seeded failures, not real-world ones.",
      },
      {
        value: "96%",
        label: "smaller CI logs before the model sees them",
        conditions: "Average over 21 failed-job logs from GitHub Actions: 23,326 characters down to 929. The filter and classifier run before any model call. Plain tool output is already short, so the filter saves almost nothing there.",
      },
      {
        value: "280+",
        label: "tests, including adversarial cases",
        conditions: "Includes adversarial cases. The bot guards against prompt injection and secret leaks.",
      },
    ],
    decisions: [
      {
        title: "Shrink the log before the model reads it",
        body: "A deterministic filter and classifier shrinks CI logs by 96% before they reach the model.",
      },
      {
        title: "Verify every fix",
        body: "Each fix is verified by re-running the failing check. Precision on the seeded benchmark was 100%.",
      },
      {
        title: "Treat the CI log as untrusted input",
        body: "The bot guards against prompt injection and secret leaks, and its tests include adversarial cases.",
      },
    ],
    testing: "280+ tests, including adversarial cases. The Action itself is TypeScript compiled for Node.js and tested with Vitest.",
    limits: ["The 120 failures were seeded for the benchmark. There is no real-world fix rate or user count."],
  },
  {
    slug: "lockdoc",
    repo: "https://github.com/sabih424/lockdoc",
    name: "lockdoc",
    kind: "Open-source project, developer tools",
    summary:
      "An MCP server that gives coding agents the exact API of the packages a project has installed.",
    stack: ["Python", "TypeScript", "MCP", "SQLite"],
    flow: [
      { name: "Lockfile", detail: "7 lockfile formats" },
      { name: "Installed versions", detail: "exact package versions" },
      { name: "API extraction", detail: "the installed packages' API" },
      { name: "SQLite", detail: "part of the stack" },
      { name: "MCP server", detail: "answers a coding agent's questions" },
    ],
    measures: [
      {
        value: "7",
        label: "lockfile formats read",
        conditions: "Lockfile formats lockdoc can read, from the project's own evaluation.",
      },
      {
        value: "87% / 100%",
        label: "of the top 100 PyPI / top 50 npm packages fully extracted",
        conditions: "Full API extraction rate on the top 100 PyPI packages and the top 50 npm packages. The other 13% of the PyPI set did not extract fully.",
      },
      {
        value: "0.38 ms",
        label: "p95 lookup time",
        conditions: "Warm lookups from the SQLite cache, n = 400, on WSL2 with Python 3.12. The first extraction of a package takes longer: p95 2.4 s on the PyPI set.",
      },
      {
        value: "8 of 15",
        label: "outdated-API solutions flagged, 0 false positives",
        conditions: "lockdoc check run on 15 solutions written with the old API and 15 with the current one. It flagged 8 of the old ones and none of the current ones.",
      },
    ],
    decisions: [
      {
        title: "Read the lockfile, not the latest docs",
        body: "The API an agent should use is the one installed, so lockdoc starts from the exact versions in the project's lockfile.",
      },
      {
        title: "Serve it over MCP",
        body: "Any agent that speaks the Model Context Protocol can ask lockdoc for a package's real API while it writes code.",
      },
    ],
    testing: "Measured on the top 100 PyPI and top 50 npm packages and a set of 15 outdated-API solutions.",
    limits: ["13% of the top 100 PyPI packages do not extract fully yet."],
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export const EXPERIENCE = [
  {
    org: "Irving Tissue",
    role: "Engineering / Documentation Intern",
    when: "May 2026 to Aug 2026",
    where: "Toronto, ON",
    points: [
      "Created and updated 60+ technical documents and operating procedures for tissue production lines.",
      "Built Word and Excel templates for production machines, bringing each machine's documentation fully up to date in under 30 minutes.",
      "Migrated engineering records from legacy storage to a new SharePoint site, saving the team time finding and sharing documents.",
    ],
  },
  {
    org: "K-Electech",
    role: "Electrical Engineer Intern",
    when: "Aug 2023 to Feb 2024",
    where: "Toronto, ON",
    points: [
      "Installed electrical equipment on active job sites, working from schematics and technical documents.",
      "Diagnosed and fixed wiring and hardware interface problems on site.",
    ],
  },
];
