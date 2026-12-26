import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { gsap, ScrollTrigger, reduced } from './lib/motion';
import { startScroll, lockScroll, jumpTo } from './lib/scroll';
import { createCurtain } from './lib/curtain';
import { stage } from './lib/stage';
import { Home, Work, Industry, About, NotFound, placeOf, COLORS } from './lib/routes';
import Loader from './components/Loader';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Contact from './components/Contact';
import Chars from './components/Chars';

const wait = (ms) => new Promise((r) => { setTimeout(r, reduced() ? 0 : ms); });
const LOADED = 'v4-loaded';
const seen = () => { try { return !!sessionStorage.getItem(LOADED); } catch { return false; } };

export default function App() {
  const location = useLocation();
  const how = useNavigationType();
  const [shown, setShown] = useState(location);
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(() => !seen() && !reduced());
  const canvas = useRef(null);
  const sign = useRef(null);
  const curtain = useRef(null);
  const run = useRef(0);
  const scrolls = useRef(new Map());
  const shownRef = useRef(location);

  useEffect(() => startScroll(), []);

  useLayoutEffect(() => {
    curtain.current = createCurtain(canvas.current);
    const place = placeOf(shownRef.current.pathname);
    curtain.current.paint(...COLORS[loading ? 'lime' : place.color]);
    const free = lockScroll('curtain');
    document.title = place.doc;
    if (!loading) {
      // already seen the loader this visit: start behind a closed curtain and open it
      curtain.current.fill();
      const id = ++run.current;
      Promise.all([document.fonts.ready, place.page.load(), wait(250)]).catch(() => {}).then(() => {
        if (id === run.current) raise(free); else free();
      });
    }
    return () => { free(); curtain.current.destroy(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const raise = async (free) => {
    ScrollTrigger.refresh();
    free();
    stage.reveal();
    if (sign.current) gsap.to(sign.current.querySelectorAll('.ch'), { yPercent: -115, duration: 0.5, stagger: 0.018, ease: 'power3.in' });
    await curtain.current.open(1.05);
  };

  const loaded = async () => {
    try { sessionStorage.setItem(LOADED, '1'); } catch { /* private mode */ }
    const id = ++run.current;
    const free = lockScroll('open');
    await curtain.current.close(0.62);
    if (id !== run.current) { free(); return; }
    flushSync(() => setLoading(false));
    lockScroll('curtain')();
    await raise(free);
  };

  useEffect(() => {
    const from = shownRef.current;
    if (from.key === location.key) return;
    const place = placeOf(location.pathname);
    const show = (now) => { shownRef.current = location; if (now) flushSync(() => setShown(location)); else setShown(location); document.title = place.doc; };
    if (placeOf(from.pathname).key === place.key) { show(); return; }

    const id = ++run.current;
    const live = () => id === run.current;
    const free = lockScroll(`go-${id}`);
    scrolls.current.set(from.key, window.scrollY);
    stage.close();
    curtain.current.paint(...COLORS[place.color]);
    setLabel(place.name);
    (async () => {
      const page = place.page.load().catch(() => window.location.assign(location.pathname));
      await Promise.all([curtain.current.close(0.7), page]);
      if (!live()) { free(); return; }
      show(true);
      const target = location.hash && document.querySelector(location.hash);
      jumpTo(how === 'POP' ? scrolls.current.get(location.key) || 0 : target ? target.offsetTop : 0);
      document.querySelector('main')?.focus({ preventScroll: true });
      await wait(200);
      if (!live()) { free(); return; }
      await raise(free);
      if (live()) setLabel('');
    })();
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (!label || !sign.current) return undefined;
    const tw = gsap.fromTo(sign.current.querySelectorAll('.ch'), { yPercent: 115 }, { yPercent: 0, duration: 0.7, stagger: 0.025, delay: 0.38 });
    return () => tw.kill();
  }, [label]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav hidden={loading} />
      <main id="main" tabIndex={-1} key={placeOf(shown.pathname).key}>
        <Suspense fallback={null}>
          <Routes location={shown}>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:id" element={<Work />} />
            <Route path="/industry" element={<Industry />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Contact />
      {loading && <Loader ready={placeOf(location.pathname).page.load} onDone={loaded} />}
      <canvas ref={canvas} className="curtain" aria-hidden="true" />
      <div ref={sign} className="curtain-sign" aria-hidden="true">{label && <Chars text={label} />}</div>
    </>
  );
}
