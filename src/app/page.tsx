import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import Terminal from '@/components/Terminal';
import LiveActivity from '@/components/LiveActivity';
import Contact from '@/components/Contact';
import LeetCodeStats from '@/components/LeetCodeStats';
import { posts, readingMinutes } from '@/data/posts';
import ProjectList from '@/components/ProjectList';
import RepoGrid from '@/components/RepoGrid';
import Reveal from '@/components/Reveal';
import CountUp from '@/components/CountUp';
import { getRepos, type Repo } from '@/lib/github';
import { person, projects, research, skills, stats, timeline } from '@/data/profile';

export const revalidate = 3600;


export default async function Page() {
  const fetched = await getRepos(person.githubUser);
  const live = fetched.length > 0;
  const repos: Repo[] = live
    ? fetched
    : projects.map((p) => ({ name: p.github.split('/').pop()!, description: p.title, language: null, stargazers_count: 0, fork: false, html_url: p.github, homepage: p.live ?? null, updated_at: new Date().toISOString() }));

  return (
    <>
      <main>
        <Hero />

        <section id="highlights" aria-label="Highlights" className="relative border-y border-line bg-ink/60 px-4 py-12 backdrop-blur sm:px-8">
          <div className="wrap grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <b className="block font-display text-4xl font-bold text-white md:text-5xl">
                  <CountUp value={s.value} decimals={s.decimals ?? 0} suffix={s.suffix} group={s.group ?? true} />
                </b>
                <span className="mt-2 block text-[15px] text-mute">{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="band">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">Projects</h2>
              <p className="lede">Eight projects in depth: the problem, what I built, and what came out of it. Every number comes from the project&apos;s own README or test suite.</p>
            </Reveal>
            <ProjectList />
          </div>
        </section>

        <section id="terminal" className="band border-t border-line pt-20">
          <div className="wrap grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Reveal>
              <h2 className="h2">Prefer a terminal?</h2>
              <p className="lede">Explore this page the way an engineer would. Try <code className="text-mint">projects</code>, <code className="text-mint">skills</code>, <code className="text-mint">resume</code> or <code className="text-mint">contact</code>. Arrow keys bring back earlier commands.</p>
            </Reveal>
            <Reveal delay={0.1}><Terminal /></Reveal>
          </div>
        </section>

        <section id="activity" className="band border-t border-line">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">What I&apos;m shipping right now</h2>
              <p className="lede">My latest pushes and commit messages, pulled live from GitHub. If I pushed code an hour ago, it shows up here.</p>
            </Reveal>
            <LiveActivity />
          </div>
        </section>

        <section id="leetcode" className="band border-t border-line">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">Problem solving</h2>
              <p className="lede">I practise algorithms in timed contests. My LeetCode rating and history, pulled live.</p>
            </Reveal>
            <LeetCodeStats />
          </div>
        </section>

        <section id="repos" className="band border-y border-line bg-panel/40">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">Every repository</h2>
              <p className="lede">Pulled from GitHub automatically, so new work shows up here on its own.</p>
            </Reveal>
            <RepoGrid repos={repos} live={live} />
          </div>
        </section>

        <section id="skills" className="band">
          <div className="wrap">
            <Reveal><h2 className="h2">Skills</h2></Reveal>
            <div className="-mx-4 mt-8 sm:-mx-8"><Marquee /></div>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map(([h, list], i) => (
                <Reveal key={h} delay={i * 0.05}>
                  <h3 className="font-display text-lg font-bold">{h}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {list.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1.5 text-sm text-white/85">{t}</span>)}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="research" className="band pt-0">
          <div className="wrap">
            <Reveal><h2 className="h2">Research</h2></Reveal>
            <Reveal className="mt-10 grid gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-mint to-blue p-7 text-onaccent md:grid-cols-2 md:p-12">
              <div>
                <div className="font-display text-7xl font-bold leading-none md:text-8xl">{research.headline}</div>
                <p className="mt-3 text-lg">{research.sub}</p>
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold">{research.title}</h3>
                <p className="mt-2 text-[15px] opacity-75">{research.venue}</p>
                <ul className="mt-4 space-y-2 pl-5 [list-style:disc]">
                  {research.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="writing" className="band pt-0">
          <div className="wrap">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="h2">Writing</h2>
                <p className="lede">The stories behind the projects.</p>
              </div>
              <a href="/blog" className="btn">All posts</a>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {posts.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.06}>
                  <a href={`/blog/${p.slug}`} className="glass group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:border-mint/50">
                    <span className="text-sm text-mute">{readingMinutes(p)} min read · {p.tags.join(' · ')}</span>
                    <b className="mt-2 font-display text-xl leading-snug group-hover:text-mint" style={{ textWrap: 'balance' }}>{p.title}</b>
                    <span className="mt-2 text-white/75">{p.summary}</span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="resume" className="band pt-0">
          <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
            <Reveal>
              <h2 className="h2">Resume</h2>
              <p className="lede">One page, kept current. Read it here or download the PDF.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a className="btn btn-solid" href={person.resume} download>Download PDF</a>
                <a className="btn" href={person.resume} target="_blank" rel="noopener">Open in new tab</a>
                <a className="btn" href={person.resumeDrive}>View on Google Drive</a>
              </div>
              <ul className="mt-8 space-y-3 text-white/85">
                <li><b className="text-white">Education:</b> M.Tech IT, IIIT Allahabad (CGPA 7.97), graduating May 2027</li>
                <li><b className="text-white">Experience:</b> Teaching Assistant for 120 students, IIIT Allahabad</li>
                <li><b className="text-white">Research:</b> LogBERT distillation, manuscript under review</li>
                <li><b className="text-white">Competitive programming:</b> LeetCode Knight, rating 1869</li>
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <a href={person.resume} target="_blank" rel="noopener" className="group relative block overflow-hidden rounded-2xl border border-line bg-[#fff] shadow-[0_30px_80px_-30px_rgb(var(--c-blue)/.35)]" aria-label="Open my resume as a PDF">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/resume-preview.webp" alt="Preview of Nilesh Kumar Nayak's one-page resume" width={1275} height={1650} className="block h-auto w-full transition duration-500 group-hover:scale-[1.015]" loading="lazy" />
                <span className="absolute bottom-4 right-4 rounded-full bg-ink/90 px-4 py-2 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">Open PDF ↗</span>
              </a>
            </Reveal>
          </div>
        </section>

        <section id="about" className="band pt-0">
          <div className="wrap">
            <Reveal><h2 className="h2">Education and experience</h2></Reveal>
            <ol className="mt-10 grid gap-5 md:grid-cols-2">
              {timeline.map((t, i) => (
                <Reveal key={t.title} delay={i * 0.06}>
                  <li className="glass h-full list-none p-6">
                    <b className="font-display text-lg">{t.title}</b>
                    <span className="mt-1 block text-[15px] text-mute">{t.meta}</span>
                    {t.body && <p className="mt-3 text-white/85">{t.body}</p>}
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" className="band border-t border-line">
          <div className="wrap"><Reveal><Contact /></Reveal></div>
        </section>
      </main>
    </>
  );
}
