# Installation guide

How to run this portfolio on your computer and put it online at your own link.
Written for Windows; Mac and Linux steps are the same apart from the installers.

Time needed: about 20 minutes the first time.

---

## Part 1 — Install the tools (once)

| Tool | Why | Where |
|---|---|---|
| **Node.js 22 LTS (20.9+ works)** | runs and builds the site | nodejs.org → download the **LTS** installer, keep all defaults |
| **Git** | sends your code to GitHub | git-scm.com/download/win → keep all defaults |
| **VS Code** (optional) | to edit text and code | code.visualstudio.com |

Check they installed: open **PowerShell** (Start menu → type "PowerShell") and run:

```powershell
node -v     # should print v20.x or v22.x (must be 20.9 or newer)
npm -v
git --version
```

If `node` is "not recognized", restart your computer once after installing Node.

---

## Part 2 — Run it on your computer

1. **Unzip** `portfolio-nextjs-3d.zip`, for example to `C:\Users\<you>\Projects\portfolio`.
2. **Open a terminal in that folder.** In File Explorer, open the `portfolio` folder, click the address bar, type `powershell` and press Enter. (Or in VS Code: File → Open Folder → Terminal → New Terminal.)
3. **Install the packages** (takes 1–3 minutes, creates a `node_modules` folder):
   ```powershell
   npm install
   ```
4. **Start it:**
   ```powershell
   npm run dev
   ```
5. Open **http://localhost:3000** in your browser. You should see the site.
   Changes you save in the code appear in the browser instantly. Press `Ctrl + C` in the terminal to stop.

> Running locally, "Every repository" and "Live activity" may show fewer items, and the message box opens your email app instead of sending. Both work fully once deployed (Part 4).

---

## Part 3 — Make it yours

Almost everything you'd want to change is in **one file**: `src/data/profile.ts`

- `person`: name, pitch sentence, education line, email, phone, links, the rotating "I build …" words
- `stats`: the four big numbers under the hero
- `projects`: each featured project (problem, bullets, stats, stack, GitHub and Live links)
- `skills`, `research`, `timeline`: the lower sections

Other files you may touch:

| What | Where |
|---|---|
| Color themes (add, edit, change default) | `src/data/themes.ts` (the first theme, Aurora, is the default) |
| Case studies and architecture diagrams | `src/data/caseStudies.ts` |
| Blog posts | `src/data/posts.ts` (add an object to `posts`; it gets its own page, share image and sitemap entry) |
| Demo videos | put `job-queue.mp4` etc. in `public/demos/`, then add `demo: '/demos/job-queue.mp4'` to that project in `profile.ts` |
| Ready answers for the AI chat | `faqs` in `src/lib/knowledge.ts` |
| Your resume PDF | `public/Nilesh_Kumar_Nayak_Resume.pdf` (see "Updating your resume" below) |
| Terminal commands | `src/components/Terminal.tsx` |

Before publishing, check that everything still builds:

```powershell
npm run build
```

It should end with `✓ Compiled successfully` and a table of routes. If it shows an error, it names the file and line.

---

## Part 4 — Put it online (GitHub + Vercel, free)

### Option A — Keep your current link `nileshnayak.vercel.app` (recommended)

Your current portfolio already lives at that address, deployed from one of your GitHub repos. Replace that repo's contents with this project, and Vercel redeploys it automatically:

1. Find the repo: on vercel.com, open the project behind `nileshnayak.vercel.app` → **Settings → Git** shows the connected repository.
2. Clone it, replace its files with this project's files (keep the repo's `.git` folder), then push:
   ```powershell
   git clone https://github.com/nilesh5566/<that-repo>.git
   # copy everything from the unzipped portfolio folder into it (overwrite), except node_modules and .next
   cd <that-repo>
   git add -A
   git commit -m "New 3D portfolio"
   git push
   ```
3. Vercel starts a new deployment within seconds. If that project was set up for plain HTML before, open **Settings → Build & Development Settings** and set **Framework Preset = Next.js** (leave the commands empty), then redeploy.

### Option B — Start a new GitHub repo and Vercel project

1. On github.com → **New repository** → name it `portfolio` → Create (leave "Add a README" unticked).
2. In the terminal, inside the portfolio folder:
   ```powershell
   git init
   git add -A
   git commit -m "First version of my portfolio"
   git branch -M main
   git remote add origin https://github.com/nilesh5566/portfolio.git
   git push -u origin main
   ```
   The first push opens a GitHub sign-in window; sign in once.
3. On **vercel.com** → sign in with GitHub → **Add New… → Project** → pick `portfolio` → **Deploy**. Vercel detects Next.js by itself.
4. After about a minute you get a link like `portfolio-xyz.vercel.app`. To use a nicer name: **Settings → Domains** → add e.g. `nilesh-nayak.vercel.app` (any free name not taken).

