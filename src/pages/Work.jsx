import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { PROJECTS } from '../data/projects';

const featured = PROJECTS.find(p => p.featured);
const rest = PROJECTS.filter(p => !p.featured);

function Featured() {
  return (
    <article id="iceiq" className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h3 className="text-[64px] font-extrabold leading-[.9] tracking-[-0.04em] md:text-[96px]">
          {featured.title}
        </h3>
        <p className="mt-4 text-[22px] font-extralight text-signal md:text-[26px]">{featured.tagline}</p>
        <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.65] text-bone/85">{featured.description}</p>
        <a href={featured.live} target="_blank" rel="noopener noreferrer" className="btn btn-solid mt-8">
          Open IceIQ <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>

      <div className="lg:col-span-5 lg:pt-4">
        <p className="text-[40px] font-extralight leading-[1.1] tracking-[-0.02em] md:text-[52px]">
          <span className="font-bold">{featured.metrics[0].value}</span> active users.{' '}
          <span className="font-bold">{featured.metrics[1].value}</span> a month to run.
        </p>
        <p className="rule mt-8 pt-5 text-[16px] leading-relaxed text-dim">
          Built with {featured.stack.join(', ')}. Critical flows covered by Playwright E2E.
        </p>
      </div>
    </article>
  );
}

const ROW = 'group grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-8';

function ProjectRow({ project }) {
  const linked = Boolean(project.github);
  const body = (
    <>
      <span className={`text-[40px] font-bold leading-none tracking-[-0.03em] transition-colors duration-300 md:col-span-4 md:text-[52px] ${linked ? 'group-hover:text-signal' : ''}`}>
        {project.title}
      </span>
      <span className="md:col-span-6">
        <span className="block text-[19px] font-medium">{project.tagline}</span>
        <span className="mt-2 block max-w-[60ch] text-[16px] leading-relaxed text-bone/75">{project.outcome}</span>
        <span className="mt-3 block text-[14px] text-dim">{project.stack.join(' · ')}</span>
      </span>
      {linked ? (
        <span className="inline-flex items-center gap-2 text-[15px] text-dim transition-colors group-hover:text-signal md:col-span-2 md:justify-end">
          <FiGithub aria-hidden="true" /> Source
          <FiArrowUpRight aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      ) : (
        <span className="text-[15px] font-light text-dim md:col-span-2 md:text-right">Private repo</span>
      )}
    </>
  );

  return (
    <li className="rule">
      {linked ? (
        <a href={project.github} target="_blank" rel="noopener noreferrer" className={ROW}>{body}</a>
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </li>
  );
}

export default function Work() {
  return (
    <section id="work" className="px-5 py-28 md:px-10 md:py-32">
      <h2 className="sr-only">Work</h2>
      <Featured />
      <div className="mt-24 md:mt-32">
        <h3 className="mb-6 text-[28px] font-semibold tracking-tight md:text-[34px]">More things I've built</h3>
        <ul className="border-b border-bone/15">
          {rest.map(p => <ProjectRow key={p.id} project={p} />)}
        </ul>
      </div>
    </section>
  );
}
