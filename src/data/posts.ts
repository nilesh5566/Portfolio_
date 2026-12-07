// Blog posts. Drafted from the project READMEs and design docs; review and edit before publishing.
// Blocks keep the format simple: add a post by adding an object to `posts`.

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; text: string }
  | { type: 'quote'; text: string };

export type Post = { slug: string; title: string; summary: string; date: string; tags: string[]; project?: string; blocks: Block[] };

export const posts: Post[] = [
  {
    slug: 'fuzzer-found-ptxas-crash',
    title: "How my fuzzer found a crash in NVIDIA's PTX assembler",
    summary: 'I built a small GPU compiler and a fuzzer to check it. The fuzzer ended up finding a bug in NVIDIA\'s own tool instead.',
    date: '2026-12-07',
    tags: ['Compilers', 'Testing', 'GPU'],
    project: 'kernc',
    blocks: [
      { type: 'p', text: 'KernC is a compiler I wrote that turns a small typed language for GPU kernels into PTX, the assembly language of NVIDIA GPUs. A compiler bug is unusually dangerous: the program still runs, it just computes the wrong answer, and nothing in the user\'s code is wrong. So half of the project is not the compiler at all. It\'s the machinery that checks the compiler.' },
      { type: 'h2', text: 'An oracle and a fuzzer' },
      { type: 'p', text: 'The core idea is an independent reference interpreter that acts as the source of truth. Every other way of running a kernel, the IR interpreter at -O0 and -O1 and the real GPU, must agree with it bit for bit. Where they disagree tells me where the bug is: lowering, an optimisation pass, code generation, or the assembler.' },
      { type: 'p', text: 'On top of that sits a random program generator in the style of Csmith. It writes valid Kern programs, compiles them, runs them everywhere and compares. When a program fails, a reducer shrinks it to the smallest version that still fails, so I debug 20 lines instead of 300.' },
      { type: 'h2', text: 'The crash' },
      { type: 'p', text: 'About 2 in every 1,000 random programs did something odd: ptxas 12.9.86, NVIDIA\'s PTX assembler, crashed. A segmentation fault on Linux, an access violation on Windows. Not an error message about bad input; a crash. And the same file assembled fine at -O0. Only -O1 and above crashed.' },
      { type: 'p', text: 'My first assumption was that my compiler had produced invalid PTX. That\'s the likely explanation, so I set out to prove it.' },
      { type: 'h2', text: 'Narrowing it down' },
      { type: 'list', items: [
        "The fuzzer's reducer shrank the Kern program from 34 lines to 20 while the crash kept happening.",
        'Then I minimised the generated PTX line by line, keeping a deletion only if ptxas -O0 still accepted the file and ptxas -O3 still crashed. That rule mattered: it kept the file valid the whole time, so the crash couldn\'t be blamed on broken input.',
        'Finally I rewrote the result as a clean, well-formed 30-line kernel that anyone can run.',
      ] },
      { type: 'code', text: 'ptxas -arch=sm_75 -O0 repro_minimal.ptx -o a.cubin   # ok\nptxas -arch=sm_75 -O3 repro_minimal.ptx -o a.cubin   # crashes on 12.9.86' },
      { type: 'p', text: 'It crashed on Linux and Windows, across targets from sm_61 to sm_90.' },
      { type: 'h2', text: 'What triggers it' },
      { type: 'p', text: 'The trigger is a conditional branch whose two targets lead to the same place, inside a region entered by a backward jump that isn\'t a loop. KernC\'s original block order could produce this for an || inside an if inside nested loops. NVIDIA\'s own compiler never emits this layout for structured code, which is probably why it went unnoticed.' },
      { type: 'h2', text: 'The fix on my side' },
      { type: 'p', text: 'I can\'t fix ptxas, but I can stop generating the shape that breaks it. KernC now lays out blocks in reverse post-order and threads redundant branches, which removes the pattern. The workaround is on by default; a flag turns it off so the crash can still be reproduced, and a regression test keeps it fixed.' },
      { type: 'h2', text: 'What I took from it' },
      { type: 'list', items: [
        'Differential testing finds bugs you would never think to write a test for.',
        'A good reducer is worth as much as the fuzzer. A 30-line reproducer is something people can act on; a 300-line one is not.',
        "Suspect your own code first, then prove it. The proof is what turns \"my compiler is broken\" into \"here is a bug in someone else's tool, with a minimal reproducer\".",
      ] },
    ],
  },
  {
    slug: 'leases-not-locks-job-queue',
    title: 'Leases, not locks: making a job queue survive crashes',
    summary: 'What it takes for a background job queue to never lose a job, even when workers are killed mid-task.',
    date: '2026-12-07',
    tags: ['Distributed systems', 'Redis', 'Java'],
    project: 'job-queue',
    blocks: [
      { type: 'p', text: "I built a job queue in the spirit of Celery, BullMQ and SQS: you submit work over HTTP and a pool of workers runs it. The interesting part isn't running jobs. It's what happens when things go wrong, because in a real system they always do." },
      { type: 'h2', text: 'Three datastores, three jobs' },
      { type: 'quote', text: 'Postgres is truth, Redis is the working set, Kafka is history.' },
      { type: 'p', text: 'Every job is a row in PostgreSQL before it is anything else. Redis decides which job runs next, because that decision happens constantly under contention and belongs in memory. Kafka keeps a replayable log of what happened to each job. If you wipe Redis, no job is lost: the rows are still there.' },
      { type: 'h2', text: 'Why not just lock the job?' },
      { type: 'p', text: "The obvious design is: a worker locks a job, runs it, unlocks it. The problem is the worker that dies holding the lock. Now something has to notice the death and clean up, and that something can also fail." },
      { type: 'p', text: "Instead, a worker holds a lease: an entry in a Redis sorted set scored with a deadline. If the worker crashes, nobody has to notice. The deadline passes, and a reaper puts the job back in the queue or into the dead-letter queue. A legitimately slow job extends its lease once its real timeout is known, so it isn't reaped mid-flight." },
      { type: 'h2', text: 'At-least-once, and why not exactly-once' },
      { type: 'p', text: "Leases make delivery at-least-once. Exactly-once is impossible here: a worker can finish sending an email and die before recording that it did. From the outside, that looks identical to dying before sending. So the job runs again, and handlers must be idempotent. Pretending otherwise just hides the bug." },
      { type: 'h2', text: 'One atomic step to take a job' },
      { type: 'p', text: 'Taking a job involves three things: check a priority band has work, take a rate-limit token, and move the job into the leased set with a deadline. If those were three separate Redis calls, a worker dying between them could make a job vanish. So they run as one Lua script, which Redis executes atomically. A job is always either waiting or leased, never nowhere.' },
      { type: 'h2', text: 'Writing to two systems' },
      { type: 'p', text: 'Submitting a job writes to Postgres and to Redis, and the order matters. If the ID went to Redis first, a worker could pick up a job whose database transaction then rolled back. So the row commits first, and the ID is pushed only after the commit. The failure that remains, a row whose push was lost, can be found and repaired by a sweep.' },
      { type: 'h2', text: 'Retries without stampedes' },
      { type: 'p', text: 'Failed jobs retry with exponential backoff plus jitter. Jitter isn\'t decoration: two hundred jobs that failed together because a downstream service fell over would otherwise retry at the same instant and knock it over again. Jobs that can never succeed, like a malformed payload, skip the retry budget and fail straight away.' },
      { type: 'h2', text: 'Try it yourself' },
      { type: 'p', text: "The repo has a demo script. My favourite test: kill a worker with SIGKILL in the middle of a job, then watch its lease expire and another worker pick the job up." },
      { type: 'code', text: 'docker compose kill -s SIGKILL $(docker compose ps -q worker | head -1)' },
    ],
  },
];

export const postFor = (slug: string) => posts.find((p) => p.slug === slug);
export const readingMinutes = (p: Post) =>
  Math.max(1, Math.round(p.blocks.reduce((n, b) => n + ('text' in b ? b.text : b.items.join(' ')).split(/\s+/).length, 0) / 220));