From now on, every `git push` updates the live site automatically.

---

## Part 5 — Turn on the extras (environment variables)

In Vercel: your project → **Settings → Environment Variables** → add each one → then **Deployments → ⋯ → Redeploy** so they take effect.

| Name | What it turns on | How to get it |
|---|---|---|
| `RESEND_API_KEY` | The "Send me a message" box emails you directly | resend.com → sign up with nkn33785@gmail.com → **API Keys → Create** |
| `GITHUB_TOKEN` | Full one-year contribution graph, and higher GitHub limits | github.com/settings/tokens → **Generate new token (classic)** → name it "portfolio", pick an expiry, **tick no boxes** → Generate → copy |
| `GROQ_API_KEY` | The "Ask about me" chat answers in natural language (without it, it answers from site search) | console.groq.com → sign in → **API Keys → Create API Key** (free) |
| `NEXT_PUBLIC_SITE_URL` | Correct links in share previews and the sitemap, if your address isn't `https://nileshnayak.vercel.app` | your full site address, e.g. `https://nilesh-nayak.vercel.app` |
| `CONTACT_TO` (optional) | Send messages to a different inbox | any email address |

**Visitor analytics (no key needed):** in Vercel open your project → **Analytics** tab → **Enable**, and **Speed Insights** tab → **Enable**. Then redeploy. You'll see visitors, countries, pages and which projects people open.

Never paste these keys into the code or commit them to GitHub; Vercel keeps them secret.

**Test after deploying:**
- Send yourself a message from the contact box and check Gmail (Spam too, the first time).
- Check your latest push appears under "What I'm shipping right now", and your LeetCode rating chart appears under "Problem solving".
- Ask the chat "What's his strongest project?".
- Paste your link into a WhatsApp or LinkedIn message (don't send it) to see the share preview. LinkedIn caches previews; use linkedin.com/post-inspector to refresh it.
- Submit `https://<your-site>/sitemap.xml` in Google Search Console (search.google.com/search-console) so Google finds every page.

---

## Updating your resume

1. Replace `public/Nilesh_Kumar_Nayak_Resume.pdf` with the new PDF (same file name).
2. Update the preview image. Easiest way: open the PDF, take a screenshot of the page, save it as `public/resume-preview.webp` (or save as `.png` and change `/resume-preview.webp` to `/resume-preview.png` in `src/app/page.tsx`).
   If you have poppler installed: `pdftoppm -r 150 -png -singlefile public/Nilesh_Kumar_Nayak_Resume.pdf public/resume-preview`
3. If your Google Drive link changed, update `resumeDrive` in `src/data/profile.ts`.
4. `git add -A`, `git commit -m "Update resume"`, `git push`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot read properties of undefined (reading 'ReactCurrentOwner')` | Mixed package versions (an old 3D library with React 19). Use this project's `package.json` as-is: delete `node_modules` and `package-lock.json`, then run `npm install` again. Don't merge it into another project's `package.json`. |
| `npm : ... running scripts is disabled on this system` | Run once in PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, answer `Y`, then retry. |
| `'node' is not recognized` | Restart the computer after installing Node.js. |
| `Port 3000 is in use` | Close the other terminal running the site, or run `npm run dev -- -p 3001` and open localhost:3001. |
| `npm install` fails with network / `ETIMEDOUT` | Check your internet or VPN, then run `npm install` again. |
| Build error mentioning `profile.ts` | Usually a missing quote, comma or bracket after an edit. The error shows the line number. |
| The 3D scene doesn't appear (project chips show instead) | That's the built-in fallback: the device has WebGL off or unsupported, or "reduce motion" is on. To see the 3D, turn on Chrome → Settings → System → "Use graphics acceleration". |
| "Live activity" shows nothing on the live site | GitHub shows only the last 90 days of public pushes; push something and wait up to 2 minutes. Add `GITHUB_TOKEN` if it says the rate limit was hit. |
| Message box opens the email app instead of sending | `RESEND_API_KEY` isn't set, or you didn't redeploy after adding it. |
| Messages don't arrive | Check Gmail's Spam folder. Without a verified domain in Resend, messages only go to the email you signed up to Resend with. |
| Vercel build fails but `npm run build` works locally | In Vercel → Settings → General, set Node.js Version to 20.x, then redeploy. |

---

## Handy commands

```powershell
npm run dev      # run locally with live reload (http://localhost:3000)
npm run build    # check the production build
npm run start    # run the production build locally (after build)
git add -A; git commit -m "message"; git push   # publish your changes
```
