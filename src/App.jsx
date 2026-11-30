import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, matchPath } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduced } from './lib/motion';
import Nav from './components/Nav';
import Loader from './components/Loader';
import Footer from './components/Footer';
import Curtain from './components/Curtain';
import TalkOverlay from './components/TalkOverlay';
import Cursor from './components/Cursor';
import Home from './pages/Home';
import { PAGES } from './content/site';
import { getPrefs, usePrefs } from './lib/prefs';

// Each page's code is fetched as soon as the site is idle, and a page
// change waits for it before lifting the curtain, so the new page is
// never mounted half-loaded behind the transition.
const loadWork = () => import('./pages/Work');
const loadAbout = () => import('./pages/About');
const loadStory = () => import('./pages/Story');
const loadLab = () => import('./pages/Lab');
const loadExperience = () => import('./pages/Experience');
const loadSettings = () => import('./pages/Settings');
const Work = lazy(loadWork);
const About = lazy(loadAbout);
const Story = lazy(loadStory);
const Lab = lazy(loadLab);
const Experience = lazy(loadExperience);
const Settings = lazy(loadSettings);
const PAGE_CODE = {
  '/work': loadWork, '/about': loadAbout, '/story': loadStory, '/lab': loadLab,
  '/experience': loadExperience, '/settings': loadSettings,
};
if (typeof window !== 'undefined') {
  const warm = () => { Object.values(PAGE_CODE).forEach((load) => load()); import('./components/CaseSheet'); };
  window.addEventListener('site:loaded', () => (window.requestIdleCallback || setTimeout)(warm), { once: true });
}
const CaseSheet = lazy(() => import('./components/CaseSheet'));

/* Lenis drives the scroll and ScrollTrigger reads from it, on GSAP's clock. */
const useSmoothScroll = () => {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (reduced()) return undefined;
    const lenis = new Lenis({ smoothWheel: getPrefs().smooth === 'on', duration: 1.2, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    // Keep GSAP's lag smoothing: after a long frame it resumes where it
    // was instead of jumping every running animation to its end.
    gsap.ticker.lagSmoothing(500, 33);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); window.lenis = null; window.removeEventListener('load', refresh); };
  }, []);
};

/* Which page a path belongs to. A case sheet sits over the Work page and
   /contact over Home, so neither runs the curtain. */
const pageOf = (path) => {
  if (path.startsWith('/work')) return '/work';
  if (path === '/contact') return '/';
  if (path.startsWith('/experience')) return '/experience';
  return path;
};
const labelOf = (path) => PAGES.find((p) => p.path === pageOf(path))?.label ?? 'Lost?';

const NotFound = () => (
  <section className="pg-head nf">
    <h1 className="ds-display ds-display--xl">Wrong turn</h1>
    <p className="ds-lead">This page doesn’t exist. The agent that would have built it is still in review.</p>
  </section>
);

/* The routed page, held back while the curtain covers the old one. */
const Pages = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [shown, setShown] = useState(location);
  const curtain = useRef(null);
  const first = useRef(true);

  // A case sheet opens over whatever page asked for it, so the page
  // underneath stays put; only a direct visit lands on Work.
  const live = matchPath('/work/:id', location.pathname);
  const over = live && (location.state?.over || pageOf(shown.pathname) === '/work');

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (over) return;
    if (pageOf(location.pathname) === pageOf(shown.pathname)) { setShown(location); return; }
    let alive = true;
    (async () => {
      await Promise.all([
        curtain.current.cover(labelOf(location.pathname)),
        PAGE_CODE[pageOf(location.pathname)]?.(),
      ]);
      if (!alive) return;
      setShown(location);
    })();
    return () => { alive = false; };
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps

  // Once the new page is in the DOM: jump to the top, re-measure, uncover.
  useLayoutEffect(() => {
    if (!curtain.current) return;
    window.lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    // Re-measure in one frame, uncover two frames later, so the new
    // page's mount and measuring are done before the strokes move.
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const cu = document.querySelector('.cu');
        if (cu && getComputedStyle(cu).visibility === 'visible') curtain.current?.reveal();
      }));
    });
  }, [pageOf(shown.pathname)]); // eslint-disable-line react-hooks/exhaustive-deps

  const sheet = over ? live : matchPath('/work/:id', shown.pathname);
  return (
    <>
      <Curtain ref={curtain} />
      <main id="main" key={pageOf(shown.pathname)}>
        <Suspense fallback={<div className="pg-wait" />}>
          <Routes location={shown}>
            <Route path="/" element={<Home />} />
            <Route path="/contact" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:id" element={<Work />} />
            <Route path="/about" element={<About />} />
            <Route path="/story" element={<Story />} />
            <Route path="/lab" element={<Lab />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/experience/pmo" element={<Experience />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Footer />
      </main>
      {sheet && (
        <Suspense fallback={null}>
          <CaseSheet
            key="sheet"
            id={sheet.params.id}
            onClose={() => navigate(matchPath('/work/:id', shown.pathname) ? '/work' : shown.pathname, { replace: !!location.state?.over })}
            onPage={(id) => navigate(`/work/${id}`, { replace: true, state: location.state })}
          />
        </Suspense>
      )}
    </>
  );
};

const App = () => {
  useSmoothScroll();
  const { cursor } = usePrefs();
  useEffect(() => {
    const on = () => document.documentElement.classList.add('is-revealed');
    window.addEventListener('site:reveal', on);
    return () => window.removeEventListener('site:reveal', on);
  }, []);
  return (
    <BrowserRouter>
      <a className="skip" href="#main">Skip to content</a>
      <Loader />
      <Nav />
      <Pages />
      <TalkOverlay />
      {cursor === 'drawn' && <Cursor />}
    </BrowserRouter>
  );
};

export default App;
