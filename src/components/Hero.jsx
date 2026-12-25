import { useState } from 'react';
import { useLang } from '../i18n';
import { works } from '../content';
import Plate from './Plate';

const Hero = () => {
  const { t } = useLang();
  const [view, setView] = useState({ active: works[0].id, prev: null });

  const show = (id) =>
    setView((v) => (v.active === id ? v : { active: id, prev: v.active }));

  const current = works.find((w) => w.id === view.active);
  const number = String(works.indexOf(current) + 1).padStart(2, '0');

  return (
    <section id="top" className="mx-auto grid max-w-page gap-14 px-5 pb-20 pt-14 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-12 lg:pt-10">
      <div className="lg:col-span-5">
        <h1 className="text-[clamp(3rem,6.6vw,5.25rem)] font-semibold leading-[0.92] tracking-[-0.035em]">
          <span className="block">Alejandro</span> <span className="block">Sobarzo</span>
        </h1>
        <p className="mt-6 text-xl font-medium tracking-tight">{t.hero.role}</p>
        <p className="mt-3 max-w-[38ch] text-lg leading-relaxed text-ink-2">{t.hero.statement}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a
            href="#work"
            className="bg-ink px-5 py-3 font-medium text-wall transition-colors hover:bg-ink/85"
          >
            {t.hero.seeWork}
          </a>
          <a
            href="#contact"
            className="py-3 font-medium underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink"
          >
            {t.hero.contact}
          </a>
        </div>

        <div className="mt-10">
          <h2 className="text-sm font-medium text-ink-2">{t.hero.checklist}</h2>
          <ol className="mt-3 border-t border-line">
            {works.map((w, i) => (
              <li key={w.id} className="border-b border-line">
                <a
                  href={`#${w.id}`}
                  onMouseEnter={() => show(w.id)}
                  onFocus={() => show(w.id)}
                  aria-current={view.active === w.id ? 'true' : undefined}
                  className="group grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-3 py-3"
                >
                  <span className="tabular text-sm text-ink-2">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={`font-semibold tracking-tight transition-colors lg:text-lg ${
                          view.active === w.id ? 'text-ink' : 'lg:text-ink-2 group-hover:text-ink'
                        }`}
                      >
                        {w.title}
                      </span>{' '}
                      {w.demo && <span className="text-sm text-ink-2">{t.hero.live}</span>}
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-2">{w.medium}</span>
                  </span>
                  <span className="tabular text-sm text-ink-2">{w.year}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <figure className="hidden lg:col-span-7 lg:block" aria-hidden="true">
        <div className="relative">
          {works.map((w, i) => (
            <div
              key={w.id}
              className={`plate-layer ${i === 0 ? 'relative' : 'absolute inset-0'}`}
              data-state={view.active === w.id ? 'active' : view.prev === w.id ? 'prev' : 'idle'}
            >
              <Plate work={w} eager={i === 0} />
            </div>
          ))}
        </div>
        <figcaption className="mt-4 flex items-baseline gap-4 text-sm">
          <span className="tabular text-ink-2">{number}</span>
          <span className="font-semibold">{current.title}</span>
          <span className="tabular text-ink-2">{current.year}</span>
          <span className="ml-auto text-ink-2">{current.medium}</span>
        </figcaption>
      </figure>
    </section>
  );
};

export default Hero;
