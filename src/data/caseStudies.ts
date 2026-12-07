// Deep-dive content for /projects/[id]. Every claim comes from the project's own README or docs.
// Diagram coordinates are on a 1000 x 560 canvas; the component scales them.

export type DNode = { id: string; label: string; sub?: string; x: number; y: number; w?: number; tone?: 'a' | 'b' | 'muted' };
export type DEdge = { from: string; to: string; label?: string; dashed?: boolean };
export type Diagram = { caption: string; nodes: DNode[]; edges: DEdge[] };

export type CaseStudy = {
  id: string; // matches projects[].id
  summary: string;
  diagram: Diagram;
  sections: { heading: string; paras?: string[]; list?: string[]; table?: [string, string][] }[];
};

export const caseStudies: CaseStudy[] = [
  {
    id: 'job-queue',
    summary:
      'A production-shaped background job queue: jobs survive worker crashes, retry with backoff, respect priorities and rate limits, and end up in a dead-letter queue instead of disappearing.',
    diagram: {
      caption: 'Postgres is truth, Redis is the working set, Kafka is history.',
      nodes: [
        { id: 'client', label: 'Client', sub: 'submit · cancel · replay', x: 20, y: 40, w: 190, tone: 'muted' },
        { id: 'api', label: 'Job API', sub: 'Spring Boot', x: 300, y: 40, w: 160, tone: 'a' },
        { id: 'pg', label: 'PostgreSQL', sub: 'source of truth', x: 60, y: 270, w: 200 },
        { id: 'redis', label: 'Redis', sub: 'ready ×4 · delayed · leases', x: 640, y: 40, w: 240, tone: 'b' },
        { id: 'workers', label: 'Worker pool 1..N', sub: 'poller → bounded threads', x: 580, y: 270, w: 240, tone: 'a' },
        { id: 'kafka', label: 'Kafka', sub: 'job-events · job-dlq', x: 460, y: 460, w: 210, tone: 'b' },
        { id: 'obs', label: 'Metrics + dashboard', sub: 'Prometheus', x: 770, y: 460, w: 210, tone: 'muted' },
      ],
      edges: [
        { from: 'client', to: 'api', label: 'HTTP' },
        { from: 'api', to: 'pg', label: '1. commit row' },
        { from: 'api', to: 'redis', label: '2. enqueue id' },
        { from: 'redis', to: 'workers', label: '3. lease (Lua)' },
        { from: 'workers', to: 'pg', label: '4. record outcome' },
        { from: 'workers', to: 'kafka', label: '5. events' },
        { from: 'kafka', to: 'obs', dashed: true },
      ],
    },
    sections: [
      {
        heading: 'Why three datastores',
        paras: [
          'Each one does something the others are bad at. PostgreSQL is the source of truth: every job is a row before it is anything else, so wiping Redis loses no jobs.',
          'Redis is the dispatch path. Deciding which job runs next happens constantly under contention, so it lives in memory. Only job IDs go into Redis; workers load the row from Postgres after leasing, which keeps one source of truth.',
          "Kafka is the event spine: a durable, replayable log of job lifecycle events. It is deliberately not the queue, because Kafka's consumer-group model is a poor fit for per-message acknowledgement and retries.",
        ],
      },
      {
        heading: 'Leases, not locks',
        paras: [
          'A worker never holds a lock on a job. It holds a lease: an entry in a Redis sorted set scored with a deadline. If the worker crashes, the deadline passes and a reaper re-queues or dead-letters the job. No lock to clean up and no coordinator watching for deaths.',
          "This makes delivery at-least-once. It can't be exactly-once: a worker can finish the side effect and die before committing, and nothing can tell that apart from dying before starting. So handlers must be idempotent.",
        ],
      },
      {
        heading: 'Atomic dispatch with Lua',
        paras: [
          'dequeue.lua checks that a priority band is non-empty, takes a rate-limit token, pops the highest-priority job and records its lease, all as one indivisible operation. Split across round trips, a worker dying between steps could lose the job. As one script, a job is always either ready or leased, never nowhere.',
          'Because the token bucket lives in the dequeue script, the rate limit holds across the whole fleet: five workers against a 10/sec queue still produce 10/sec.',
        ],
      },
      {
        heading: 'The dual-write problem',
        paras: [
          'Submitting writes to two systems, so order matters. The job row commits first, and the ID is pushed to Redis only after the transaction commits. Enqueue-first could let a worker lease a job whose transaction then rolled back; commit-first can only lose a push for a row that exists, which is detectable and repairable.',
        ],
      },
      {
        heading: 'How it fails',
        table: [
          ['A worker is killed mid-job', 'The lease expires; the reaper re-queues with backoff or dead-letters. The job runs again, hence idempotency.'],
          ['A worker is stopped gracefully', 'The poller stops first, in-flight jobs finish and commit, then it deregisters.'],
          ['Redis restarts without persistence', 'Ready lists are lost but Postgres rows survive; active rows are re-enqueued.'],
          ['Kafka is down', 'Events are dropped with a warning. Jobs still run; the event stream is derived, not authoritative.'],
          ['A handler hangs forever', 'A watchdog interrupts it at the timeout. If it ignores interrupts, the lease still expires and it retries elsewhere.'],
          ['Two workers claim one job', 'Optimistic locking on a version column: the first commit wins.'],
        ],
      },
      {
        heading: 'What would break first at scale',
        list: [
          'The per-job Postgres writes (a job row plus an attempt row per run), past a few thousand jobs a second. Fix: batch attempt inserts and partition the jobs table.',
          'Sweeps iterating every queue each tick. Fine for tens of queues, not tens of thousands.',
          'A single Redis node. Redis Cluster would need hash tags so a queue\'s keys share a slot, since the Lua scripts touch several keys at once.',
          'Strict priority can starve LOW jobs under sustained CRITICAL load. Weighted draining or aging would fix it.',
        ],
      },
      {
        heading: 'Next steps',
        list: ['A reconciler sweep for the dual-write gap (designed, not yet built)', 'Cron and recurring jobs', 'Unique jobs with a dedup window', 'Authentication and per-queue authorisation'],
      },
    ],
  },
  {
    id: 'kernc',
    summary:
      'A compiler from a small typed GPU kernel language to NVIDIA PTX, plus a verification toolkit that proves the compiler right. The fuzzer found a crash in NVIDIA\'s own PTX assembler.',
    diagram: {
      caption: 'Every engine must agree with the oracle bit for bit; where they diverge points at the bug.',
      nodes: [
        { id: 'src', label: 'Kern source', sub: 'typed GPU kernels', x: 30, y: 60, w: 170, tone: 'muted' },
        { id: 'front', label: 'Lexer · parser', sub: 'type checker', x: 240, y: 60, w: 170, tone: 'a' },
        { id: 'ir', label: 'Three-address IR', sub: '8 optimisation passes', x: 450, y: 60, w: 200, tone: 'a' },
        { id: 'ptx', label: 'PTX emitter', sub: 'validated by ptxas', x: 700, y: 60, w: 190, tone: 'a' },
        { id: 'oracle', label: 'Reference interpreter', sub: 'the oracle', x: 60, y: 300, w: 230, tone: 'b' },
        { id: 'irint', label: 'IR interpreter', sub: '-O0 and -O1', x: 360, y: 300, w: 190, tone: 'b' },
        { id: 'gpu', label: 'Real GPU', sub: 'differential run', x: 640, y: 300, w: 180, tone: 'b' },
        { id: 'fuzz', label: 'Fuzzer + reducer', sub: '8,000+ programs', x: 350, y: 460, w: 210, tone: 'muted' },
      ],
      edges: [
        { from: 'src', to: 'front' },
        { from: 'front', to: 'ir' },
        { from: 'ir', to: 'ptx' },
        { from: 'src', to: 'oracle', dashed: true },
        { from: 'ir', to: 'irint', dashed: true },
        { from: 'ptx', to: 'gpu', dashed: true },
        { from: 'fuzz', to: 'oracle', label: 'compare' },
        { from: 'fuzz', to: 'gpu', label: 'bit-for-bit' },
      ],
    },
    sections: [
      {
        heading: 'Why verification is the real project',
        paras: [
          "A miscompilation produces a program that runs but computes the wrong answer, and nothing in the user's code is wrong. GPU compilers make it harder: floating point is subtle (a*b + c and a fused multiply-add round differently, -0.0 is not 0.0), undefined behaviour must be handled precisely, and the hardware is a black box you can only test by running code.",
        ],
      },
      {
        heading: 'An oracle and bit-exact comparison',
        paras: ['An independent reference interpreter is the source of truth. Every other engine must match it exactly, and the place they disagree tells you where the bug is:'],
        table: [
          ['Oracle ≠ IR interpreter at -O0', 'Lowering (AST to IR)'],
          ['IR at -O0 ≠ IR at -O1', 'An optimisation pass'],
          ['IR ≠ GPU', 'Code generation, or spec vs hardware'],
          ['ptxas rejects or crashes', 'Invalid PTX, or a bug in ptxas itself'],
        ],
      },
      {
        heading: 'Optimisations and their traps',
        list: [
          'Strength reduction turns x * 8 into x << 3, but only for positive powers of two: x * -8 is not x << 3.',
          'Loop-invariant code motion must remember a loop may run zero times, so it never hoists something that could fault.',
          'FMA contraction changes rounding, so it is opt-in and tested with a tolerance in ULPs; by default results stay bit-exact.',
          'Net effect at -O1: 12% fewer static PTX instructions and 20% fewer executed instructions than -O0.',
        ],
      },
      {
        heading: 'Testing the tests',
        paras: ['Mutation testing deliberately plants bugs in the compiler and checks the suite catches them. The full suite catches 16 of 16; the CPU fuzzer alone catches 9, and every survivor is explained.'],
      },
      {
        heading: 'A real bug in NVIDIA ptxas',
        paras: [
          "About 2 in 1,000 random programs made ptxas 12.9.86 crash (a segfault on Linux, an access violation on Windows) at -O1 and above, while the same file assembled fine at -O0. The fuzzer's reducer shrank the program from 34 lines to 20, then the PTX was minimised line by line into a clean 30-line reproducer.",
          'The trigger: a conditional branch whose two targets lead to the same place, inside a region entered by a backward jump that is not a loop. KernC now uses reverse-post-order block layout and branch threading to avoid it, and a regression test keeps it fixed.',
        ],
      },
      {
        heading: 'By the numbers',
        list: ['~3,200 lines of C++17 compiler, ~1,400 lines of Python tooling', '86/86 tests passing across unit, error, codegen, execution and edge-case suites', '8,000+ fuzzed programs on Linux and Windows with zero mismatches'],
      },
    ],
  },
  {
    id: 'agent',
    summary:
      "A configurable AI support agent that answers from a company's own documents with citations, acts through permission-checked tools, and records every action. Not a chatbot.",
    diagram: {
      caption: 'Guardrails live in code, not in the prompt.',
      nodes: [
        { id: 'chan', label: 'Web · REST · Slack', sub: 'customers and staff', x: 360, y: 20, w: 260, tone: 'muted' },
        { id: 'api', label: 'FastAPI', sub: 'API keys + roles · rate limit', x: 360, y: 130, w: 260, tone: 'a' },
        { id: 'orch', label: 'Agent orchestrator', sub: 'policy guardrails in code', x: 360, y: 250, w: 260, tone: 'a' },
        { id: 'rag', label: 'RAG retrieval', sub: 'Qdrant · relevance threshold', x: 60, y: 380, w: 240, tone: 'b' },
        { id: 'tools', label: 'Tool registry', sub: 'scoped · audited', x: 380, y: 380, w: 220, tone: 'b' },
        { id: 'mem', label: 'Memory', sub: 'Redis window · Postgres history', x: 680, y: 380, w: 260, tone: 'b' },
        { id: 'sys', label: 'CRM · orders · tickets', sub: 'Postgres adapters', x: 380, y: 480, w: 220, tone: 'muted' },
        { id: 'obs', label: 'Observability', sub: 'metrics · traces · audit log', x: 720, y: 140, w: 240, tone: 'muted' },
      ],
      edges: [
        { from: 'chan', to: 'api' },
        { from: 'api', to: 'orch' },
        { from: 'orch', to: 'rag' },
        { from: 'orch', to: 'tools' },
        { from: 'orch', to: 'mem' },
        { from: 'tools', to: 'sys' },
        { from: 'orch', to: 'obs', dashed: true },
      ],
    },
    sections: [
      {
        heading: 'The problem',
        paras: ["Support answers must come from the company's documents and real customer data. A model that guesses a refund policy or reveals another customer's order is worse than no bot at all."],
      },
      {
        heading: 'Design decisions',
        list: [
          'Guardrails in code, not prompts. Authorization, internal-document filtering, conversation ownership and mandatory escalation are enforced outside the model. A test swaps in a model that never calls tools, and escalation still happens.',
          'Public vs internal knowledge is a vector-store filter, so customers can never retrieve internal policies however they phrase a question.',
          'Postgres is the source of truth for documents; the vector index is derived and rebuilt automatically when it is empty or behind.',
          'One client, many providers: every model is reached through the OpenAI-compatible protocol, so switching from a free provider to a paid or self-hosted one is configuration, not code.',
          'Idempotent side effects: tickets are deduplicated per conversation and uploads by checksum, because LLMs retry and users repeat themselves.',
        ],
      },
      {
        heading: 'What happens in practice',
        table: [
          ['"How do I reset my thermostat?"', 'RAG answer with a citation'],
          ['"Where is my order?"', 'list_orders tool plus the shipping policy'],
          ["Asking for another customer's account", 'Denied and audited'],
          ['"There is smoke coming out of my plug"', 'Policy guardrail: urgent escalated ticket'],
        ],
      },
      {
        heading: 'Resilience and observability',
        list: [
          'LLM failures degrade to a safe reply instead of an error; tool exceptions are contained; tool loops have an iteration budget.',
          'Prometheus metrics, a Grafana dashboard, PII-redacted JSON logs, per-turn traces and an audit log of every tool call.',
          '61 automated tests that run with no network or API keys, using a deterministic mock model that speaks the same tool-calling protocol.',
        ],
      },
      {
        heading: 'Next steps',
        list: ['Streaming responses', 'Hybrid search (BM25 + vectors) with a re-ranker', 'An offline evaluation set with answer-faithfulness scoring in CI', 'Human approval for refunds above a threshold'],
      },
    ],
  },
  {
    id: 'codebase',
    summary: 'Turns any public GitHub repository into a searchable knowledge base: ask questions in plain English and get answers that cite the exact file and function.',
    diagram: {
      caption: 'Structure from the AST, meaning from embeddings, answers from retrieval.',
      nodes: [
        { id: 'repo', label: 'GitHub repo', sub: 'Python · JS · TS · Java · Go', x: 30, y: 200, w: 230, tone: 'muted' },
        { id: 'parse', label: 'tree-sitter parsers', sub: '8 threads', x: 310, y: 80, w: 200, tone: 'a' },
        { id: 'graph', label: 'Code graph', sub: 'calls · imports · inheritance', x: 310, y: 320, w: 220, tone: 'a' },
        { id: 'emb', label: 'Embeddings', sub: '384-dim in pgvector', x: 570, y: 80, w: 190, tone: 'b' },
        { id: 'gcn', label: '2-layer GCN', sub: 'contrastive link prediction', x: 580, y: 320, w: 230, tone: 'b' },
        { id: 'qa', label: 'RAG answers', sub: 'top-8 · GPT-4o-mini', x: 810, y: 80, w: 180, tone: 'a' },
        { id: 'dead', label: 'Dead-code finder', sub: 'flags unused code', x: 820, y: 440, w: 170, tone: 'muted' },
      ],
      edges: [
        { from: 'repo', to: 'parse' },
        { from: 'repo', to: 'graph' },
        { from: 'parse', to: 'emb' },
        { from: 'graph', to: 'gcn' },
        { from: 'emb', to: 'qa' },
        { from: 'gcn', to: 'dead' },
      ],
    },
    sections: [
      { heading: 'The problem', paras: ["Keyword search can't answer \"where is authentication handled?\" or \"what calls this function?\" in a large, unfamiliar codebase."] },
      {
        heading: 'How it works',
        list: [
          'tree-sitter parses Python, JavaScript, TypeScript, Java and Go, and links functions and classes into a call, import and inheritance graph.',
          'Code chunks become 384-dimension sentence embeddings stored in pgvector; questions retrieve the top 8 by cosine similarity and GPT-4o-mini writes an answer citing the exact file and function.',
          'A 2-layer graph convolutional network, written in plain PyTorch and trained self-supervised by contrastive link prediction, learns structure-aware embeddings used to flag likely dead code.',
        ],
      },
      { heading: 'Quality', list: ['46 automated tests across the parsers, graph, dead-code detection and question answering'] },
    ],
  },
  {
    id: 'pqc',
    summary: 'A real-time chat app where messages stay private even from the server, using post-quantum key exchange that resists attacks from future quantum computers.',
    diagram: {
      caption: 'The server only ever sees ciphertext and public keys.',
      nodes: [
        { id: 'a', label: 'Sender browser', sub: 'Kyber-1024 (WASM) · AES-256-GCM', x: 30, y: 180, w: 280, tone: 'a' },
        { id: 'srv', label: 'Node.js server', sub: 'Socket.io · JWT · rate limit', x: 380, y: 60, w: 240, tone: 'muted' },
        { id: 'db', label: 'MongoDB', sub: 'ciphertext + public keys only', x: 380, y: 320, w: 240, tone: 'muted' },
        { id: 'b', label: 'Recipient browser', sub: 'private key in IndexedDB', x: 690, y: 180, w: 280, tone: 'a' },
      ],
      edges: [
        { from: 'a', to: 'srv', label: 'encrypted message' },
        { from: 'srv', to: 'b', label: 'WebSocket' },
        { from: 'srv', to: 'db', dashed: true, label: 'offline queue' },
      ],
    },
    sections: [
      { heading: 'The problem', paras: ['RSA and elliptic-curve key exchange could be broken by a large enough quantum computer, and traffic recorded today could be decrypted later.'] },
      {
        heading: 'How it works',
        list: [
          'Kyber-1024 (NIST security level 5) establishes keys; AES-256-GCM encrypts each message with a fresh session key, with tamper detection built in.',
          "Private keys never leave the browser; they're stored in IndexedDB, isolated from XSS-readable storage.",
          'Messages travel over WebSockets with typing indicators, read receipts, presence, and an offline queue delivered on reconnect.',
        ],
      },
      { heading: 'The performance fix', paras: ['Key generation in JavaScript took about 3 seconds. Compiling the liboqs C library to WebAssembly with Emscripten cut it to about 500 ms, removing a multi-second wait from sign-up.'] },
    ],
  },
];

export const caseStudyFor = (id: string) => caseStudies.find((c) => c.id === id);
