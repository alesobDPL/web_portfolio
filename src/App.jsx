import { LangProvider } from './i18n';
import Header from './components/Header';
import Hero from './components/Hero';
import Works from './components/Works';
import Stack from './components/Stack';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';

const App = ({ initialLang }) => (
  <LangProvider initialLang={initialLang}>
    <Header />
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <Hero />
      <Works />
      <Stack />
      <About />
      <Contact />
    </main>
    <Footer />
  </LangProvider>
);

export default App;
