import { ogCard, ogSize } from '@/lib/og';

export const alt = 'Nilesh Kumar Nayak, software engineer';
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return ogCard({
    eyebrow: 'Open to SWE and AI engineering roles',
    title: 'Nilesh Kumar Nayak',
    subtitle: 'Distributed systems, a verified GPU compiler and LLM agents. M.Tech IT, IIIT Allahabad.',
  });
}
