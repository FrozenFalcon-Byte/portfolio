/* v3 copy. Everything a page says lives here or in site.js / projects.js,
   so the components stay about layout and motion. */

export const NAV = [
  { path: '/work', label: 'Work' },
  { path: '/industry', label: 'Industry' },
  { path: '/about', label: 'About' },
];

export const HERO = {
  a: [['Student', 'who', 'ships'], ['real', 'agents']],
  b: [['AI', '#slot', 'Engineer'], ['who', 'makes', 'sense']],
  lead: 'I build multi-agent systems, retrieval pipelines and the full-stack apps they live in. Currently at Emerson, finishing a B.Tech in AI & ML in Pune.',
  cta: 'See the work',
};

export const SUMMARY = {
  kicker: 'What you’ll find below',
  title: ['Agents, end', 'to end'],
  body: [
    'I like owning the whole path: the prompt, the graph that checks itself, the API that serves it and the interface a real person touches. Most of what I build is about making a model’s answer something you can trust, with the SQL, the citation or the trace right next to it.',
    'Below: what I’m doing at Emerson right now, three builds I’m proudest of, the stack I reach for, and a few ways to ask about me, including your own AI.',
  ],
};

export const EMERSON = {
  kicker: 'Now · Emerson',
  title: 'Built to answer',
  role: 'PMO AI/ML Intern · Dec 2025 – now',
  lead: 'At Emerson’s PMO in Pune I build agent systems people use every day: a LangGraph command centre that replaced two drifting reporting codebases, and an S&OP agent that turns planners’ questions into validated SQL.',
  systems: [
    { name: 'PMO Command Centre', sub: 'POR / PPR reporting', text: 'One LangGraph graph serves both reporting products. Extraction and SQL agents do one job each, a validator can send work back, and new reports plug in from config.' },
    { name: 'S&OP Agent', sub: 'Sales & Operations Planning', text: 'Plain-English planning questions become a typed intent, then SQL that is checked at the syntax-tree level before it runs, streamed back with forecasts from TimeGPT.' },
  ],
  learnt: [
    ['Failure is a state', 'Retries live inside the graph as a node, so a bad generation is corrected in the run instead of thrown.'],
    ['Structure before prose', 'Reduce a question to typed intent first. Everything downstream becomes testable.'],
    ['Check before you run', 'Generated SQL is parsed and validated before it touches a database. Every time.'],
  ],
};

export const SHELF = {
  kicker: 'Selected builds',
  flagships: ['swarm', 'finmcp', 'trailhead'],
  /* Book cloth colours and lettering, one per flagship. */
  books: {
    swarm: { cloth: '#0090d8', ink: '#ffffff', edge: '#f6f6f3' },
    finmcp: { cloth: '#111111', ink: '#77ccff', edge: '#f6f6f3' },
    trailhead: { cloth: '#5fbfef', ink: '#0a0a0a', edge: '#f6f6f3' },
  },
};

export const MAC = {
  kicker: 'Where it runs',
  title: 'Built on a MacBook Air',
  text: 'Every project here was written, tested and shipped from one 13-inch MacBook Air M4. Scroll to open it.',
  screen: 'finmcp',
};

export const AGENTS = {
  kicker: 'Ask your own AI',
  title: 'Don’t take my word for it',
  text: 'Open your assistant with my résumé and this site already in context, then ask it whatever you would ask me.',
};

/* The prompt handed to Claude, ChatGPT or Gemini. No phone number. */
export const AGENT_PROMPT = `I'm looking at Ajinkya Chavan's portfolio (https://ajinkya-chavan.vercel.app). Here is his context; use it to answer my questions about him, and be honest about what it does not cover.

Ajinkya Chavan, Pune, India. B.Tech CSE (AI & ML) at Vishwakarma Institute of Information Technology, 2023-2027, CGPA 9.55. Email: frozenfalcon8494@gmail.com. GitHub: github.com/FrozenFalcon-Byte. LinkedIn: linkedin.com/in/ajinkyachavan4829.

Experience: PMO AI/ML Intern at Emerson (Dec 2025-now): built the PMO Command Centre (one LangGraph graph replacing two POR/PPR reporting codebases; extraction, SQL and validator agents with in-graph retries; config-loaded modules; Azure OpenAI, Azure SQL) and the S&OP Agent (natural language to AST-validated SQL on Azure PostgreSQL, streamed over SSE, TimeGPT forecasts benchmarked against SARIMA). Industry project with TCS (Feb-May 2026): LLM Fine-Tuning Web Studio, a FastAPI + PyTorch + Hugging Face PEFT/LoRA platform with dataset validation, live SSE training progress, a chat playground, ROUGE-L/BERTScore evaluation, and export to adapters, merged models, GGUF (llama.cpp) or the Hugging Face Hub. Full-stack developer for SimpleSight Solutions (business billing platform: RBAC tenant isolation, Postgres analytics, PDF invoices). Tech Lead, AIMSS club (2024-2026). Co-author, IEEE ICICIS 2026 paper on intrinsic uncertainty modelling for pre-output truthfulness control in LLMs.

Projects: Swarm (four A2A agents triage, fix, test and review flaky tests; sandboxed Docker; humans merge; also an MCP server). FinMCP (personal finance platform whose business logic is an MCP server with 34 tools; Postgres row-level security; elicitation and sampling). Trailhead (onboards you to any GitHub repo with cited answers, reading tours and good first issues). Also a construction-risk RAG predictor, an image processor and a CNN scene classifier.

Skills: Python, TypeScript, SQL, LangGraph, LangChain, RAG, MCP, A2A, Azure OpenAI, FastAPI, React, PostgreSQL, Supabase, Docker, Azure, Vercel. Anthropic Academy badges: Claude 101, Claude Code 101, Intro to MCP, MCP Advanced.

Start by giving me a two-line summary of who he is and what he'd be good at.`;

