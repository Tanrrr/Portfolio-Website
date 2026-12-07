import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import { currentSun } from '../components/sky';
import { RESUME } from '../data/site';
import { PROJECTS } from '../data/projects';

const iceiq = PROJECTS.find(p => p.id === 'iceiq');

// the sun's altitude explains the sky's colour; it moves about a degree every few minutes, so a minute tick is plenty
function useSunAlt() {
  const [alt, setAlt] = useState(() => currentSun().alt);
  useEffect(() => {
    const id = setInterval(() => setAlt(currentSun().alt), 60000);
    return () => clearInterval(id);
  }, []);
  return alt;
}

export default function Hero() {
  const sun = Math.round(useSunAlt());
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-8 pt-28 md:px-10 md:pb-10">
      <h1 className="hero-word select-none font-extrabold uppercase leading-[.8] text-bone">
        <span className="sr-only">Tanner </span>Bronson
      </h1>

      <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[50rem]">
          <p className="text-[24px] font-extralight leading-snug [text-wrap:balance] md:text-[30px] md:leading-[1.25]">
            I build tools for the things I'm into, and keep them running. <span className="md:block">Ex&#8209;Amazon intern, UAlberta CS.</span>
          </p>
          <p className="mt-5 text-[17px] text-bone/90">
            Looking for Summer 2027 software engineering internships <span className="whitespace-nowrap text-dim">· B.Sc. 2028</span>
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={RESUME.href} download={RESUME.filename} className="btn btn-solid">
              Resume <FiDownload aria-hidden="true" size={16} />
            </a>
            <a href="#contact" className="btn btn-ghost">Contact</a>
          </div>
        </div>

        <a href="#iceiq" className="group inline-flex flex-wrap items-baseline gap-x-2 text-[17px] font-light md:justify-end">
          <span>Now showing</span>
          <span className="inline-flex items-center gap-1 font-semibold text-signal">
            {iceiq.title}
            <FiArrowUpRight aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <span className="whitespace-nowrap text-bone/80">
            <span className="font-mono tabular-nums">{iceiq.metrics[0].value}</span> users · <span className="font-mono tabular-nums">{iceiq.metrics[1].value}</span>/mo
          </span>
        </a>
      </div>

      <p className="mt-10 font-mono text-[14px] tabular-nums text-bone/80">Edmonton, AB · 53.55° N 113.49° W <span className="whitespace-nowrap">· sky facing 12.5° NNE</span>{' '}
        <span className="whitespace-nowrap">· sun {sun < 0 ? '−' : ''}{Math.abs(sun)}°</span>
      </p>
    </section>
  );
}
