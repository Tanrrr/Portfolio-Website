import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { NAV, RESUME } from '../data/site';

// The page is a descent through the sky, so navigation is an altimeter: a rail in the left gutter that maps the
// whole page to scale, each section marked where it really sits, a marker for where you are now.
function useDepth() {
  const [state, setState] = useState({ progress: 0, marks: [], active: null, below: false });
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const H = Math.max(document.documentElement.scrollHeight, 1);
      const vh = window.innerHeight;
      const y = window.scrollY;
      const marks = NAV.map(({ label, href }) => {
        const el = document.querySelector(href);
        return { label, href, top: el ? el.getBoundingClientRect().top + y : 0 };
      });
      const active = [...marks].reverse().find(m => m.top <= y + vh * 0.4)?.href ?? null;
      setState({
        progress: Math.min(1, (y + vh / 2) / H),
        marks: marks.map(m => ({ ...m, pos: m.top / H })),
        active,
        below: y > vh * 0.6,
      });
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
  const { progress, marks, active, below } = useDepth();

  return (
    <>
      {/* no bar: once text scrolls under the corners, the top edge fades to night instead */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-night via-night/70 to-transparent transition-opacity duration-500 ${below ? 'opacity-100' : 'opacity-0'}`}
      />

      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 md:px-10 md:py-6">
        <a href="#top" className="text-[17px] font-light tracking-tight text-bone transition-colors hover:text-signal">
          Tanner Bronson
        </a>
        <div className="flex items-center gap-5 text-[16px]">
          <a href="#contact" className="font-light text-bone/85 transition-colors hover:text-signal md:hidden">Contact</a>
          <a href={RESUME.href} download={RESUME.filename} className="inline-flex items-center gap-1.5 font-medium text-bone transition-colors hover:text-signal">
            Resume <FiDownload aria-hidden="true" size={15} />
          </a>
        </div>
      </header>

      <nav aria-label="Sections" className="fixed bottom-12 left-0 top-24 z-20 hidden w-7 md:block">
        <span aria-hidden="true" className="absolute inset-y-0 left-[9px] w-px bg-bone/20" />
        {/* you are here */}
        <span
          aria-hidden="true"
          className="absolute left-[6px] h-[7px] w-[7px] -translate-y-1/2 bg-signal transition-[top] duration-150 ease-out"
          style={{ top: `${progress * 100}%` }}
        />
        {marks.map(({ label, href, pos }) => {
          const here = href === active;
          return (
            <a
              key={href}
              href={href}
              aria-current={here ? 'location' : undefined}
              className="group absolute left-0 flex w-7 flex-col items-start"
              style={{ top: `${pos * 100}%` }}
            >
              <span aria-hidden="true" className={`ml-[5px] h-px w-[9px] transition-colors ${here ? 'bg-bone' : 'bg-bone/40'}`} />
              <span
                className={`ml-[13px] mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors [writing-mode:vertical-rl] group-hover:text-signal ${here ? 'text-bone' : 'text-bone/45'}`}
              >
                {label}
              </span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
