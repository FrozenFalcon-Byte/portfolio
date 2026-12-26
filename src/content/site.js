/* Everything the site says. Components read from here and stay about layout and motion. */

export const NAV = [
  {
    path: "/work",
    label: "Work"
  },
  {
    path: "/industry",
    label: "Industry"
  },
  {
    path: "/about",
    label: "About"
  }
];

export const PERSON = {
  first: "Ajinkya",
  last: "Chavan",
  role: "AI/ML intern",
  email: "frozenfalcon8494@gmail.com",
  where: "Pune, India",
  city: "Pune",
  status: "Open to AI/ML roles, 2027"
};

export const SOCIALS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ajinkyachavan4829/"
  },
  {
    label: "GitHub",
    href: "https://github.com/FrozenFalcon-Byte"
  },
  {
    label: "Résumé",
    href: "/resume.pdf"
  }
];

export const HERO = {
  headline: "AI engineer who makes sense",
  lead: "I build multi-agent systems, retrieval pipelines and the full-stack apps they live in. Currently at Emerson, finishing a B.Tech in AI & ML in Pune.",
  cta: "See the work"
};

export const SUMMARY = {
  kicker: "What you’ll find below",
  title: [
    "Agents, end",
    "to end"
  ],
  body: [
    "I like owning the whole path: the prompt, the graph that checks itself, the API that serves it and the interface a real person touches. Most of what I build is about making a model’s answer something you can trust, with the SQL, the citation or the trace right next to it.",
    "Below: what I’m doing at Emerson right now, three builds I’m proudest of, the stack I reach for, and a few ways to ask about me, including your own AI."
  ]
};

export const ROOMS = [
  {
    letter: "a",
    title: "Agent systems",
    line: "LangGraph agents that check each other and retry inside the run.",
    aside: "Four agents around one table"
  },
  {
    letter: "j",
    title: "Retrieval & RAG",
    line: "Hybrid search that answers with citations, every claim traced back.",
    aside: "A library that cites its shelf"
  },
  {
    letter: "i",
    title: "MCP servers",
    line: "Tools an agent can call safely: typed, tested and permissioned.",
    aside: "Plugs that fit, and a human with the stamp"
  },
  {
    letter: "n",
    title: "Full-stack apps",
    line: "React on FastAPI and Postgres, with real auth and real tests.",
    aside: "Every desk has a screen on it"
  },
  {
    letter: "k",
    title: "Cloud & DevOps",
    line: "Containers, CI and cloud deploys, so it runs the same everywhere.",
    aside: "Racks out back"
  },
  {
    letter: "y",
    title: "ML research",
    line: "Uncertainty in LLMs, published at IEEE ICICIS 2026.",
    aside: "Climb the chart"
  },
  {
    letter: "a",
    title: "Say hello",
    line: "The last room has a desk, a laptop and a letterbox. Post something through it.",
    aside: "Flag goes up when you write"
  }
];

export const EMERSON = {
  kicker: "Now · Emerson",
  title: "Built to answer",
  role: "PMO AI/ML Intern · Dec 2025 – now",
  lead: "At Emerson’s PMO in Pune I build agent systems people use every day: a LangGraph command centre that replaced two drifting reporting codebases, and an S&OP agent that turns planners’ questions into validated SQL.",
  systems: [
    {
      name: "PMO Command Centre",
      sub: "POR / PPR reporting",
      text: "One LangGraph graph serves both reporting products. Extraction and SQL agents do one job each, a validator can send work back, and new reports plug in from config."
    },
    {
      name: "S&OP Agent",
      sub: "Sales & Operations Planning",
      text: "Plain-English planning questions become a typed intent, then SQL that is checked at the syntax-tree level before it runs, streamed back with forecasts from TimeGPT."
    }
  ],
  learnt: [
    [
      "Failure is a state",
      "Retries live inside the graph as a node, so a bad generation is corrected in the run instead of thrown."
    ],
    [
      "Structure before prose",
      "Reduce a question to typed intent first. Everything downstream becomes testable."
    ],
    [
      "Check before you run",
      "Generated SQL is parsed and validated before it touches a database. Every time."
    ]
  ]
};

