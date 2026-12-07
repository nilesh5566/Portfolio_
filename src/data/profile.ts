// All site content lives here. Edit text in this file; components read from it.
// Every number below comes from the project's own README / tests or the resume.

export const person = {
  name: 'Nilesh Kumar Nayak',
  short: 'Nilesh Nayak',
  githubUser: 'nilesh5566',
  leetcodeUser: 'nileshnayak656854',
  role: 'Software engineer',
  pitch:
    'Software that keeps working when things go wrong: distributed job queues, a verified GPU compiler, and LLM agents that act through permission-checked tools.',
  education: 'M.Tech Information Technology, IIIT Allahabad · Graduating May 2027 · Prayagraj, India',
  email: 'nkn33785@gmail.com',
  phone: '+91-6394169461',
  roles: ['distributed systems', 'verified compilers', 'LLM agents', 'RAG pipelines', 'real-time apps'],
  resume: '/Nilesh_Kumar_Nayak_Resume.pdf',
  resumeDrive: 'https://drive.google.com/file/d/1fI-tX6tDjeY_3f8-HebIzDRYtFC1ugA9/view',
  links: {
    github: 'https://github.com/nilesh5566',
    linkedin: 'https://linkedin.com/in/nilesh5566',
    leetcode: 'https://leetcode.com/u/nileshnayak656854/',
  },
};

export const stats: { value: number; suffix: string; label: string; decimals?: number; group?: boolean }[] = [
  { value: 1869, suffix: '', group: false, label: 'LeetCode contest rating, Knight, top 5%' },
  { value: 8000, suffix: '+', label: 'fuzzed programs through my compiler, zero mismatches' },
  { value: 17.8, suffix: '×', label: 'smaller BERT model in my distillation research', decimals: 1 },
  { value: 3, suffix: ' live', label: 'projects running in production today' },
];

export type Category = 'ai' | 'systems' | 'web' | 'data';
export const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'systems', label: 'Systems & backend' },
  { id: 'web', label: 'Full-stack & security' },
  { id: 'data', label: 'Data & ML' },
];

export type Project = {
  id: string;
  title: string;
  short: string; // label used in the 3D scene
  tag: string;
  cats: Category[];
  stack: string;
  problem: string;
  bullets: string[];
  more?: string[];
  stats: { value: string; label: string }[];
  github: string;
  live?: string;
  demo?: string; // e.g. '/demos/job-queue.mp4' (put the file in public/demos/)
  poster?: string; // optional still image shown before the video loads
};

