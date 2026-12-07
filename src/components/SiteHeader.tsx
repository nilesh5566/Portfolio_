import ThemeSwitcher from './ThemeSwitcher';
import SoundToggle from './SoundToggle';
import MobileMenu from './MobileMenu';
import { PaletteButton } from './CommandPalette';
import { person } from '@/data/profile';

const nav: [string, string][] = [['/#work', 'Projects'], ['/#activity', 'Live activity'], ['/#leetcode', 'LeetCode'], ['/blog', 'Writing'], ['/#resume', 'Resume'], ['/#contact', 'Contact']];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <a href="/" className="inline-flex min-h-[44px] items-center whitespace-nowrap font-display text-lg font-bold">{person.short}<span className="text-mint">.</span></a>
        <nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
          {nav.map(([h, l]) => (
            <a key={h} href={h} className="whitespace-nowrap rounded-lg px-2.5 py-2.5 text-[15px] text-mute hover:bg-white/5 hover:text-white xl:px-3">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <PaletteButton />
          <span className="hidden sm:block"><SoundToggle /></span>
          <ThemeSwitcher />
          <MobileMenu links={nav} />
        </div>
      </div>
    </header>
  );
}
