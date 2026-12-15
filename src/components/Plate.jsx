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

const Terminal = ({ label }) => (
  <div className="flex aspect-[16/10] w-full flex-col bg-room text-wall">
    <div className="flex items-center justify-between border-b border-room-line px-4 py-2.5 text-xs text-room-muted">
      <span>rastro</span>
      <span>{label}</span>
    </div>
    <pre className="flex-1 overflow-hidden px-4 py-4 font-mono text-[clamp(0.55rem,1.05vw,0.8125rem)] leading-[1.7]">
      <span className="text-room-muted">$ </span>rastro scan --schema clientes -o scan.json{'\n'}
      <span className="text-room-muted">{'2 tables · 14 columns · read-only sample of 50 rows\n\n'}</span>
      <span className="text-room-muted">{pad('column', 19) + pad('category', 12) + pad('verdict', 14) + 'conf.'}</span>
      {'\n'}
      {rows.map((r) => pad(r[0], 19) + pad(r[1], 12) + pad(r[2], 14) + r[3]).join('\n')}
      {'\n\n'}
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