export const projects: Project[] = [
  {
    id: 'job-queue',
    title: 'Distributed Job Queue',
    short: 'Job Queue',
    tag: 'Distributed systems',
    cats: ['systems'],
    stack: 'Java 17 · Spring Boot · Redis · Kafka · PostgreSQL · Docker Compose · Prometheus',
    problem:
      'Background work like emails and reports has to run even when workers crash or traffic spikes. I built a production-shaped queue in the spirit of Celery, BullMQ and SQS.',
    bullets: [
      'At-least-once delivery: PostgreSQL is the source of truth, Redis holds ready, delayed and processing queues.',
      'Priority dequeue and token-bucket rate limiting run inside atomic Redis Lua scripts, so workers never race.',
      'Crash recovery through leases and heartbeats: an expired lease is reaped and the job re-queued or dead-lettered.',
    ],
    more: [
      'Retries with exponential backoff and jitter; exhausted jobs go to a dead-letter queue with replay.',
      'Timeouts enforced by a watchdog; cancellation over Redis pub/sub reaches whichever worker holds the job.',
      'Idempotency keys backed by a unique index, and a semaphore-bounded thread pool per worker.',
      'Lifecycle events stream to Kafka; Prometheus metrics and a live dashboard show depth, workers and the DLQ.',
    ],
    stats: [
      { value: '4', label: 'priority levels' },
      { value: '1..N', label: 'workers, scaled live' },
      { value: 'Lua', label: 'atomic dequeue' },
    ],
    github: 'https://github.com/nilesh5566/Distributed-job-queue',
  },
  {
    id: 'kernc',
    title: 'KernC: a verified compiler for GPU kernels',
    short: 'KernC',
    tag: 'Compilers & testing',
    cats: ['systems'],
    stack: 'C++17 · Python · NVIDIA PTX · CUDA · CMake',
    problem:
      'A miscompilation produces a program that runs but computes the wrong answer. I designed Kern, a small typed GPU language, and wrote ~3,200 lines of C++17 that compile it to PTX, plus ~1,400 lines of Python that prove the compiler right.',
    bullets: [
      'Lexer, recursive-descent parser, type checker, three-address IR, optimisation passes and a PTX emitter.',
      'Reference interpreter, FileCheck-style tests and bit-for-bit CPU/GPU differential execution.',
      "The fuzzer found a crash in NVIDIA's own ptxas 12.9.86 on valid PTX, reduced to a 30-line reproducer and worked around.",
    ],
    more: [
      'Csmith-style generator with delta-debugging reduction: 8,000+ programs on Linux and Windows, zero mismatches.',
      'Mutation testing plants bugs in the compiler to measure how good the tests are.',
      'FMA contraction is opt-in so IEEE-754 results stay exact by default.',
    ],
    stats: [
      { value: '86/86', label: 'tests passing' },
      { value: '16/16', label: 'injected bugs caught' },
      { value: '−20%', label: 'executed instructions' },
    ],
    github: 'https://github.com/nilesh5566/Tiny-Compiler-That-Emits-PTX',
  },
  {
    id: 'agent',
    title: 'AI Customer Operations Agent',
    short: 'Support Agent',
    tag: 'LLM agents',
    cats: ['ai'],
    stack: 'Python · FastAPI · RAG (Qdrant) · Redis · PostgreSQL · Prometheus · Grafana · Docker',
    problem:
      "Support answers must come from a company's own documents and data, not from what a model guesses. The agent answers with citations, looks up data through permission-checked tools, opens tickets, and records every action.",
    bullets: [
      'RAG with heading-aware chunking and a relevance threshold; if nothing relevant is found, it says so.',
      'Tool calling with JSON schemas and scopes: customers only ever see their own data.',
      'Conversation memory: a sliding window in Redis, full history in PostgreSQL, rehydrated on a cache miss.',
    ],
    more: [
      'Policy guardrails in code, not the prompt: legal threats or safety words always escalate.',
      'Public vs internal documents enforced as a vector-store filter.',
      'LLM failures degrade to a safe reply; tool loops have a budget.',
      'Prometheus, Grafana, PII-redacted logs, per-turn traces and an audit log.',
    ],
    stats: [
      { value: '61', label: 'automated tests' },
      { value: '3', label: 'channels: web, API, Slack' },
      { value: 'Live', label: 'on Render' },
    ],
    github: 'https://github.com/nilesh5566/ai-support-agent',
    live: 'https://ai-support-agent-2k2k.onrender.com/',
  },
  {
    id: 'talentlaunch',
    title: 'TalentLaunch: a career platform for CS students',
    short: 'TalentLaunch',
    tag: 'AI product',
    cats: ['ai', 'web'],
    stack: 'Next.js 14 · TypeScript · MongoDB Atlas · JWT · Groq (Llama 3.3 70B) · Tailwind',
    problem:
      'Job hunting as a fresher is scattered across dozens of sites, and resumes get rejected without feedback. TalentLaunch brings finding, applying and tracking into one place.',
    bullets: [
      'Aggregates jobs from 20 free sources with de-duplication, and filters by skill, job type and company size.',
      'Llama 3.3 70B parses resumes, matches them to jobs and lists missing skills, with fallback to other providers.',
      'Student, recruiter and admin views secured with JWT and bcrypt; a Kanban board tracks applications.',
    ],
    stats: [
      { value: '20', label: 'job sources' },
      { value: '1,500+', label: 'jobs per fetch' },
      { value: '26', label: 'AI career tools' },
    ],
    github: 'https://github.com/nilesh5566/MY_JOB_REPO',
    live: 'https://jobhunter24.netlify.app/',
  },
  {
    id: 'codebase',
    title: 'Codebase Understanding Engine',
    short: 'Codebase Engine',
    tag: 'RAG & graph ML',
    cats: ['ai', 'data'],
    stack: 'Python · tree-sitter · sentence-transformers · pgvector · PyTorch · FastAPI',
    problem:
      "Keyword search can't answer plain-English questions about a large, unfamiliar codebase. This turns any public GitHub repo into a searchable knowledge base.",
    bullets: [
      'Parses Python, JavaScript, TypeScript, Java and Go with tree-sitter into a call, import and inheritance graph.',
      'RAG: 384-dim embeddings in pgvector, top-8 retrieval and GPT-4o-mini, citing the exact file and function.',
      'A 2-layer graph convolutional network in plain PyTorch, trained by contrastive link prediction, flags dead code.',
    ],
    stats: [
      { value: '5', label: 'languages parsed' },
      { value: 'Top-8', label: 'retrieval' },
      { value: '46', label: 'tests passing' },
    ],
    github: 'https://github.com/nilesh5566/Codebase-Understanding-Engine',
  },
  {
    id: 'pqc',
    title: 'Post-Quantum Secure Messaging',
    short: 'PQC Chat',
    tag: 'Security & real-time',
    cats: ['web'],
    stack: 'Next.js · Node.js · Express · Socket.io · C · WebAssembly · MongoDB',
    problem:
      'RSA and elliptic-curve encryption could be broken by a large enough quantum computer. This chat app keeps messages private even from its own server.',
    bullets: [
      'Kyber-1024 key exchange and AES-256-GCM, with a fresh session key for every message.',
      'Compiled the liboqs C library to WebAssembly, cutting key generation from about 3 s to 500 ms.',
      'Real-time WebSockets with typing indicators, read receipts, presence and an offline queue.',
    ],
    stats: [
      { value: '500 ms', label: 'key generation (from ~3 s)' },
      { value: 'Level 5', label: 'NIST security' },
      { value: 'Live', label: 'in production' },
    ],
    github: 'https://github.com/nilesh5566/pqc_Chat_App',
    live: 'https://chitchatkro.netlify.app/',
  },
  {
    id: 'analytics',
    title: 'Product Analytics & A/B Testing Platform',
    short: 'A/B Platform',
    tag: 'Analytics & ML',
    cats: ['data'],
    stack: 'Python · FastAPI · PostgreSQL (JSONB) · XGBoost · scikit-learn · Streamlit · Docker',
    problem:
      'Product teams need to know which users are leaving and whether a change truly helped. This is an analytics stack with statistically valid experiments.',
    bullets: [
      'Funnel drop-off, weekly cohort retention and DAU/WAU/MAU over a PostgreSQL JSONB event store.',
      'A/B statistics from scratch: z-tests, Wilson intervals, sample-size planning and hash-based bucketing.',
      'Churn models (logistic regression, random forest, XGBoost) and K-Means RFM segments.',
    ],
    stats: [
      { value: '0.88', label: 'churn AUC (synthetic)' },
      { value: '50K', label: 'simulated events' },
      { value: 'CI', label: 'GitHub Actions' },
    ],
    github: 'https://github.com/nilesh5566/Product-Analytics-A-B-Testing-Platform',
  },
  {
    id: 'wifi',
    title: 'Wi-Fi Deauth Attack Monitor',
    short: 'Wi-Fi Monitor',
    tag: 'Network security',
    cats: ['web', 'systems'],
    stack: 'Python · Scapy · Flask-SocketIO · scikit-learn · SQLite',
    problem:
      'Attackers can knock devices off Wi-Fi with forged deauthentication frames. This tool captures every 802.11 frame in monitor mode and spots attacks in real time.',
    bullets: [
      'Classifies live frames into 9 categories and runs 6 detection algorithms per packet, including an Isolation Forest.',
      'Alerts to a live dashboard, Telegram, email and desktop notifications; logs to SQLite and can block attacker MACs.',
    ],
    stats: [
      { value: '9', label: 'frame categories' },
      { value: '6', label: 'detection algorithms' },
      { value: '4', label: 'alert channels' },
    ],
    github: 'https://github.com/nilesh5566/Real-Time-WiFi-Attack-Monitor-Packet-Analyzer',
  },
];

