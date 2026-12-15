import { useLang } from '../i18n';

const Footer = () => {
  const { t } = useLang();

  return (
    <footer className="room bg-room text-room-muted">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-4 border-t border-room-line px-5 py-8 text-sm sm:px-8">
        <p>{t.footer.built}</p>
        <p className="tabular">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
};

export default Footer;
