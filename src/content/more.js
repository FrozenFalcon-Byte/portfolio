/* The v1 sections and pages, carried into v2: the Emerson systems, the
   pipeline game, the assistant, the story, the workshop and settings.
   Copy lives here so the components stay about layout and motion. */

/* ---------- Emerson: the two systems, as pipelines ---------- */
export const SYSTEMS = [
  {
    id: 'por',
    name: 'PMO Command Centre',
    sub: 'POR / PPR reporting',
    tone: 'violet',
    lead: 'Two reporting codebases, drifting apart with every change, replaced by one agent graph that serves both.',
    loop: [4, 2],
    stages: [
      { t: 'Intake', c: 'A reporting request comes in. POR or PPR, it is the same door now.' },
      { t: 'Extract', c: 'A dedicated Extraction agent turns the source documents into structure.' },
      { t: 'SQL', c: 'A dedicated SQL agent answers against Azure SQL, on Azure OpenAI.' },
      { t: 'Validate', c: 'Every result is checked before it is allowed any further.' },
      { t: 'Retry', c: 'A bad result loops back and is corrected inside the run, never thrown.' },
      { t: 'Report', c: 'Modules load from config, so a new report plugs in without touching shared agent code.' },
    ],
  },
  {
    id: 'snop',
    name: 'S&OP Agent',
    sub: 'Sales & Operations Planning',
    tone: 'lime',
    lead: 'Planners were hand-writing SQL for the same questions. Now they ask in plain language and get the working with the number.',
    loop: null,
    stages: [
      { t: 'Guardrail', c: 'Off-topic and unsafe questions stop at the door.' },
      { t: 'Intent', c: 'The question is reduced to a typed intent before any SQL exists.' },
      { t: 'Plan', c: 'The intent becomes a plan over the planning data.' },
      { t: 'Generate', c: 'The LangGraph pipeline writes SQL for Azure PostgreSQL.' },
      { t: 'Validate', c: 'The query is checked at the level of its syntax tree before it can run.' },
      { t: 'Execute', c: 'Only validated SQL ever touches the database.' },
      { t: 'Stream', c: 'Answers stream to React over server-sent events, with TimeGPT forecasts benchmarked against SARIMA.' },
    ],
  },
];

/* ---------- /experience: the architecture, chapter by chapter ----------
   Each diagram is a few nodes on a board and the edges between them.
   A note lights the nodes it names in `hl`. */
export const FOOTPRINT = [
  'LangGraph', 'LangChain', 'Azure OpenAI', 'FastAPI', 'Server-sent events', 'Azure SQL',
  'Azure PostgreSQL', 'sqlglot', 'TimeGPT', 'React', 'TypeScript', 'Azure App Service',
];