export const INDUSTRY = [
  {
    id: "emerson",
    org: "Emerson",
    role: "PMO AI/ML Intern",
    when: "Dec 2025 – now",
    where: "Pune",
    lead: "Two agent systems inside the Project Management Office, both in daily use.",
    points: [
      "PMO Command Centre: rebuilt two drifting POR/PPR reporting codebases as one configurable LangGraph graph. Each module declares what it needs in config and the loader assembles the graph at runtime.",
      "Dedicated Extraction and SQL agents on Azure OpenAI over Azure SQL, with a validator that can route bad results back for a retry inside the run.",
      "S&OP Agent: guardrail, typed intent, planner, SQL generation, AST validation with sqlglot, then execution on Azure PostgreSQL. Answers stream to React over server-sent events.",
      "Demand and resource forecasting on TimeGPT, benchmarked against SARIMA and SARIMAX baselines rather than adopted on faith."
    ],
    stack: [
      "LangGraph",
      "Azure OpenAI",
      "FastAPI",
      "Azure SQL",
      "Azure PostgreSQL",
      "sqlglot",
      "TimeGPT",
      "React",
      "SSE"
    ]
  },
  {
    id: "simplesight",
    org: "SimpleSight Solutions",
    role: "Full-stack Developer",
    when: "Nov 2025",
    where: "Remote",
    lead: "The billing surface a small business touches every day, with the tenancy underneath done properly.",
    points: [
      "Role-based access control for tenant isolation across every table.",
      "Real-time dashboard analytics on PostgreSQL aggregations.",
      "Automated PDF invoices and receipts, ledger updates and the email pipeline behind them."
    ],
    stack: [
      "React",
      "Supabase",
      "PostgreSQL"
    ]
  },
  {
    id: "tcs",
    org: "TCS",
    role: "Industry Project · LLM Fine-Tuning Web Studio",
    when: "Feb 2026 – May 2026",
    where: "Pune",
    lead: "A full-stack studio for fine-tuning LLMs end to end: bring a dataset, train a LoRA adapter, evaluate it, chat with it, ship it.",
    points: [
      "Built the platform on FastAPI, PyTorch and Hugging Face PEFT/LoRA, with dataset validation before any training starts.",
      "LoRA training streams live progress to the browser over server-sent events, next to a chat playground for trying the model.",
      "Added ROUGE-L and BERTScore evaluation, and export as an adapter or a merged-model ZIP, with GGUF conversion via llama.cpp and publishing to the Hugging Face Hub.",
      "Built the React dashboard for model setup, dataset upload, training, evaluation and export, with live status throughout."
    ],
    stack: [
      "FastAPI",
      "PyTorch",
      "Hugging Face PEFT",
      "LoRA",
      "React",
      "SSE",
      "ROUGE-L",
      "BERTScore",
      "llama.cpp"
    ]
  }
];

