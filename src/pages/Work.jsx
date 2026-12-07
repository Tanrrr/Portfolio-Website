import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { PROJECTS } from '../data/projects';

const featured = PROJECTS.find(p => p.featured);
const rest = PROJECTS.filter(p => !p.featured);

// one real week from a live Yahoo league, rebuilt in the site's own type instead of screenshotted
const WEEK = {
  label: 'Week 9 · Final',
  you: { team: 'The Boldyguard', score: '452.7', share: 49.4 },
  them: { team: 'The PDO Regressors', score: '463.9', share: 50.6 },
  margin: '−11.2',
  summary: 'An 11.2-point loss. 5–4 on the season, GG Faulking EZ next.',
  stats: [
    { value: 'No. 1', label: 'Power rank', note: 'best three-week average in the league' },
    { value: '−0.1', label: 'Luck index', note: '5 wins; the scores alone earn 5.1' },
  ],
};

const PIPELINE = [
  { name: 'Yahoo & ESPN', note: 'OAuth-linked leagues, per user' },
  { name: 'EventBridge', note: 'Daily cron fans out one job per league' },
  { name: 'SQS → sync Lambda', note: 'Pulls rosters, scores, matchups', dlq: true },
  { name: 'SQS → compute Lambda', note: 'Power ranks, luck index, recaps', dlq: true },
  { name: 'DynamoDB', note: 'One table of published analytics' },
  { name: 'API Gateway + Clerk JWT', note: 'Each user reads only their own leagues', end: true },
];