export const CHAPTERS = [
  {
    id: 'por',
    n: '01',
    tone: 'violet',
    name: 'PMO Command Centre',
    sub: 'POR / PPR · one agent graph serving two reporting products',
    lead: 'Two reporting products had grown two codebases that did nearly the same thing. Rebuilding them as one configurable graph removed the duplication without flattening the differences between them.',
    board: { w: 760, h: 440 },
    nodes: [
      { id: 'Intake', x: 70, y: 220 },
      { id: 'Config-driven loader', x: 230, y: 220 },
      { id: 'POR module', x: 380, y: 100 },
      { id: 'PPR module', x: 380, y: 340 },
      { id: 'Extraction agent', x: 545, y: 100 },
      { id: 'SQL agent', x: 545, y: 340 },
      { id: 'Validator', x: 690, y: 220 },
      { id: 'Report', x: 690, y: 400 },
    ],
    edges: [
      ['Intake', 'Config-driven loader'], ['Config-driven loader', 'POR module'], ['Config-driven loader', 'PPR module'],
      ['POR module', 'Extraction agent'], ['PPR module', 'SQL agent'], ['Extraction agent', 'Validator'],
      ['SQL agent', 'Validator'], ['Validator', 'Report'],
      ['Validator', 'SQL agent', 'retry'],
    ],
    notes: [
      { k: 'One graph, two products', hl: ['POR module', 'PPR module', 'Config-driven loader'], v: 'Each reporting module declares what it needs in configuration and the loader assembles the graph at runtime. The shared agent code has no branch for either product, which is what stopped the two from drifting apart.' },
      { k: 'Agents with one job each', hl: ['Extraction agent', 'SQL agent'], v: 'Extraction turns documents into structure. The SQL agent answers against the warehouse. Neither carries the other’s failure modes, so either can be replaced without touching the rest of the graph.' },
      { k: 'Failure is a state, not an exception', hl: ['Validator', 'SQL agent'], v: 'The validator is allowed to send work back. Because the retry loop is a node rather than a try/except, a bad generation is corrected inside the run instead of surfacing as an error.' },
    ],
  },
  {
    id: 'snop',
    n: '02',
    tone: 'lime',
    name: 'S&OP Agent',
    sub: 'Sales & Operations Planning · natural language to validated SQL',
    lead: 'A planning question in plain English, turned into a query that has been checked before it runs, and answered with the reasoning attached rather than a bare number.',
    board: { w: 760, h: 440 },
    nodes: [
      { id: 'Guardrail', x: 75, y: 220 },
      { id: 'Intent', x: 205, y: 220 },
      { id: 'Router', x: 335, y: 220 },
      { id: 'Planner', x: 335, y: 80 },
      { id: 'Orchestrator', x: 520, y: 80 },
      { id: 'SQL gen', x: 490, y: 220 },
      { id: 'AST check', x: 660, y: 220 },
      { id: 'Output agent', x: 640, y: 370 },
      { id: 'Stream', x: 450, y: 370 },
    ],
    edges: [
      ['Guardrail', 'Intent'], ['Intent', 'Router'], ['Router', 'Planner'], ['Planner', 'Orchestrator'],
      ['Router', 'SQL gen'], ['SQL gen', 'AST check'], ['AST check', 'Output agent'],
      ['Orchestrator', 'Output agent'], ['Output agent', 'Stream'],
    ],
    notes: [
      { k: 'Intent before SQL', hl: ['Intent', 'Router'], v: 'The question is reduced to a typed intent before any query exists. Everything downstream operates on that structure, which is what makes the rest of the graph deterministic enough to test.' },
      { k: 'Checked before it runs', hl: ['SQL gen', 'AST check'], v: 'Generation and execution are separate stages with a parser between them. The query is validated at the level of its syntax tree, so structural faults are caught before the database is ever touched.' },
      { k: 'Streamed, not awaited', hl: ['Output agent', 'Stream'], v: 'Answers arrive over server-sent events as they are produced, so a long-running stage reads as progress in the interface rather than as a spinner.' },
      { k: 'Forecasting beside retrieval', hl: ['Orchestrator', 'Planner'], v: 'Demand and resource forecasting run on TimeGPT, benchmarked against classical SARIMA and SARIMAX baselines rather than adopted on faith.' },
    ],
  },
];

/* ---------- Pair: put the pipeline in order ---------- */
export const PAIR_STEPS = [
  { k: 'Prompt', s: 'Reads the question' },
  { k: 'Retrieve', s: 'Finds the passages' },
  { k: 'Reason', s: 'Writes the answer' },
  { k: 'Check', s: 'Cites, or refuses' },
];
export const PAIR_START = [3, 0, 2, 1];
export const PAIR_QUESTION = 'What is he building at Emerson?';

/* Walk the order the way the agent would and say what each step did. */
export const simulate = (order) => {
  let q = false; let ctx = false; let ans = null; let checkedAt = -1; let reasonAt = -1;
  const steps = order.map((id, p) => {
    if (id === 0) { q = true; return { id, tone: 'ok', text: 'Read the question.' }; }
    if (id === 1) {
      if (!q) return { id, tone: 'bad', text: 'Searched with no question. Came back empty.' };
      ctx = true; return { id, tone: 'ok', text: 'Found 3 passages on the Emerson work.' };
    }
    if (id === 2) {
      reasonAt = p;
      if (!q) return { id, tone: 'bad', text: 'No question yet. Wrote nothing useful.' };
      if (!ctx) { ans = 'memory'; return { id, tone: 'warn', text: 'Nothing retrieved, so it wrote from memory.' }; }
      ans = 'good'; return { id, tone: 'ok', text: 'Wrote the answer from those passages.' };
    }
    checkedAt = p;
    if (!ans) return { id, tone: 'bad', text: 'Nothing to check yet. Waved it through.' };
    if (ans === 'memory') return { id, tone: 'warn', text: 'No sources behind it. Blocked.' };
    return { id, tone: 'ok', text: 'Every claim has a source. Cleared.' };
  });
  const after = checkedAt > reasonAt;
  let verdict;
  if (!ans) verdict = { tone: 'bad', t: 'Nothing worth saying', b: 'Reason ran before there was a question to answer.' };
  else if (ans === 'good' && after) verdict = { tone: 'ok', t: 'Answered, with 3 sources', b: 'The PMO Command Centre: two agent systems in production at Emerson.' };
  else if (ans === 'good') verdict = { tone: 'bad', t: 'Shipped without a check', b: 'Right this time, by luck. Nothing made sure of it.' };
  else if (after) verdict = { tone: 'warn', t: 'Refused, nothing to cite', b: 'Check caught an answer written from memory.' };
  else verdict = { tone: 'bad', t: 'Made it up, and shipped it', b: 'Reasoned from memory with nothing checking it.' };
  return { steps, verdict };
};

