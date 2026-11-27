/* Everything the site says, in one place. Pages read from here, so the
   copy can change without touching a component, and `PAGES` decides
   which pages exist and where they appear in the nav and footer. */

export const PERSON = {
  first: 'Ajinkya',
  last: 'Chavan',
  role: 'AI/ML engineer',
  email: 'frozenfalcon8494@gmail.com',
  where: 'Pune, India',
  city: 'Pune',
  status: 'Open to AI/ML roles, 2027',
};

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ajinkyachavan4829/' },
  { label: 'GitHub', href: 'https://github.com/FrozenFalcon-Byte' },
  { label: 'Résumé', href: '/resume.pdf' },
];

/* The page list. `nav: true` puts it in the left pill group; every page
   appears in the footer menu. Add or drop an entry and its route,
   nav pill and footer link follow. */
export const PAGES = [
  { path: '/', label: 'Home', nav: false },
  { path: '/work', label: 'Work', nav: true },
  { path: '/about', label: 'About me', nav: true },
];

export const HERO = {
  lines: ['Suspiciously', 'production ready'],
  pills: [
    { text: 'AI/ML engineer', tone: 'violet', tilt: -6, x: '13%', y: '23%' },
    { text: 'Agents in production', tone: 'ink', tilt: 4, x: '71%', y: '14%' },
    { text: 'No demo-ware', tone: 'lime', tilt: 7, x: '76%', y: '47%' },
  ],
  sign: ['AI/ML'],
};

export const MARQUEE = ['Agents that actually work', 'Good looks included', 'Make it make sense', 'Evals before vibes'];

export const ABOUT = {
  label: 'A bit about me',
  text: 'I build production-grade generative AI: multi-agent LangGraph pipelines, retrieval systems, MCP and A2A services, and carry them all the way to a full-stack app on FastAPI and React, deployed on Azure. Right now I do that at Emerson, while finishing a B.Tech in AI and ML.',
  pills: [
    { text: 'Professional overthinker', tone: 'violet', tilt: -8, x: '2%', y: '-14%', at: 30 },
    { text: 'Nerding out on agents', tone: 'ink', tilt: 6, x: '68%', y: '42%', at: 64 },
    { text: 'Allergic to demo-ware', tone: 'lime', tilt: -5, x: '20%', y: '96%', at: 92 },
  ],
};

/* The journey: what I do, one stop per bend of the line. Each stop says
   what the work is, the proof that I have done it, and the tools. */
export const SERVICES = [
  {
    a: 'Agent', b: 'systems', glyph: 'graph', tone: 'violet',
    what: 'LangGraph graphs where extraction, SQL and validation agents check each other and retry inside the run instead of throwing.',
    proof: 'Two agent systems in production at Emerson',
    pills: ['LangGraph', 'Multi-agent', 'MCP + A2A', 'Guardrails'],
  },
  {
    a: 'Retrieval', b: '& RAG', glyph: 'search', tone: 'lime',
    what: 'Hybrid search that answers with citations, so every claim points back at the line it came from.',
    proof: 'Trailhead and the Construction Risk Predictor',
    pills: ['Hybrid search', 'Cited answers', 'Evals', 'Azure OpenAI'],
  },
  {
    a: 'Full-stack', b: 'apps', glyph: 'window', tone: 'cyan',
    what: 'React and TypeScript fronts on FastAPI and Postgres, with real auth, row-level security and tests.',
    proof: 'FinMCP: 34 MCP tools behind 220+ tests',
    pills: ['React', 'TypeScript', 'FastAPI', 'Postgres'],
  },
  {
    a: 'Cloud', b: '& DevOps', glyph: 'rocket', tone: 'pink',
    what: 'Containers, CI pipelines and cloud deploys, so what runs on my laptop runs the same everywhere else.',
    proof: 'Azure at Emerson, Docker and GitHub Actions',
    pills: ['Azure', 'Docker', 'CI/CD', 'Vercel + Render'],
  },
];

/* In place of testimonials: the people and places that have put their
   name next to mine. Real records only. */
