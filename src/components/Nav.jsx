import { useEffect, useRef, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { NAV, RESUME } from '../data/site';

// Navigation as an instrument readout: one mono line top-left that names where you are, like a depth gauge.
// Clicking it drops the section list. No bar, no tabs.
function useSection() {
  const [state, setState] = useState({ active: null, below: false });
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const hit = [...NAV].reverse().find(({ href }) => {
        const el = document.querySelector(href);
        return el && el.getBoundingClientRect().top <= vh * 0.4;
      });
      setState({ active: hit ?? null, below: y > vh * 0.6 });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return state;
}

export default function Nav() {
  const { active, below } = useSection();
  const menu = useRef(null);
  const close = () => { if (menu.current) menu.current.open = false; };

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-night via-night/70 to-transparent transition-opacity duration-500 ${below ? 'opacity-100' : 'opacity-0'}`}
      />

      <header className="fixed inset-x-0 top-0 z-20 flex items-start justify-between px-5 py-4 font-mono text-[12px] uppercase tracking-[0.14em] md:px-10 md:py-6 md:text-[13px]">
        <details ref={menu} className="group relative">
          <summary className="flex cursor-pointer list-none items-baseline gap-3 text-bone [&::-webkit-details-marker]:hidden">
            <span className="transition-colors hover:text-signal"><span className="hidden sm:inline">Tanner </span>Bronson</span>
            <span aria-hidden="true" className="text-bone/35">—</span>
            <span className="text-bone/70">
              <span className="text-signal">§</span> {active ? active.label : 'Top'}
            </span>
            <span aria-hidden="true" className="text-bone/40 transition-transform group-open:rotate-180">▾</span>
          </summary>
          <nav aria-label="Sections" className="-ml-4 mt-3 flex flex-col gap-2.5 border-l border-bone/20 bg-night/95 py-3 pl-8 pr-6">
            {NAV.map(({ label, href }, i) => (
              <a
                key={href}
                href={href}
                onClick={close}
                aria-current={active?.href === href ? 'location' : undefined}
                className={`transition-colors hover:text-signal ${active?.href === href ? 'text-bone' : 'text-bone/55'}`}
              >
                <span className="text-bone/35">0{i + 1}</span> {label}
              </a>
            ))}
          </nav>
        </details>
        <a href={RESUME.href} download={RESUME.filename} className="inline-flex items-center gap-1.5 text-bone transition-colors hover:text-signal">
          Resume <FiDownload aria-hidden="true" size={14} />
        </a>
      </header>
    </>
  );
}