export const PAIR_REMARK = {
  ok: ['Clean run. Sources and all.', 'That is the one.', 'Same answer, still right.'],
  warn: ['Check saved you there.', 'Close. Retrieve goes before Reason.', 'Caught, not shipped. Good.'],
  bad: ['Oof. That one shipped wrong.', 'Try Prompt, Retrieve, Reason, Check.', 'Bold. Wrong, but bold.'],
};

/* ---------- Ask: the assistant ---------- */
export const ASK = {
  intro: 'Ask me about Ajinkya: what he is building at Emerson, how Swarm keeps a human in the loop, why FinMCP is an MCP server first. I answer from this site and show you what I used.',
  suggested: ['What is he building at Emerson?', 'Explain FinMCP in one paragraph.', 'What does Swarm actually do?', 'How do I get in touch?'],
  how: [
    { k: 'Retrieve', v: 'Your question is embedded and ranked against every passage behind this site.' },
    { k: 'Ground', v: 'Only the top matches reach the model, told to use nothing else.' },
    { k: 'Cite', v: 'The passages it leaned on land under the answer, or it says it has none.' },
  ],
};

/* ---------- /story: the reel, panel by panel ---------- */
export const STORY = [
  { kicker: 'The start', tone: 'violet', art: 'face',
    title: ['A lecture hall', 'in Pune'],
    lines: ['Somewhere between a lecture hall in Pune and a production server, a small round mark goes looking for hard problems.', 'It belongs to Ajinkya. He builds agents, retrieval and the interfaces around them.'] },
  { kicker: 'Lesson one', tone: 'ink', art: 'paper',
    title: ['Easy to call,', 'hard to trust'],
    lines: ['First lesson: a model is easy to call and hard to trust.', 'So everything he builds checks its own work before anyone else has to.'],
    chips: ['Answer', 'Check', 'Retry', 'Ship'] },
  { kicker: 'Emerson · PMO', tone: 'violet', art: 'graph',
    title: ['The report', 'writes itself'],
    lines: ['Two agent systems run in production at Emerson. This one writes the PMO’s reports.', 'When a check fails, the run goes back, fixes the query and carries on.'],
    chips: ['Intake', 'Extract', 'SQL', 'Validate', 'Report'] },
  { kicker: 'Emerson · S&OP', tone: 'lime', art: 'search',
    title: ['Plain words in,', 'checked SQL out'],
    lines: ['Planners used to hand-write SQL for the same questions every week.', 'Now they ask in plain words. The query is checked at its syntax tree before it can touch the database.'],
    quote: 'Where will we fall short of plan next quarter, and why?' },
  { kicker: 'Swarm', tone: 'cyan', art: 'plug',
    title: ['Four agents,', 'one human'],
    lines: ['Swarm: four agents fix a flaky test between them, each with one job.', 'A pull request is opened. Only a human merges it.'],
    chips: ['Triager', 'Coder', 'Tester', 'Reviewer', 'Human'] },
  { kicker: 'Risk predictor', tone: 'pink', art: 'search',
    title: ['Knowing when', 'it doesn’t know'],
    lines: ['Retrieval that knows when it doesn’t know.', 'The construction-risk predictor declines on a project it has never seen, rather than inventing a plausible risk profile. For a safety tool, that is the only acceptable failure.'],
    quote: 'Risk profile for project 7Q? Nothing like it has been built here before.' },
  { kicker: 'The toolbox', tone: 'violet', art: 'window',
    title: ['Five drawers', 'deep'],
    lines: ['Everything he builds comes out of one toolbox, five drawers deep.', 'Three things come out of it most: agents, retrieval, and the screens people use them through.'],
    chips: ['Languages', 'GenAI & ML', 'Web', 'Cloud', 'Tooling'] },
  { kicker: 'Every floor', tone: 'ink', art: 'rocket',
    title: ['One question,', 'every floor'],
    lines: ['One question, through every floor of one build: React, FastAPI, LangGraph, retrieval, Postgres.', 'He built every floor himself, from the page you type into down to the database.'],
    chips: ['Interface', 'API', 'Agent', 'Retrieval', 'Data'] },
  { kicker: 'On the record', tone: 'lime', art: 'paper',
    title: ['Kept on', 'the side'],
    lines: ['On the record, too. Kept while building on the side.', 'B.Tech CSE (AI/ML) at VIIT Pune, class of 2027, and a published paper on pre-output truthfulness control in LLMs.'],
    chips: ['9.55 CGPA', 'IEEE ICICIS 2026', 'AIMSS Tech Lead'] },
  { kicker: 'To be continued', tone: 'violet', art: 'face',
    title: ['An empty lot', 'at the end'],
    lines: ['Seven builds stand on the street so far.', 'There is an empty lot at the end of it.'],
    end: true },
];