export const RECORDS = [
  {
    kicker: 'Emerson · Dec 2025 – now',
    title: 'PMO AI/ML Intern',
    body: 'Two agent systems in production: a PMO command centre that replaced two drifting reporting codebases with one LangGraph graph, and an S&OP agent that turns planners’ plain questions into validated SQL.',
    tone: 'paper',
  },
  {
    kicker: 'IEEE · ICICIS 2026',
    title: 'Co-author, published paper',
    body: 'Intrinsic Uncertainty Modeling for Pre-Output Truthfulness Control in Large Language Models. It reads a model’s own uncertainty before it commits to an answer.',
    tone: 'lime',
  },
  {
    kicker: 'VIIT Pune · 2023 – 2027',
    title: '9.55 CGPA',
    body: 'B.Tech in Computer Science & Engineering, specialising in AI and ML, at Vishwakarma Institute of Information Technology.',
    tone: 'cyan',
  },
  {
    kicker: 'AIMSS Club · 2024 – 2026',
    title: 'Tech Lead',
    body: 'Runs the club’s AI/ML workshops, mentors the juniors and builds the club’s own ML projects.',
    tone: 'ink',
  },
];

export const FAQ = [
  { q: 'Are you open to full-time roles?', a: 'Yes. I graduate in 2027 and I’m looking for AI/ML engineering roles where agents meet real users. Internships and freelance builds are welcome too.' },
  { q: 'What do you actually build?', a: 'Agent graphs, retrieval pipelines and the full-stack apps they live in. I like owning the whole path, from the prompt to the deploy.' },
  { q: 'Do your agents run in production?', a: 'Two of them do, at Emerson: one serves PMO reporting and one answers S&OP planning questions with validated SQL.' },
  { q: 'Can I see the code?', a: 'Most of it is on GitHub, and the live projects are linked from each case on the Work page.' },
  { q: 'What’s the fastest way to reach you?', a: 'Email. Hit “Let’s talk” anywhere on the site and the address is right there.' },
];

export const STACK = [
  { title: 'Languages', items: ['Python', 'Java', 'C++', 'JavaScript', 'TypeScript', 'SQL'] },
  { title: 'GenAI & ML', items: ['LangGraph', 'LangChain', 'RAG', 'MCP', 'A2A', 'Azure OpenAI', 'TimeGPT', 'Scikit-Learn', 'TensorFlow', 'Keras'] },
  { title: 'Web', items: ['React', 'FastAPI', 'Supabase', 'PostgreSQL', 'Streamlit'] },
  { title: 'Cloud', items: ['Azure', 'Azure AI', 'App Service', 'AWS S3', 'AWS EC2', 'Vercel', 'Render', 'Firebase'] },
  { title: 'Tooling', items: ['Git', 'GitHub Actions', 'Docker', 'Hugging Face'] },
];

export const ABOUT_PAGE = {
  title: ['Small human', 'big agent energy'],
  stickers: [
    { text: 'Based in Pune', tone: 'ink', tilt: -5 },
    { text: 'Class of ’27', tone: 'lime', tilt: 6 },
    { text: 'Evals before vibes', tone: 'violet', tilt: -3 },
  ],
  story: [
    {
      kicker: 'The start',
      title: 'A CS kid who wanted the demo to work',
      body: 'I started with models in notebooks and kept running into the same wall: the model was the easy part. Getting it in front of a person, reliably, was the hard part. So I learned the rest of the stack.',
    },
    {
      kicker: 'Now',
      title: 'Agents in production at Emerson',
      body: 'At Emerson I build agent graphs that people use every day: extraction, SQL and validation agents that retry inside the run instead of throwing, with config-loaded modules so new reports plug in without touching shared code.',
    },
    {
      kicker: 'On the side',
      title: 'Research and too many side projects',
      body: 'I co-authored an IEEE paper on reading an LLM’s uncertainty before it answers, lead the tech side of the AIMSS club, and build side projects like FinMCP and Swarm to see where agents break.',
    },
  ],
  rules: [
    { t: 'Build the boring version first', d: 'A working pipeline beats a clever diagram.' },
    { t: 'Every answer shows its working', d: 'Citations, traces, the SQL. If it can’t be checked, it isn’t done.' },
    { t: 'Humans merge', d: 'Agents propose; people approve anything that matters.' },
    { t: 'Evals before vibes', d: 'If I can’t measure it got better, it didn’t.' },
    { t: 'Leave it nicer than I found it', d: 'Code, docs and the README, in that order.' },
  ],
};

export const WORK_PAGE = {
  title: ['A few projects', 'to brag about'],
  intro: 'Agent platforms, retrieval systems, full-stack apps and a couple of classic ML builds. Each case says what the problem was and exactly what I built.',
  stickers: [
    { text: 'Built end to end', tone: 'lime', tilt: -6 },
    { text: 'Code on GitHub', tone: 'ink', tilt: 5 },
  ],
};
