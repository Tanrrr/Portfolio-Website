import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { NAV, RESUME } from '../data/site';

export default function Nav() {
  const [solid, setSolid] = useState(false);

  // over the hero the nav floats on the sky; once text scrolls under it, it gets a night backing
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 transition-colors duration-300 md:px-10 md:py-6 ${
        solid ? 'bg-night border-b border-bone/10' : 'border-b border-transparent'
      }`}
    >
      <a href="#top" className="text-[17px] font-light tracking-tight text-bone transition-colors hover:text-signal">
        Tanner Bronson
      </a>
      <nav aria-label="Primary" className="flex items-center gap-4 text-[16px] font-light md:gap-9">
        {NAV.map(({ label, href }) => (
          <a key={href} href={href} className={`text-bone/85 transition-colors hover:text-signal ${href === "#contact" ? "" : "hidden sm:inline"}`}>
            {label}
          </a>
        ))}
        <a href={RESUME.href} download={RESUME.filename} className="inline-flex items-center gap-1.5 font-medium text-bone transition-colors hover:text-signal">
          Resume <FiDownload aria-hidden="true" size={15} />
        </a>
      </nav>
    </header>
  );
}