export const PROJECTS = [
  {
    id: "finmcp",
    n: "01",
    title: "FinMCP",
    kind: "Model Context Protocol platform",
    meta: "Full-stack · live demo",
    img: "/work/finmcp.webp",
    desc: "A personal finance platform whose business logic is an MCP server. The web app, Claude Desktop and the in-app agent are all clients of the same ledger.",
    lead: "Most AI features are bolted onto a finished product. FinMCP inverts that: the ledger, the rules and every operation on them live in an MCP server, and the web app is simply the first client to connect. Claude Desktop, Claude Code and Cursor are the others, and none of them gets a weaker version of the app.",
    details: [
      "Built the whole feature set as 34 MCP tools, 13 resources and 4 prompts, so every client — browser, in-app assistant, Claude Desktop, Claude Code, Cursor — gets identical capability with no duplicated logic.",
      "Used the protocol properly rather than just its tool calls: elicitation asks the user to confirm low-confidence categories and deletes, sampling categorises unknown merchants without the server ever holding an API key, roots sandboxes file imports, and resource subscriptions refresh every other client the moment one of them writes.",
      "Pushed multi-tenant isolation into Postgres row-level security — every request runs as the caller’s account, so no tool can reach another account’s rows — and stamped each write with the client that made it, which surfaces in the app as an audit trail.",
      "Wrote the finance logic as server services: deduplicated statement, receipt and SMS imports, a categoriser that learns from corrections, budgets projected to month-end, automatic subscription and recurring-bill detection, EMI tracking, savings goals, month-over-month trend reports and guarded read-only SQL.",
      "Built a streaming chat assistant that calls the MCP tools and shows each call as it happens, including logged-out live demos.",
      "Built the front end for touch as well as desktop: a page that visualises the MCP architecture with live message traces, a drag-pinch-rotate photo cropper, animated charts, and layouts that hold from a 320px phone upward.",
      "Added passkey and password sign-in on Supabase Auth, per-client API tokens for external AI clients, response caching and parallel queries against the cross-region database, behind 220+ pytest tests."
    ],
    tech: [
      "MCP",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Supabase",
      "React 19",
      "TypeScript",
      "Motion",
      "Vercel",
      "Render"
    ],
    links: [
      {
        label: "Live app",
        href: "https://fin-mcp-eight.vercel.app/"
      }
    ]
  },
  {
    id: "trailhead",
    n: "02",
    title: "Trailhead",
    kind: "AI codebase onboarding",
    meta: "Full-stack · live demo",
    img: "/work/trailhead.webp",
    desc: "Point it at any public GitHub repository and it finds you a way in — cited answers, reading tours, and the issues worth a first contribution.",
    lead: "Joining a codebase is mostly navigation, not programming. Trailhead reads a repository the way a patient colleague would: it answers questions with the commit, pull request or discussion behind each claim, plans a step-by-step reading order for whatever you are trying to do, and ranks the open issues that suit a newcomer.",
    details: [
      "Built an ingestion pipeline that parses code into files, symbols and import graphs, then links commits, pull requests and issues to the files they touch.",
      "Kept the security posture explicit: repository code is only ever read, never executed, and secrets are redacted before any text reaches a model.",
      "Designed a hybrid AI setup — a structured decision engine makes the routing, navigation and ranking calls and the LLM only writes the prose, so every answer traces back to the step that produced it.",
      "Wrote 130+ tests plus an evaluation harness covering prompt injection and “why was this built this way” questions.",
      "Built the app in React 19 and Vite with Supabase auth (GitHub, Google, email, passkeys): an interactive repository map, a code viewer, a symbol outline and line-range links back to GitHub.",
      "Added real-time phone pairing over Supabase Realtime, turning a phone into a remote for the dashboard — trackpad, scrolling, text selection, right-click and link hand-off between devices.",
      "Deployed the API on Render and the web app on Vercel with continuous deployment; onboarded repositories are snapshotted to Supabase Storage so they survive redeploys, and open tabs are offered an in-app update when a new build ships."
    ],
    tech: [
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "Supabase",
      "Groq",
      "Vercel",
      "Render"
    ],
    links: [
      {
        label: "Live app",
        href: "https://trail-head-tau.vercel.app"
      }
    ]
  },
  {
    id: "swarm",
    n: "03",
    title: "Swarm",
    kind: "Multi-agent repository maintenance",
    meta: "Agents · A2A + MCP",
    img: "/work/swarm.webp",
    desc: "Four specialised agents that triage, fix, test and review GitHub issues — and never merge anything without a human.",
    lead: "Swarm takes the least glamorous part of maintaining a repository — tests that fail at random — and gives it a crew. Four LLM agents run as separate Agent2Agent services, find the next peer by skill, and hand work along a state-machine task board with streamed progress. A human stands at the end of it, and nothing merges without them.",
    details: [
      "Built four specialised agents — Triager, Coder, Tester, Reviewer — each a separate A2A service that discovers the next peer by skill rather than by hard-coded wiring.",
      "Aimed the system at flaky tests specifically: the Tester writes its own harness, proves it catches the bug on the old code and passes on the fix, then files it in a searchable registry for later tasks.",
      "Ran every agent-generated change in a sandboxed Docker container with no network access and hard resource limits; the worker runs on GitHub Actions and is started on demand by a FastAPI hub on Render.",
      "Opened real pull requests through GitHub OAuth, with the human-gated task board as the only path to a merge.",
      "Built an LLM layer that falls back across providers — Groq, Gemini, OpenRouter, Anthropic, with optional local Ollama — and combined model verdicts with heuristics, routing low-confidence decisions to a human.",
      "Exposed the whole system twice over: as an MCP server usable from Claude and other MCP clients, and as a public A2A agent.",
      "Locked the client down with passkey (WebAuthn) sign-in and Firestore rules that stop the browser moving a task on its own.",
      "Built the dashboard in React and TypeScript: live task board, charts, notifications, scroll-driven SVG motion graphics and a custom design system, with a Firebase deploy script, GitHub Actions CI and a 65-test pytest suite."
    ],
    tech: [
      "Python",
      "FastAPI",
      "A2A",
      "MCP",
      "React 19",
      "TypeScript",
      "Firebase",
      "Docker",
      "GitHub Actions",
      "Render"
    ],
    links: [
      {
        label: "Live app",
        href: "https://swarm-4ce56.web.app"
      },
      {
        label: "GitHub",
        href: "https://github.com/FrozenFalcon-Byte/Swarm"
      }
    ]
  },
  {
    id: "risk",
    n: "04",
    title: "Construction Risk Predictor",
    kind: "Retrieval-augmented generation",
    meta: "RAG · demo",
    img: "/work/risk.webp",
    desc: "A dual-database RAG system that predicts construction violations, stop-work orders and safety risks before they land.",
    lead: "A retrieval system that knows when it does not know. Given a project it has never seen, it declines rather than inventing a plausible risk profile — which, for a safety tool, is the only acceptable failure mode.",
    details: [
      "Engineered a retrieval confidence filter on normalised vector distance, dropping into a low-confidence mode for unseen projects so the model declines rather than hallucinates.",
      "Split the schema in two — the LLM’s raw generation target and the API’s output model — so a malformed generation never breaks JSON parsing downstream.",
      "Matched backend query templates to the structural formatting of the vectorised chunks, which moved historical match accuracy sharply upward.",
      "Containerised the Python, SQLite and ChromaDB environment and hosted a demo on Hugging Face Spaces."
    ],
    tech: [
      "React",
      "FastAPI",
      "ChromaDB",
      "SQLite",
      "LangChain",
      "Gemini",
      "Docker"
    ],
    links: []
  },
  {
    id: "billing",
    n: "05",
    title: "Business Billing",
    kind: "Full-stack platform",
    meta: "SimpleSight Solutions · Nov 2025",
    img: "/work/fleet.webp",
    desc: "Invoicing, receipts, role-based access and analytics for small businesses on a single Postgres tenant model.",
    lead: "Built for SimpleSight Solutions Pvt. Ltd.: the billing surface a small business actually touches every day, with the tenancy and permission model underneath it done properly the first time.",
    details: [
      "Architected role-based access control for secure tenant isolation across every table.",
      "Built real-time dashboard analytics on complex PostgreSQL aggregations.",
      "Automated receipt and PDF invoice generation, ledger updates and the email delivery pipeline behind them."
    ],
    tech: [
      "React",
      "Supabase",
      "PostgreSQL"
    ],
    links: []
  },
  {
    id: "imageproc",
    n: "06",
    title: "Image Processor",
    kind: "Computer vision + multimodal",
    meta: "Python · Streamlit",
    img: "/work/signal.webp",
    desc: "OCR, background removal and AI summarisation of visual data, wrapped in one tool.",
    lead: "One place to take a messy image and get something structured out of it — text, a cut-out subject, or a written report on what the picture contains.",
    details: [
      "Built an automated background removal pipeline using segmentation-based computer vision.",
      "Integrated Tesseract OCR for high-accuracy extraction from dense document images.",
      "Connected multimodal LLM APIs to turn visual data into structured written reports."
    ],
    tech: [
      "Python",
      "Streamlit",
      "Tesseract"
    ],
    links: []
  },
  {
    id: "nature",
    n: "07",
    title: "Nature Scene Classifier",
    kind: "Deep learning",
    meta: "TensorFlow · 94% val",
    img: "/work/nature.webp",
    desc: "A convolutional network trained on augmented landscape data, wrapped in a live inference demo.",
    lead: "A straightforward supervised problem done carefully: the interesting work was in the augmentation, which is what stopped the network memorising a narrow set of landscapes.",
    details: [
      "Designed and trained a deep CNN reaching 94% validation accuracy.",
      "Applied heavy augmentation to stop the model overfitting a narrow landscape set.",
      "Packaged the inference engine behind an interactive Streamlit front end."
    ],
    tech: [
      "TensorFlow",
      "Keras",
      "CNN"
    ],
    links: []
  }
];

