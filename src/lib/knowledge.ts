// Everything the "Ask about me" assistant is allowed to know, built from the site's own data.
import { person, projects, research, skills, timeline } from "@/data/profile";
import { caseStudies } from "@/data/caseStudies";
import { posts } from "@/data/posts";

export type Doc = { id: string; title: string; href: string; text: string };

export const docs: Doc[] = [
  {
    id: "about",
    title: "About Nilesh",
    href: "/#about",
    text: `${person.name}. ${person.role}. ${person.pitch} ${person.education}. Open to software engineering and AI engineering internships and roles. Email ${person.email}, phone ${person.phone}. GitHub ${person.links.github}, LinkedIn ${person.links.linkedin}.`,
  },
  {
    id: "experience",
    title: "Education and experience",
    href: "/#about",
    text:
      "Education, degrees, university, college, work experience, teaching. " +
      timeline.map((t) => `${t.title}: ${t.meta}. ${t.body ?? ""}`).join(" "),
  },
  {
    id: "skills",
    title: "Skills",
    href: "/#skills",
    text:
      "Skills, technologies, languages, tools. " +
      skills.map(([h, l]) => `${h}: ${l.join(", ")}.`).join(" "),
  },
  {
    id: "research",
    title: research.title,
    href: "/#research",
    text: `Research and publications (paper, manuscript under review): ${research.title}. ${research.venue}. ${research.headline} ${research.sub}. ${research.bullets.join(" ")}`,
  },
  {
    id: "resume",
    title: "Resume",
    href: "/#resume",
    text: `Resume PDF available at ${person.resume}. LeetCode Knight, contest rating 1869, top 5%.`,
  },
  ...projects.map((p) => {
    const cs = caseStudies.find((c) => c.id === p.id);
    const extra = cs
      ? cs.sections
          .map((s) =>
            [
              s.heading,
              ...(s.paras ?? []),
              ...(s.list ?? []),
              ...(s.table ?? []).map((r) => r.join(": ")),
            ].join(" "),
          )
          .join(" ")
      : "";
    return {
      id: p.id,
      title: p.title,
      href: `/projects/${p.id}`,
      text: `Project: ${p.title} (${p.tag}). Stack: ${p.stack}. ${p.problem} ${p.bullets.join(" ")} ${(p.more ?? []).join(" ")} Stats: ${p.stats.map((s) => `${s.value} ${s.label}`).join(", ")}. ${extra}`,
    };
  }),
  ...posts.map((p) => ({
    id: `post-${p.slug}`,
    title: p.title,
    href: `/blog/${p.slug}`,
    text: `Blog post: ${p.title}. ${p.summary}`,
  })),
];

