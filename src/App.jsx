import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduced } from './lib/motion';
import { createFlood } from './lib/pixels';
import Nav from './components/Nav';
import Loader from './components/Loader';
import Footer from './components/Footer';
import Home from './pages/Home';

const loadWork = () => import('./pages/Work');
const loadAbout = () => import('./pages/About');
const loadIndustry = () => import('./pages/Industry');
const loadCase = () => import('./pages/Case');
const Work = lazy(loadWork);
const About = lazy(loadAbout);
const Industry = lazy(loadIndustry);
const Case = lazy(loadCase);
const CODE = { '/work': loadWork, '/about': loadAbout, '/industry': loadIndustry, '/case': loadCase };
const pageOf = (p) => (p.startsWith('/work/') ? '/case' : p);
const LABEL = { '/': 'Home', '/work': 'Work', '/about': 'About', '/industry': 'Industry', '/case': 'Reading' };

function useLenis() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (reduced()) return undefined;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(500, 33);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { gsap.ticker.remove(tick); lenis.destroy(); window.lenis = null; };
  }, []);
}

function Pages() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const canvas = useRef(null);
  const flood = useRef(null);
  const [label, setLabel] = useState('');

  useEffect(() => { flood.current = createFlood(canvas.current); return () => flood.current.destroy(); }, []);

  useEffect(() => {
    if (location.pathname === shown.pathname) { setShown(location); return undefined; }
    let alive = true;
    (async () => {
      window.lenis?.stop();
      setLabel(LABEL[pageOf(location.pathname)] || '');
      await Promise.all([flood.current.cover(), CODE[pageOf(location.pathname)]?.()]);
      if (alive) setShown(location);
    })();
    return () => { alive = false; };
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    window.lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    if (!label) return;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      setTimeout(async () => {
        setLabel('');
        await flood.current.reveal();
        window.lenis?.start();
      }, 140);
    });
  }, [shown.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <canvas ref={canvas} className="flood" aria-hidden="true" />
      <div className={`flood-label${label ? ' on' : ''}`} aria-hidden="true">{label}</div>
      <main key={shown.pathname}>
        <Suspense fallback={<div style={{ height: '100vh' }} />}>
          <Routes location={shown}>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:id" element={<Case />} />
            <Route path="/about" element={<About />} />
            <Route path="/industry" element={<Industry />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  useLenis();
  return (
    <BrowserRouter>
      <Loader />
      <Nav />
      <Pages />
    </BrowserRouter>
  );
}
