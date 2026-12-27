/* Dev only: one section on its own, without the 3D hero. /lab/?s=Skills  (never part of the build) */
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/caveat';
import '../src/styles/base.css';
import '../src/styles/shell.css';
import { startScroll } from '../src/lib/scroll';
import { stage } from '../src/lib/stage';
import Contact from '../src/components/Contact';

const all = import.meta.glob(['../src/sections/*.jsx', '../src/work/Teaser.jsx', '../src/components/Footer.jsx']);
const name = new URLSearchParams(location.search).get('s') || 'Skills';
const key = Object.keys(all).find((k) => k.endsWith(`/${name}.jsx`));
const Section = (await all[key]()).default;
startScroll?.();
ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter><div style={{ height: '100vh' }} /><main><Section /></main><div style={{ height: '100vh' }} /><Contact /></BrowserRouter>,
);
setTimeout(() => stage.reveal?.(), 300);
