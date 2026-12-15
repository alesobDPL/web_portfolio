import { useLang } from '../i18n';

const About = () => {
  const { t } = useLang();

  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line">
      <div className="mx-auto grid max-w-page gap-8 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <h2 id="about-title" className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-none tracking-[-0.035em] lg:col-span-4">
          {t.about.heading}
        </h2>
        <div className="max-w-[60ch] space-y-5 text-xl leading-relaxed tracking-tight lg:col-span-7">
          {t.about.body.map((p, i) => (
            <p key={i} className={i === 0 ? '' : 'text-ink-2'}>
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