/* ---------- /lab: every build as a building, floor by floor ----------
   Floors are listed bottom up. A site with several towers lists them
   left to right. */
export const LAB = [
  { id: 'finmcp', towers: [['Postgres · row-level security', 'MCP server · 34 tools', 'Web app + in-app agent', 'Claude Desktop · Code · Cursor']] },
  { id: 'trailhead', towers: [['Any public GitHub repo', 'Snapshot + index', 'Cited answers', 'Reading tours · first issues']] },
  { id: 'swarm', towers: [['Triager'], ['Coder'], ['Tester'], ['Reviewer'], ['A human merges']] },
  { id: 'risk', towers: [['SQLite records'], ['ChromaDB vectors'], ['Confidence filter', 'Gemini answer']] },
  { id: 'billing', towers: [['Postgres tenant model', 'Roles + access', 'Invoices + receipts', 'Analytics']] },
  { id: 'imageproc', towers: [['OCR · Tesseract'], ['Background removal'], ['AI summary']] },
  { id: 'nature', towers: [['Augmented data', 'Conv', 'Conv', 'Pool', 'Dense', 'Live inference · 94% val']] },
];

/* ---------- /settings ---------- */
export const SETTINGS = [
  { k: 'motion', label: 'Motion', help: 'How much the site moves.', options: { full: 'Full', calm: 'Calm', still: 'Still' },
    effect: { full: 'Every animation plays at its designed pace.', calm: 'Animations still play, at nearly twice the speed.', still: 'Animations jump straight to their end states.' } },
  { k: 'smooth', label: 'Smooth scroll', help: 'Eased wheel scrolling.', options: { on: 'On', off: 'Off' },
    effect: { on: 'Lenis smooths the wheel.', off: 'Native wheel scrolling, no smoothing.' } },
  { k: 'loader', label: 'Loader', help: 'The aj that writes itself on a reload.', options: { always: 'Always', once: 'Once a visit', never: 'Never' },
    effect: { always: 'Every reload plays the loader.', once: 'Only the first page of a visit plays it.', never: 'Reloads skip straight to the page.' } },
  { k: 'cursor', label: 'Cursor', help: 'The drawn violet pointer.', options: { drawn: 'Drawn', system: 'System' },
    effect: { drawn: 'The drawn cursor is back.', system: 'Your own pointer, untouched.' } },
  { k: 'answer', label: 'Answers', help: 'How long the assistant talks.', options: { brief: 'Brief', detailed: 'Detailed' },
    effect: { brief: 'Answers run two to four sentences.', detailed: 'Answers run up to about 150 words.' } },
  { k: 'sources', label: 'Citations', help: 'Numbers that point at the passages used.', options: { show: 'Show', hide: 'Hide' },
    effect: { show: 'Answers cite their passages.', hide: 'Answers drop the citation numbers.' } },
];
