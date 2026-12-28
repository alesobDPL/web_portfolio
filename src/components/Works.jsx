import { useLang } from '../i18n';
import { works } from '../content';
import Plate from './Plate';
import { ArrowIcon } from './Icons';

const TextLink = ({ href, children }) => (
  <a
    href={href}
    className="inline-flex items-center gap-1.5 font-medium underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink"
  >
    {children}
    <ArrowIcon />
  </a>
);

const Work = ({ work, index }) => {
  const { lang, t } = useLang();
  const item = t.work.items[work.id];
  const number = String(index + 1).padStart(2, '0');

  return (
    <article id={work.id} aria-labelledby={`${work.id}-title`} className="border-t border-line pt-10 lg:pt-14">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Plate work={work} />
        </div>

        <div className="lg:col-span-5 lg:pt-2">
          <h3 id={`${work.id}-title`} className="text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.03em]">
            {work.title}
          </h3>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
            <dt className="text-ink-2">{t.work.number}</dt>
            <dd className="tabular">{number}</dd>
            <dt className="text-ink-2">{t.work.year}</dt>
            <dd className="tabular">{work.year}</dd>
            <dt className="text-ink-2">{t.work.medium}</dt>
            <dd>{work.medium}</dd>
          </dl>
          <p className="mt-6 max-w-[42ch] text-xl leading-snug tracking-tight">{item.summary}</p>
          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
            {work.demo && (
              <TextLink href={work.demoLang ? work.demo : `${work.demo}/${lang}`}>{item.demo ?? t.work.demo}</TextLink>
            )}
            <TextLink href={work.source}>{t.work.source}</TextLink>
          </div>
        </div>
      </div>

      <dl className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-3 md:gap-10">
        {[
          [t.work.problem, item.problem],
          [t.work.built, item.built],
          [t.work.hard, item.hard],
        ].map(([label, text]) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd className="mt-2 leading-relaxed text-ink-2">{text}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
};

const Works = () => {
  const { t } = useLang();

  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-page px-5 py-20 sm:px-8 lg:py-28">
      <div className="mb-14 grid gap-4 lg:grid-cols-12 lg:gap-10">
        <h2 id="work-title" className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-none tracking-[-0.035em] lg:col-span-5">
          {t.work.heading}
        </h2>
        <p className="max-w-[48ch] text-lg leading-relaxed text-ink-2 lg:col-span-7 lg:pt-3">{t.work.intro}</p>
      </div>
      <div className="space-y-20 lg:space-y-28">
        {works.map((w, i) => (
          <Work key={w.id} work={w} index={i} />
        ))}
      </div>
    </section>
  );
};

export default Works;