export const RECORDS = [
  {
    head: "Two agent systems, built inside Emerson’s PMO.",
    mark: "EM",
    org: "Emerson",
    role: "PMO AI/ML Intern · Dec 2025 – now",
    body: "A PMO command centre that replaced two drifting reporting codebases with one LangGraph graph, and an S&OP agent that turns planners’ plain questions into validated SQL."
  },
  {
    head: "A published paper on knowing when a model doesn’t know.",
    mark: "IEEE",
    org: "IEEE · ICICIS 2026",
    role: "Co-author, published paper",
    body: "Intrinsic Uncertainty Modeling for Pre-Output Truthfulness Control in Large Language Models. It reads a model’s own uncertainty before it commits to an answer."
  },
  {
    head: "A 9.55 CGPA, studying the thing I build with.",
    mark: "9.55",
    org: "VIIT Pune",
    role: "B.Tech CSE (AI & ML) · 2023 – 2027",
    body: "Computer Science & Engineering, specialising in AI and ML, at Vishwakarma Institute of Information Technology."
  },
  {
    head: "Two years of running the club’s tech side.",
    mark: "AI",
    org: "AIMSS Club",
    role: "Tech Lead · 2024 – 2026",
    body: "Runs the club’s AI/ML workshops, mentors the juniors and builds the club’s own ML projects."
  }
];