export const skills: [string, string[]][] = [
  ['Languages', ['Python', 'Java', 'C++', 'C', 'TypeScript', 'JavaScript', 'SQL']],
  ['Backend & systems', ['Spring Boot', 'FastAPI', 'Node.js', 'Express', 'REST APIs', 'WebSockets', 'Redis', 'Kafka', 'PostgreSQL', 'MongoDB']],
  ['AI & LLMs', ['RAG', 'Tool calling', 'LLM agents', 'Embeddings', 'pgvector', 'Qdrant', 'Prompt engineering', 'OpenAI & Groq APIs']],
  ['Machine learning', ['PyTorch', 'Transformers', 'scikit-learn', 'XGBoost', 'Graph neural networks', 'Knowledge distillation']],
  ['DevOps & tooling', ['Docker', 'Docker Compose', 'GitHub Actions', 'Prometheus', 'Grafana', 'Linux', 'CMake', 'Git', 'Render', 'Vercel']],
  ['Core CS', ['Data structures & algorithms', 'OOP', 'Operating systems', 'DBMS', 'Computer networks', 'System design', 'Compilers']],
];

export const research = {
  title: 'Log Anomaly Detection via Knowledge Distillation',
  venue: 'Manuscript under review, 2026 · PyTorch, Transformers',
  headline: '17.8×',
  sub: 'smaller model, 4.1× faster, with almost no loss in accuracy',
  bullets: [
    "Compressed LogBERT from 85.8M to 4.8M parameters, holding 99.55% F1 against the teacher's 99.59% on HDFS.",
    'Trainable projections per layer let the student use a smaller hidden size (312 vs 768).',
    'Built the pipeline over 11M+ raw log lines and validated on HDFS, BGL and Thunderbird with ablations.',
  ],
};

export const timeline = [
  { title: 'M.Tech, Information Technology', meta: 'IIIT Allahabad · 2025 to May 2027 · CGPA 7.97/10' },
  { title: 'Teaching Assistant, IIIT Allahabad', meta: 'Aug 2025 to present · Web Development, Object-Oriented Modeling', body: 'I help 120 students across two courses with doubt-clearing sessions, lab reviews and debugging their Java and JavaScript code.' },
  { title: 'LeetCode Knight', meta: 'Contest rating 1869, top 5% · also active on Codeforces' },
  { title: 'B.Tech, Mechanical Engineering', meta: 'Madan Mohan Malaviya University of Technology · 2021 to 2025' },
];