function Matchup() {
  const { you, them } = WEEK;
  return (
    <figure className="lg:col-span-7" aria-label={`IceIQ matchup, ${WEEK.label}: ${you.team} ${you.score}, ${them.team} ${them.score}`}>
      <div className="flex items-baseline justify-between gap-4 text-[16px] font-medium md:text-[19px]">
        <span>{you.team} <span className="font-light text-dim">(you)</span></span>
        <span className="text-right">{them.team}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-3">
        <span className="text-[56px] font-extrabold leading-[.85] tracking-[-0.045em] text-bone/40 md:text-[104px] xl:text-[128px]">{you.score}</span>
        <span className="order-last w-full pb-2 text-center sm:order-none sm:w-auto">
          <span className="block text-[13px] font-light text-dim">Margin</span>
          <span className="font-mono text-[18px] tabular-nums md:text-[24px]">{WEEK.margin}</span>
        </span>
        <span className="text-[56px] font-extrabold leading-[.85] tracking-[-0.045em] md:text-[104px] xl:text-[128px]">{them.score}</span>
      </div>
      <div className="mt-8 flex h-2 gap-[3px]" aria-hidden="true">
        <i className="block bg-dim" style={{ width: `${you.share}%` }} />
        <i className="block flex-1 bg-signal" />
      </div>
      <div className="mt-3 flex justify-between font-mono text-[12px] tabular-nums text-dim">
        <span>{you.share}%</span><span>{WEEK.label}</span><span>{them.share}%</span>
      </div>
      <p className="rule mt-7 pt-5 text-[18px] font-light md:text-[20px]">{WEEK.summary}</p>
      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        {WEEK.stats.map(s => (
          <div key={s.label}>
            <dt className="text-[14px] font-light text-dim">{s.label}</dt>
            <dd className="mt-1 text-[36px] font-bold leading-none tracking-[-0.03em]">{s.value}</dd>
            <dd className="mt-2 text-[15px] font-light text-dim">{s.note}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-8 text-[14px] font-light text-dim">One week from a live Yahoo hockey league, as IceIQ reports it.</figcaption>
    </figure>
  );
}

function Pipeline() {
  return (
    <div className="lg:col-span-5 lg:pl-6">
      <p className="mb-6 text-[15px] font-light text-dim">How a day of data moves</p>
      <ol className="relative pl-[34px] before:absolute before:bottom-[10px] before:left-[5px] before:top-[10px] before:w-px before:bg-bone/25">
        <i className="pipe-dot" aria-hidden="true" />
        <i className="pipe-dot" aria-hidden="true" style={{ animationDelay: '-1.33s' }} />
        <i className="pipe-dot" aria-hidden="true" style={{ animationDelay: '-2.66s' }} />
        {PIPELINE.map(n => (
          <li key={n.name} className={`relative ${n.end ? '' : 'pb-7'}`}>
            <span aria-hidden="true" className={`absolute -left-[34px] top-2 h-[11px] w-[11px] border ${n.end ? 'border-signal bg-signal' : 'border-bone bg-navy'}`} />
            <span className="block text-[19px] font-semibold md:text-[20px]">{n.name}</span>
            <span className="mt-0.5 block text-[15px] font-light text-dim">
              {n.note}{n.dlq && <span className="text-signal"> · dead-letter queue</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Featured() {
  return (
    <article id="iceiq" className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h3 className="text-[64px] font-extrabold leading-[.9] tracking-[-0.04em] md:text-[96px]">
          {featured.title}
        </h3>
        <p className="mt-4 text-[22px] font-normal text-signal md:text-[26px]">{featured.tagline}</p>
      </div>
      <p className="text-[40px] font-extralight leading-[1.1] tracking-[-0.02em] md:text-[52px] lg:col-span-5 lg:pt-3">
        <span className="block"><span className="font-bold">{featured.metrics[0].value}</span> active users.</span>
        <span className="block"><span className="font-bold">{featured.metrics[1].value}</span> a month to run.</span>
      </p>

      <Matchup />
      <Pipeline />

      <p className="max-w-[62ch] text-[17px] leading-[1.65] text-bone/85 lg:col-span-7">{featured.description}</p>
      <div className="lg:col-span-5">
        <p className="text-[16px] leading-relaxed text-dim">
          Built with {featured.stack.join(', ')}. Critical flows covered by Playwright E2E.
        </p>
        <a href={featured.live} target="_blank" rel="noopener noreferrer" className="btn btn-solid mt-6">
          Open IceIQ <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

// sky hues a hovered row tints the background toward: teal, pink, indigo (the shader's own palette)
const SKY_HUES = [[0.30, 0.50, 0.60], [0.88, 0.14, 0.29], [0.23, 0.26, 0.60]];
const tintSky = hue => window.dispatchEvent(new CustomEvent('sky:tint', { detail: hue }));

const ROW = 'group grid gap-3 md:grid-cols-12 md:items-baseline md:gap-8';

function ProjectRow({ project, hue }) {
  const linked = Boolean(project.github);
  const hover = linked ? 'group-hover:text-signal' : '';
  const source = <Source linked={linked} />;
  // projects with a headline stat get the full row; the rest collapse to one line
  const body = project.stat ? (
    <>
      <span className="md:col-span-4">
        <span className={`block text-[40px] font-bold leading-none tracking-[-0.03em] transition-colors duration-300 md:text-[52px] ${hover}`}>
          {project.title}
        </span>
        <span className="mt-4 block text-[15px] font-light text-dim">
          <span className="font-mono text-[22px] font-medium tabular-nums text-bone">{project.stat.value}</span> {project.stat.label}
        </span>
      </span>
      <span className="md:col-span-6">
        <span className="block text-[19px] font-medium">{project.tagline}</span>
        <span className="mt-2 block max-w-[60ch] text-[16px] leading-relaxed text-bone/75">{project.outcome}</span>
        <span className="mt-3 block text-[14px] text-dim">{project.stack.join(' · ')}</span>
      </span>
      {source}
    </>
  ) : (
    <>
      <span className={`text-[26px] font-semibold leading-none tracking-[-0.02em] transition-colors duration-300 md:col-span-4 md:text-[30px] ${hover}`}>
        {project.title}
      </span>
      <span className="text-[16px] text-bone/75 md:col-span-6">
        {project.tagline} <span className="text-dim">· {project.stack.join(' · ')}</span>
      </span>
      {source}
    </>
  );
  const pad = project.stat ? 'py-10' : 'py-5';
  return (
    <li
      className="rule"
      onPointerEnter={() => tintSky(hue)}
      onPointerLeave={() => tintSky(null)}
      onFocus={() => tintSky(hue)}
      onBlur={() => tintSky(null)}
    >
      {linked ? (
        <a href={project.github} target="_blank" rel="noopener noreferrer" className={`${ROW} ${pad}`}>{body}</a>
      ) : (
        <div className={`${ROW} ${pad}`}>{body}</div>
      )}
    </li>
  );
}

function Source({ linked }) {
  return linked ? (
    <span className="inline-flex items-center gap-2 text-[15px] text-dim transition-colors group-hover:text-signal md:col-span-2 md:justify-end">
      <FiGithub aria-hidden="true" /> Source
      <FiArrowUpRight aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </span>
  ) : (
    <span className="text-[15px] font-light text-dim md:col-span-2 md:text-right">Private repo</span>
  );
}

export default function Work() {
  return (
    <section id="work" className="px-5 py-28 md:px-10 md:py-32">
      <h2 className="sr-only">Work</h2>
      <Featured />
      {/* chapter break: the sky surfaces between the flagship and the rest of the work */}
      <div data-sky-break className="pt-32 md:pt-44">
        <h3 className="mb-6 text-[28px] font-semibold tracking-tight md:text-[34px]">More things I've built</h3>
        <ul className="border-b border-bone/15">
          {rest.map((p, i) => <ProjectRow key={p.id} project={p} hue={SKY_HUES[i % SKY_HUES.length]} />)}
        </ul>
      </div>
    </section>
  );
}
