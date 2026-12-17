import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Ribbons from './components/Ribbons';
import Work from './components/Work';
import Services from './components/Services';
import Freelance from './components/Freelance';
import Credits from './components/Credits';
import Toolkit from './components/Toolkit';
import About from './components/About';
import Contact from './components/Contact';
import Process from './components/Process';
import Reels from './components/Reels';

export default function Home() {
  return (
    <>
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Ribbons />
        <About />
        <Work />
        <Reels />
        <Services />
        <Process />
        <Freelance />
        <Credits />
        <Toolkit />
        <Contact />
      </main>
    </>
  );
}
