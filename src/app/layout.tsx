import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { person } from "@/data/profile";
import { themeBoot, themeCss } from "@/data/themes";
import SiteHeader from "@/components/SiteHeader";
import Ambient from "@/components/Ambient";
import CommandPalette from "@/components/CommandPalette";
import ChatWidget from "@/components/ChatWidget";
import EasterEggs from "@/components/EasterEggs";

// Set NEXT_PUBLIC_SITE_URL in Vercel if your address is different.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://nileshnayak.vercel.app";
const title = `${person.name} · Software Engineer`;
const description =
  "Software engineer building distributed systems, a verified GPU compiler and LLM agents. M.Tech IT at IIIT Allahabad, open to SWE and AI engineering roles.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${person.name}` },
  description,
  keywords: [
    "Nilesh Kumar Nayak",
    "Nilesh Nayak",
    "software engineer",
    "IIIT Allahabad",
    "distributed systems",
    "compiler",
    "LLM agents",
    "RAG",
    "portfolio",
  ],
  authors: [{ name: person.name, url: siteUrl }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: person.name,
    title,
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  url: siteUrl,
  email: `mailto:${person.email}`,
  jobTitle: "Software Engineer",
  description,
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "Indian Institute of Information Technology, Allahabad",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Madan Mohan Malaviya University of Technology",
    },
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Prayagraj",
    addressCountry: "IN",
  },
  sameAs: [person.links.github, person.links.linkedin, person.links.leetcode],
  knowsAbout: [
    "Distributed systems",
    "Compilers",
    "LLM agents",
    "Retrieval-augmented generation",
    "Java",
    "C++",
    "Python",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {/* Theme CSS + boot script sit at the top of <body>, not in <head>: browser extensions inject
            their own tags into <head>, which shifts React's nodes and causes hydration warnings. */}
        <style
          id="theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss }}
          suppressHydrationWarning
        />
        <script
          id="theme-boot"
          dangerouslySetInnerHTML={{ __html: themeBoot }}
          suppressHydrationWarning
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personLd).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-mint focus:px-4 focus:py-2 focus:text-onaccent"
        >
          Skip to content
        </a>
        <Ambient />
        <SiteHeader />
        <div id="main">{children}</div>
        <footer className="border-t border-line px-4 py-8 text-center text-[13px] text-mute">
          © {new Date().getFullYear()} {person.name} · Press{" "}
          <kbd className="rounded border border-line px-1.5">Ctrl K</kbd> to
          search · Built with Next.js and Three.js
        </footer>
        <CommandPalette />
        <ChatWidget />
        <EasterEggs />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
