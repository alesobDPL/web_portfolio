import { Fragment } from 'react';
import { useLang } from '../i18n';

const rows = [
  ['clientes.rut', 'identifier', 'personal', '0.98'],
  ['clientes.nombre', 'name', 'personal', '0.95'],
  ['clientes.email', 'contact', 'personal', '0.99'],
  ['clientes.telefono', 'contact', 'personal', '0.93'],
  ['pedidos.notas', 'free text', 'ambiguous', '0.61'],
  ['pedidos.total', 'amount', 'non-personal', '0.97'],
];

const pad = (s, n) => s.padEnd(n, ' ');

// A phone has no room for the category at 12 px, so below sm it is left out.
const line = (column, category, verdict, confidence) => (
  <>
    {pad(column, 18)}
    <span className="hidden sm:inline">{' ' + pad(category, 12)}</span>
    {pad(verdict, 13)}
    <span className="hidden sm:inline"> </span>
    {confidence}
    {'\n'}
  </>
);

const Terminal = ({ label }) => (
  <div className="flex w-full flex-col bg-room text-wall sm:aspect-[16/10]">
    <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-room-line px-2 py-2.5 text-xs text-room-muted min-[360px]:px-4">
      <span>rastro</span>
      <span>{label}</span>
    </div>
    <pre className="flex-1 overflow-hidden whitespace-pre-wrap px-2 py-3 font-mono text-xs leading-[1.7] min-[360px]:px-4 sm:whitespace-pre lg:py-4 lg:text-[clamp(0.55rem,1.05vw,0.8125rem)]">
      <span className="text-room-muted">$ </span>rastro scan --schema clientes -o scan.json{'\n'}
      <span className="text-room-muted">{'2 tables · 14 columns · read-only sample of 50 rows\n\n'}</span>
      <span className="text-room-muted">{line('column', 'category', 'verdict', 'conf.')}</span>
      {rows.map((r) => (
        <Fragment key={r[0]}>{line(...r)}</Fragment>
      ))}
      {'\n'}
      <span className="text-room-muted">sample  </span>
      {'"Entregar a <NOMBRE>, llamar al <TELEFONO>"\n'}
      <span className="text-room-muted">{'Report written to scan.json · every value masked'}</span>
    </pre>
  </div>
);

// A work shown the way a print is hung: white mat, hairline fillet around the image.
const Plate = ({ work, eager = false }) => {
  const { t } = useLang();
  const alt = t.work.items[work.id].alt;

  return (
    <div className="border border-line bg-mat p-[clamp(0.75rem,3.2%,2.5rem)]">
      <div className="ring-1 ring-ink/15">
        {work.plate.kind === 'terminal' ? (
          <Terminal label={t.work.synthetic} />
        ) : (
          <img
            src={work.plate.src}
            width={work.plate.width}
            height={work.plate.height}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="block aspect-[16/10] w-full object-cover object-top"
          />
        )}
      </div>
    </div>
  );
};

export default Plate;
