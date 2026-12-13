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

    /* Motion blur: a vertical-only gaussian on the page, scaled by scroll
       speed, eased in and out, and switched off entirely at rest. */
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = '<filter id="mblur" x="0" y="-2%" width="100%" height="104%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0" /></filter>';
    document.body.appendChild(svg);
    const blurEl = svg.querySelector('feGaussianBlur');
    let amt = 0, on = false;
    const blur = () => {
      const target = Math.min(Math.abs(lenis.velocity) * 0.32, 9);
      amt += (target - amt) * (target > amt ? 0.35 : 0.18);
      const want = amt > 0.35;
      if (want) blurEl.setAttribute('stdDeviation', `0 ${amt.toFixed(2)}`);
      if (want !== on) {
        on = want;
        document.querySelectorAll('main, footer').forEach((el) => { el.style.filter = on ? 'url(#mblur)' : ''; });
      }
    };
    gsap.ticker.add(blur);
    return () => { gsap.ticker.remove(tick); gsap.ticker.remove(blur); svg.remove(); lenis.destroy(); window.lenis = null; };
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
