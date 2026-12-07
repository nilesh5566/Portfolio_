# Nilesh Kumar Nayak — portfolio

Next.js 16 · React 19 · React Three Fiber 9 · Tailwind · Framer Motion

## Edit content
All text lives in `src/data/profile.ts`. Change it there; no component edits needed.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy on Vercel
1. Push this folder to a new GitHub repo.
2. On vercel.com → Add New → Project → import the repo → Deploy.
3. Optional: add an environment variable `GITHUB_TOKEN` (a GitHub token with no scopes) to raise the GitHub API rate limit.

The "Every repository" section fetches your public repos from GitHub on the server and refreshes every hour, so new repos appear without redeploying.

## Live GitHub activity
The "What I'm shipping right now" section shows your latest pushes with commit messages, refreshed every 2 minutes through a cached server route (`/api/activity`), so visitors never hit GitHub's rate limit themselves.
Add `GITHUB_TOKEN` in Vercel (Settings → Environment Variables) to also show your full one-year contribution graph. A classic token with **no scopes** is enough: github.com/settings/tokens → Generate new token (classic) → tick nothing → Generate.

## Updating the resume
Replace `public/Nilesh_Kumar_Nayak_Resume.pdf`, then regenerate the preview image:
`pdftoppm -r 150 -png -singlefile public/Nilesh_Kumar_Nayak_Resume.pdf public/resume-preview` and convert it to `resume-preview.webp` (or change the `src` in `page.tsx` to the .png).

## Contact form ("Send me a message")
Messages are emailed to you through Resend (free tier: 3,000 emails/month).
1. Sign up at resend.com with nkn33785@gmail.com and create an API key.
2. In Vercel → Settings → Environment Variables, add `RESEND_API_KEY` = your key, then redeploy.
That's it: messages arrive in your Gmail, and "Reply" goes straight to the sender.
Optional: `CONTACT_TO` (a different inbox) and `CONTACT_FROM` (needs a domain verified in Resend; without it, Resend's test sender only delivers to the email you signed up with).

Until `RESEND_API_KEY` is set, the form still works: it opens the visitor's email app with the message already filled in.
Spam protection: a hidden honeypot field and a limit of 3 messages per visitor per 10 minutes.


## Features
- 3D project constellation, 5 color themes, sound effects (off by default)
- Case study page for every project, with animated architecture diagrams (`/projects/<id>`)
- Blog (`/blog`) with share images
- Live GitHub activity and live LeetCode stats
- "Ask about me" AI chat (Groq; falls back to site search with no key)
- Command palette: Ctrl K (Cmd K on Mac)
- Contact form (Resend), resume preview and download
- SEO: sitemap.xml, robots.txt, structured data, share images; Vercel Analytics + Speed Insights
- Easter eggs: the Konami code, and `sudo hire nilesh` in the terminal

See INSTALL.md for setup and the full list of optional keys.
