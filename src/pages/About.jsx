// only what the projects and the Amazon work on this page back up
const SKILLS = [
  { category: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'SQL'] },
  { category: 'Frameworks', items: ['React', 'Next.js', 'Node.js', 'FastAPI'] },
  { category: 'Cloud & data', items: ['AWS (Lambda, API Gateway, SQS, EventBridge, DynamoDB, CloudWatch)', 'Supabase', 'DuckDB'] },
  { category: 'Tools', items: ['Docker', 'Playwright', 'pandas', 'LightGBM', 'Linux', 'Git'] },
];

export default function About() {
  return (
    <section id="about" data-sky-break className="grid gap-12 px-5 py-28 md:grid-cols-12 md:px-10 md:py-32">
      <div className="md:col-span-7">
        <h2 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em] md:text-[56px]">
          I like owning the whole thing, from the queue to the button.
        </h2>
        <p className="mt-8 max-w-[62ch] text-[19px] leading-[1.65] text-bone/85">
          I'm a Computer Science student at the University of Alberta (B.Sc., expected 2028) and a
          software engineer who builds end to end: serverless backends on AWS, the frontends on top of
          them, and the tests that keep both honest. Most of my projects started as tools for
          my fantasy leagues; the rest scratch an itch at home.
        </p>
      </div>
      <dl className="md:col-span-5 md:pt-4">
        {SKILLS.map(({ category, items }) => (
          <div key={category} className="rule grid grid-cols-[9rem_1fr] gap-4 py-5">
            <dt className="text-[16px] text-dim">{category}</dt>
            <dd className="text-[17px] leading-relaxed">{items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