export const ABOUT = {
  kicker: "About",
  title: [
    "Small human,",
    "big agent energy"
  ],
  intro: [
    "I’m Ajinkya, an AI/ML engineering student in Pune. I started with models in notebooks and kept hitting the same wall: the model was the easy part. Getting it in front of a person, reliably, was the hard part. So I learned the rest of the stack.",
    "Now I build agent graphs at Emerson, write the occasional paper, run the tech side of my college’s AI club, and use side projects to find out where agents break."
  ],
  facts: [
    [
      "Based in",
      "Pune, India"
    ],
    [
      "Studying",
      "B.Tech CSE (AI & ML), VIIT, 2023 – 2027"
    ],
    [
      "CGPA",
      "9.55"
    ],
    [
      "Now",
      "PMO AI/ML Intern, Emerson"
    ],
    [
      "Looking for",
      "AI/ML engineering roles, 2027"
    ]
  ]
};

export const STORY = [
  {
    kicker: "The start",
    title: "A CS kid who wanted the demo to work",
    body: "I started with models in notebooks and kept running into the same wall: the model was the easy part. Getting it in front of a person, reliably, was the hard part. So I learned the rest of the stack."
  },
  {
    kicker: "Now",
    title: "Building agents at Emerson",
    body: "At Emerson I build agent graphs for the PMO and S&OP teams: extraction, SQL and validation agents that retry inside the run instead of throwing, with config-loaded modules so new reports plug in without touching shared code."
  },
  {
    kicker: "On the side",
    title: "Research and too many side projects",
    body: "I co-authored an IEEE paper on reading an LLM’s uncertainty before it answers, lead the tech side of the AIMSS club, and build side projects like FinMCP and Swarm to see where agents break."
  }
];

export const RULES = [
  {
    step: "Start",
    t: "Build the boring version first",
    d: "A working pipeline beats a clever diagram."
  },
  {
    step: "Show",
    t: "Every answer shows its working",
    d: "Citations, traces, the SQL. If it can’t be checked, it isn’t done."
  },
  {
    step: "Review",
    t: "Humans merge",
    d: "Agents propose; people approve anything that matters."
  },
  {
    step: "Measure",
    t: "Evals before vibes",
    d: "If I can’t measure it got better, it didn’t."
  },
  {
    step: "Hand over",
    t: "Leave it nicer than I found it",
    d: "Code, docs and the README, in that order."
  }
];

export const BADGES = [
  {
    t: "Model Context Protocol: Advanced topics",
    date: "Nov 24, 2026",
    img: "/badges/mcp-advanced-v2.png"
  },
  {
    t: "Claude Code 101",
    date: "Nov 22, 2026",
    img: "/badges/claude-code-101-v2.png"
  },
  {
    t: "Introduction to Model Context Protocol",
    date: "Nov 22, 2026",
    img: "/badges/intro-mcp-v2.png"
  },
  {
    t: "Claude 101",
    date: "Nov 22, 2026",
    img: "/badges/claude-101-v2.png"
  }
];

export const STACK = [
  {
    title: "Languages",
    items: [
      "Python",
      "Java",
      "C++",
      "JavaScript",
      "TypeScript",
      "SQL"
    ]
  },
  {
    title: "GenAI & ML",
    items: [
      "LangGraph",
      "LangChain",
      "RAG",
      "MCP",
      "A2A",
      "Azure OpenAI",
      "TimeGPT",
      "Scikit-Learn",
      "TensorFlow",
      "Keras"
    ]
  },
  {
    title: "Web",
    items: [
      "React",
      "FastAPI",
      "Supabase",
      "PostgreSQL",
      "Streamlit"
    ]
  },
  {
    title: "Cloud",
    items: [
      "Azure",
      "Azure AI",
      "App Service",
      "AWS S3",
      "AWS EC2",
      "Vercel",
      "Render",
      "Firebase"
    ]
  },
  {
    title: "Tooling",
    items: [
      "Git",
      "GitHub Actions",
      "Docker",
      "Hugging Face"
    ]
  }
];