const STOP = new Set(
  "a an the is are was were be been he his him has have had do does did with on in of to for and or what which who how why when where any about this that it its can could would should i you your me my nilesh nayak kumar tell show does worked work experience".split(
    " ",
  ),
);
export const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+#./ -]/g, " ")
    .split(/[\s/]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

// crude stemming so "internships" matches "internship", "researched" matches "research"
export const stem = (t: string) =>
  t.length > 5 ? t.replace(/(ing|ed|es|s)$/, "") : t;

// Small keyword retrieval: good enough for a one-person site, and works with no API key.
export function retrieve(query: string, k = 3): Doc[] {
  const q = tokens(query);
  if (!q.length) return [];
  return docs
    .map((d) => {
      const hay = `${d.title} ${d.text}`.toLowerCase();
      const score = q.reduce(
        (s, t) =>
          s +
          (hay.includes(t) || hay.includes(stem(t))
            ? 1 + (d.title.toLowerCase().includes(stem(t)) ? 1 : 0)
            : 0),
        0,
      );
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.d);
}

// Ready answers for the questions recruiters ask most (used when no AI key is set, and shared with the AI as facts).
export const faqs: {
  keys: string[];
  answer: string;
  sources: { title: string; href: string }[];
}[] = [
  {
    keys: [
      "strongest",
      "best",
      "favourite",
      "favorite",
      "proud",
      "impressive",
      "top",
    ],
    answer:
      "Two stand out. The Distributed Job Queue (Java, Redis, Kafka, PostgreSQL) keeps jobs safe through worker crashes using leases, atomic Redis Lua scripts and a dead-letter queue. KernC is a verified GPU compiler with 86/86 tests passing, 8,000+ fuzzed programs and a real crash it found in NVIDIA's ptxas.",
    sources: [
      { title: "Distributed Job Queue", href: "/projects/job-queue" },
      { title: "KernC", href: "/projects/kernc" },
    ],
  },
  {
    keys: [
      "study",
      "studied",
      "education",
      "degree",
      "university",
      "college",
      "graduate",
      "graduating",
      "cgpa",
      "gpa",
      "mtech",
      "btech",
      "qualification",
    ],
    answer: `Nilesh is doing an M.Tech in Information Technology at IIIT Allahabad (CGPA 7.97/10), graduating in May 2027. Before that he did a B.Tech in Mechanical Engineering at Madan Mohan Malaviya University of Technology (2021–2025).`,
    sources: [{ title: "Education and experience", href: "/#about" }],
  },
  {
    keys: [
      "available",
      "availability",
      "internship",
      "intern",
      "hire",
      "hiring",
      "open",
      "join",
      "looking",
      "role",
      "job",
      "relocate",
    ],
    answer: `Yes. Nilesh is open to software engineering and AI engineering internships and roles. The fastest way to reach him is ${person.email}, or the message box on this site.`,
    sources: [
      { title: "Contact", href: "/#contact" },
      { title: "Resume", href: "/#resume" },
    ],
  },
  {
    keys: [
      "skill",
      "skills",
      "stack",
      "tech",
      "technology",
      "technologies",
      "language",
      "languages",
      "tools",
      "framework",
      "frameworks",
    ],
    answer:
      "His skills by area: " +
      skills.map(([h, l]) => `${h}: ${l.join(", ")}`).join(". ") +
      ".",
    sources: [{ title: "Skills", href: "/#skills" }],
  },
  {
    keys: ["contact", "email", "reach", "phone", "call", "linkedin"],
    answer: `Email ${person.email}, phone ${person.phone}, or LinkedIn at linkedin.com/in/nilesh5566. There's also a message box at the bottom of this page.`,
    sources: [{ title: "Contact", href: "/#contact" }],
  },
];

// Short overview, used for "who is Nilesh?", "tell me about him", and as the fallback answer.
export const intro = {
  answer: `Nilesh Kumar Nayak is a software engineer doing an M.Tech in IT at IIIT Allahabad (CGPA 7.97), graduating May 2027. He builds backend and distributed systems, compilers and LLM tools: a crash-safe Distributed Job Queue (Java, Redis, Kafka), KernC (a verified GPU compiler, 86/86 tests) and TalentLaunch (a career platform). He's a LeetCode Knight (rating 1869), a Teaching Assistant for 120 students, and open to SWE and AI engineering roles.`,
  sources: [
    { title: "About", href: "/#about" },
    { title: "Projects", href: "/#projects" },
    { title: "Resume", href: "/#resume" },
  ],
};

const projectList = {
  answer: `He has built: ${projects.map((p) => p.title.split(":")[0]).join(", ")}. Ask about any one of them for details, for example "how does the job queue handle crashes?"`,
  sources: [{ title: "Projects", href: "/#projects" }],
};

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
const ABOUT = [
  "who",
  "about",
  "him",
  "he",
  "his",
  "nilesh",
  "yourself",
  "introduce",
  "intro",
  "background",
  "summary",
  "overview",
  "profile",
  "person",
  "tell",
];
const GENERIC = new Set([
  "me",
  "more",
  "something",
  "everything",
  "bit",
  "little",
  "quick",
  "brief",
  "briefly",
  "short",
  "please",
  "give",
  "know",
  "want",
  "describe",
  "explain",
  "introduce",
  "intro",
  "background",
  "summary",
  "overview",
  "profile",
  "person",
  "yourself",
  "hi",
  "hello",
  "hey",
  "guy",
  "candidate",
  "details",
]);
const PROJECT_WORDS = new Set([
  "project",
  "projects",
  "built",
  "build",
  "builds",
  "made",
  "portfolio",
  "work",
  "list",
  "all",
  "done",
]);

const faqKeys = new Set(faqs.flatMap((f) => f.keys));
// Project text is written as "I built…"; the assistant talks about Nilesh in the third person.
const thirdPerson = (t: string) =>
  t
    .replace(/\bI'm\b/g, "he is")
    .replace(/\bI've\b/g, "he has")
    .replace(/\bI\b/g, "Nilesh")
    .replace(/\bmy\b/g, "his")
    .replace(/\bMy\b/g, "His")
    .replace(/\bme\b/g, "him");

export function matchFaq(question: string) {
  const raw = words(question);
  const q = tokens(question).filter((t) => !GENERIC.has(t));
  // "who is nilesh", "tell me about him", "hi": nothing specific left after dropping filler words
  if (!q.length && (raw.some((w) => ABOUT.includes(w)) || raw.length <= 2))
    return intro;
  // "what projects has he built": only project words, no project name
  if (q.length && q.every((t) => PROJECT_WORDS.has(t))) return projectList;
  // A project named in the question wins over keyword answers ("job queue" is not a job search).
  const named = projects
    .map((p) => {
      const name = words(
        `${p.title.split(":")[0]} ${p.id.replace(/-/g, " ")}`,
      ).filter((w) => w.length > 2 && !PROJECT_WORDS.has(w));
      const hit = q.filter((t) => name.includes(t) || name.includes(stem(t)));
      // a word that also triggers a common question ("job") only counts together with another name word
      return { p, n: hit.length, strong: hit.some((t) => !faqKeys.has(t)) };
    })
    .filter((x) => x.strong || x.n > 1)
    .sort((a, b) => b.n - a.n)[0]?.p;
  if (named)
    return {
      answer: thirdPerson(
        `${named.title.split(":")[0]}: ${named.problem} ${named.bullets.slice(0, 2).join(" ")} Stack: ${named.stack}.`,
      ),
      sources: [
        { title: named.title.split(":")[0], href: `/projects/${named.id}` },
      ],
    };
  const st = q.map(stem);
  return faqs.find((f) => f.keys.some((k) => st.includes(stem(k))));
}

export const knowledgeText = () =>
  docs.map((d) => `### ${d.title} (${d.href})\n${d.text}`).join("\n\n") +
  "\n\n### Common questions\n" +
  faqs.map((f) => f.answer).join("\n");
