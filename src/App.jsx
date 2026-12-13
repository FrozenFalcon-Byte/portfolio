import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduced } from './lib/motion';
import { initButtonFx } from './lib/buttonfx';
import Contact from './components/Contact';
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
// the flood takes the colours of the page it opens onto (see .theme-work / .theme-ind)
const FLOOD = { '/work': ['#ffffff', '#ff9b91', '#ff3b2f'], '/industry': ['#ffffff', '#82dfae', '#10b866'] };
const LABEL = { '/': 'Home', '/work': 'Work', '/about': 'About', '/industry': 'Industry', '/case': 'Reading' };

function useLenis() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true, syncTouch: false });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(500, 33);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    /* Motion blur: a GPU blur on the page scaled by scroll speed, eased in
       and out, and removed entirely at rest so nothing pays for it then. */
    let amt = 0, on = false;
    const blur = () => {
      const target = Math.min(Math.max(Math.abs(lenis.velocity) - 6, 0) * 0.07, 2.4);
      amt += (target - amt) * (target > amt ? 0.3 : 0.16);
      const want = amt > 0.12;
      const els = document.querySelectorAll('main, footer');
      if (want) els.forEach((el) => { el.style.filter = `blur(${amt.toFixed(2)}px)`; });
      if (want !== on) {
        on = want;
        els.forEach((el) => { el.style.willChange = on ? 'filter' : ''; if (!on) el.style.filter = ''; });
      }
    };
    gsap.ticker.add(blur);
    return () => { gsap.ticker.remove(tick); gsap.ticker.remove(blur); lenis.destroy(); window.lenis = null; };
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
      await Promise.all([flood.current.cover(620, FLOOD[pageOf(location.pathname)]), CODE[pageOf(location.pathname)]?.()]);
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
      <Contact />
    </>
  );
}

export default function App() {
  useLenis();
  useEffect(() => initButtonFx(), []);
  return (
    <BrowserRouter>
      <Loader />
      <Nav />
      <Pages />
    </BrowserRouter>
  );
}