export const FAQ = [
  {
    q: "Are you open to full-time roles?",
    a: "Yes. I graduate in 2027 and I’m looking for AI/ML engineering roles where agents meet real users. Internships and freelance builds are welcome too."
  },
  {
    q: "What do you actually build?",
    a: "Agent graphs, retrieval pipelines and the full-stack apps they live in. I like owning the whole path, from the prompt to the deploy."
  },
  {
    q: "What do you build at Emerson?",
    a: "Two agent systems: one for PMO reporting and one that answers S&OP planning questions with validated SQL."
  },
  {
    q: "Can I see the code?",
    a: "Most of it is on GitHub, and the live projects are linked from each case on the Work page."
  },
  {
    q: "What’s the fastest way to reach you?",
    a: "Email. Hit “Let’s talk” anywhere on the site and the address is right there."
  }
];

export const ASK_AI = {
  title: "Ask your own AI",
  text: "Open your assistant with my résumé and this site already in context, then ask it whatever you’d ask me."
};

export const AGENT_PROMPT = "I'm looking at Ajinkya Chavan's portfolio (https://ajinkya-chavan.vercel.app). Here is his context; use it to answer my questions about him, and be honest about what it does not cover.\n\nAjinkya Chavan, Pune, India. B.Tech CSE (AI & ML) at Vishwakarma Institute of Information Technology, 2023-2027, CGPA 9.55. Email: frozenfalcon8494@gmail.com. GitHub: github.com/FrozenFalcon-Byte. LinkedIn: linkedin.com/in/ajinkyachavan4829.\n\nExperience: PMO AI/ML Intern at Emerson (Dec 2025-now): built the PMO Command Centre (one LangGraph graph replacing two POR/PPR reporting codebases; extraction, SQL and validator agents with in-graph retries; config-loaded modules; Azure OpenAI, Azure SQL) and the S&OP Agent (natural language to AST-validated SQL on Azure PostgreSQL, streamed over SSE, TimeGPT forecasts benchmarked against SARIMA). Industry project with TCS (Feb-May 2026): LLM Fine-Tuning Web Studio, a FastAPI + PyTorch + Hugging Face PEFT/LoRA platform with dataset validation, live SSE training progress, a chat playground, ROUGE-L/BERTScore evaluation, and export to adapters, merged models, GGUF (llama.cpp) or the Hugging Face Hub. Full-stack developer for SimpleSight Solutions (business billing platform: RBAC tenant isolation, Postgres analytics, PDF invoices). Tech Lead, AIMSS club (2024-2026). Co-author, IEEE ICICIS 2026 paper on intrinsic uncertainty modelling for pre-output truthfulness control in LLMs.\n\nProjects: Swarm (four A2A agents triage, fix, test and review flaky tests; sandboxed Docker; humans merge; also an MCP server). FinMCP (personal finance platform whose business logic is an MCP server with 34 tools; Postgres row-level security; elicitation and sampling). Trailhead (onboards you to any GitHub repo with cited answers, reading tours and good first issues). Also a construction-risk RAG predictor, an image processor and a CNN scene classifier.\n\nSkills: Python, TypeScript, SQL, LangGraph, LangChain, RAG, MCP, A2A, Azure OpenAI, FastAPI, React, PostgreSQL, Supabase, Docker, Azure, Vercel. Anthropic Academy badges: Claude 101, Claude Code 101, Intro to MCP, MCP Advanced.\n\nStart by giving me a two-line summary of who he is and what he'd be good at.";

export const CONTACT = {
  title: "Let’s talk",
  lead: "Open to AI/ML engineering roles for 2027, internships and agent problems that need building. Email is the fastest way to reach me."
};

export const WORK_INTRO = "Agent platforms, retrieval systems, full-stack apps and a couple of classic ML builds. Each case says what the problem was and exactly what I built.";

export const INDUSTRY_INTRO = "Emerson, SimpleSight Solutions and TCS: what I built and what it taught me.";
