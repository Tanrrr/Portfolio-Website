import DitherSky from './components/DitherSky';
import Nav from './components/Nav';
import Hero from './pages/Hero';
import Work from './pages/Work';
import Experience from './pages/Experience';
import About from './pages/About';
import Contact from './pages/Contact';

export default function App() {
  return (
    <>
      <DitherSky />
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30 focus:bg-bone focus:px-4 focus:py-2 focus:text-night">
        Skip to work
      </a>
      <Nav />
      <main className="mx-auto max-w-[1600px]">
        <Hero />
        <Work />
        <Experience />
        <About />
        <Contact />
      </main>
    </>
  );
}
