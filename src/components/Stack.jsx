import { useLang } from '../i18n';
import { stack } from '../content';

const Stack = () => {
  const { t } = useLang();

  return (
    <section id="stack" aria-labelledby="stack-title" className="border-t border-line">
      <div className="mx-auto grid max-w-page gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <h2 id="stack-title" className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-none tracking-[-0.035em]">
            {t.stack.heading}
          </h2>
          <p className="mt-5 max-w-[34ch] text-lg leading-relaxed text-ink-2">{t.stack.intro}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-10 lg:col-span-8 lg:grid-cols-3">
          {stack.map((group) => (
            <div key={group.key} className="border-t border-ink pt-4">
              <dt className="text-sm font-medium text-ink-2">{t.stack.groups[group.key]}</dt>
              <dd className="mt-3">
                <ul className="space-y-1.5 text-lg tracking-tight">
                  {group.items.map((item) => (
                    <li key={item}>{t.stack.terms[item] ?? item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Stack;
