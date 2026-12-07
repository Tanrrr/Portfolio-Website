const HIGHLIGHTS = [
  'Built a self-service React app that let 5 engineering teams deploy and manage their own alarm configurations, replacing a manual process.',
  'Developed automation with AWS Lambda and CloudWatch to provision alarm points programmatically, reducing hands-on setup per team.',
  'Collaborated in an Agile team on iterative delivery and rapid problem-solving.',
];

export default function Experience() {
  return (
    <section id="experience" data-sky-break className="grid gap-10 px-5 py-28 md:grid-cols-12 md:px-10 md:py-32">
      <div className="md:col-span-5">
        <h2 className="text-[64px] font-extrabold leading-[.9] tracking-[-0.04em] md:text-[96px]">Amazon</h2>
        <p className="mt-4 text-[22px] font-extralight md:text-[26px]">Software Engineer Intern</p>
        <p className="mt-3 font-mono text-[14px] text-dim">May – July 2025</p>
      </div>
      <ul className="md:col-span-7 md:pt-3">
        {HIGHLIGHTS.map(item => (
          <li key={item} className="rule py-6 text-[19px] leading-[1.6] text-bone/90 first:border-t-0 first:pt-0">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