export const INDUSTRY = [
  {
    id: 'emerson',
    org: 'Emerson',
    role: 'PMO AI/ML Intern',
    when: 'Dec 2025 – now',
    where: 'Pune',
    lead: 'Two agent systems inside the Project Management Office, both in daily use.',
    points: [
      'PMO Command Centre: rebuilt two drifting POR/PPR reporting codebases as one configurable LangGraph graph. Each module declares what it needs in config and the loader assembles the graph at runtime.',
      'Dedicated Extraction and SQL agents on Azure OpenAI over Azure SQL, with a validator that can route bad results back for a retry inside the run.',
      'S&OP Agent: guardrail, typed intent, planner, SQL generation, AST validation with sqlglot, then execution on Azure PostgreSQL. Answers stream to React over server-sent events.',
      'Demand and resource forecasting on TimeGPT, benchmarked against SARIMA and SARIMAX baselines rather than adopted on faith.',
    ],
    stack: ['LangGraph', 'Azure OpenAI', 'FastAPI', 'Azure SQL', 'Azure PostgreSQL', 'sqlglot', 'TimeGPT', 'React', 'SSE'],
  },
  {
    id: 'simplesight',
    org: 'SimpleSight Solutions',
    role: 'Full-stack Developer',
    when: 'Nov 2025',
    where: 'Remote',
    lead: 'The billing surface a small business touches every day, with the tenancy underneath done properly.',
    points: [
      'Role-based access control for tenant isolation across every table.',
      'Real-time dashboard analytics on PostgreSQL aggregations.',
      'Automated PDF invoices and receipts, ledger updates and the email pipeline behind them.',
    ],
    stack: ['React', 'Supabase', 'PostgreSQL'],
  },
  {
    id: 'tcs',
    org: 'TCS',
    role: 'Industry Project · LLM Fine-Tuning Web Studio',
    when: 'Feb 2026 – May 2026',
    where: 'Pune',
    lead: 'A full-stack studio for fine-tuning LLMs end to end: bring a dataset, train a LoRA adapter, evaluate it, chat with it, ship it.',
    points: [
      'Built the platform on FastAPI, PyTorch and Hugging Face PEFT/LoRA, with dataset validation before any training starts.',
      'LoRA training streams live progress to the browser over server-sent events, next to a chat playground for trying the model.',
      'Added ROUGE-L and BERTScore evaluation, and export as an adapter or a merged-model ZIP, with GGUF conversion via llama.cpp and publishing to the Hugging Face Hub.',
      'Built the React dashboard for model setup, dataset upload, training, evaluation and export, with live status throughout.',
    ],
    stack: ['FastAPI', 'PyTorch', 'Hugging Face PEFT', 'LoRA', 'React', 'SSE', 'ROUGE-L', 'BERTScore', 'llama.cpp'],
  },
];

export const ABOUT = {
  kicker: 'About',
  title: ['Small human,', 'big agent energy'],
  intro: [
    'I’m Ajinkya, an AI/ML engineering student in Pune. I started with models in notebooks and kept hitting the same wall: the model was the easy part. Getting it in front of a person, reliably, was the hard part. So I learned the rest of the stack.',
    'Now I build agent graphs at Emerson, write the occasional paper, run the tech side of my college’s AI club, and use side projects to find out where agents break.',
  ],
  facts: [
    ['Based in', 'Pune, India'],
    ['Studying', 'B.Tech CSE (AI & ML), VIIT, 2023 – 2027'],
    ['CGPA', '9.55'],
    ['Now', 'PMO AI/ML Intern, Emerson'],
    ['Looking for', 'AI/ML engineering roles, 2027'],
  ],
};
