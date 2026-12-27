import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import PageHead from './components/PageHead';
import Btn from './components/Btn';

const wait = (ms) => new Promise((r) => { setTimeout(r, reduced() ? 0 : ms); });
/* Nothing may keep the curtain shut for long: every wait has an end. */
const within = (ms, job) => Promise.race([Promise.resolve(job).catch(() => {}), new Promise((r) => { setTimeout(r, ms); })]);
const LOADED = 'v4-loaded';
const seen = () => { try { return !!sessionStorage.getItem(LOADED); } catch { return false; } };

/* A page file that never arrives leaves the nav and footer working. */
class Safe extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <PageHead title="This page didn’t load">
        <Btn onClick={() => window.location.reload()}>Try again</Btn>
      </PageHead>
    );
  }
}
const Wait = () => <p className="wait lead" role="status">Loading</p>;

export default function App() {
  const location = useLocation();
  const how = useNavigationType();
  const [shown, setShown] = useState(location);
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(() => !seen() && !reduced());
  const [shut, setShut] = useState(loading);      // nav waits for the loader to open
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
      // been here before in this tab: straight in, as soon as there is something to show
      Promise.all([within(1200, document.fonts.ready), within(5000, place.page.load())]).then(() => {
        if (run.current === 0) { ScrollTrigger.refresh(); stage.reveal(); }
        free();
      });
    }
    return () => { free(); curtain.current.destroy(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const raise = async (free) => {
    ScrollTrigger.refresh();
    free();
    stage.reveal();
    if (sign.current) gsap.to(sign.current.querySelectorAll('.ch'), { yPercent: -115, duration: 0.5, stagger: 0.018, ease: 'power3.in' });
    await curtain.current.open();
  };

  // the loader's drawing turns into the page itself, so the curtain has no part in a first visit
  const opening = () => { setShut(false); ScrollTrigger.refresh(); stage.reveal(); };
  const loaded = () => {
    try { sessionStorage.setItem(LOADED, '1'); } catch { /* private mode */ }
    setShut(false); setLoading(false);
    if (!stage.open) stage.reveal();
    lockScroll('curtain')();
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
      const page = within(7000, place.page.load());
      await Promise.all([curtain.current.close(), page]);
      if (!live()) { free(); return; }
      show(true);
      for (let n = 0; n < 30 && document.querySelector('main .wait'); n++) await new Promise((r) => { setTimeout(r, 16); });
      if (!live()) { free(); return; }
      const target = location.hash && document.querySelector(location.hash);
      jumpTo(how === 'POP' ? scrolls.current.get(location.key) || 0 : target ? target.offsetTop : 0);
      document.querySelector('main')?.focus({ preventScroll: true });
      await wait(60);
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
      <Nav hidden={shut} />
      <main id="main" tabIndex={-1} key={placeOf(shown.pathname).key}>
        <Safe>
        <Suspense fallback={<Wait />}>
          <Routes location={shown}>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:id" element={<Work />} />
            <Route path="/industry" element={<Industry />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </Safe>
      </main>
      <Footer />
      <Contact />
      {loading && <Loader ready={placeOf(location.pathname).page.load} home={placeOf(location.pathname).key === '/'} onOpen={opening} onDone={loaded} />}
      <canvas ref={canvas} className="curtain" aria-hidden="true" />
      <div ref={sign} className="curtain-sign" aria-hidden="true">{label && <Chars text={label} />}</div>
    </>
  );
}
