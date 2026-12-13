/* Light / dark. The choice lives in localStorage; with none saved we follow
   the system. index.html sets data-theme before first paint so nothing
   flashes; this module flips it and tells the canvases to repaint. */
const KEY = 'theme';

export const getTheme = () => document.documentElement.dataset.theme || 'light';
export const isDark = () => getTheme() === 'dark';

export function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
  // pixel canvases rebuild their fills on resize; the rest listen for this
  window.dispatchEvent(new Event('themechange'));
  window.dispatchEvent(new Event('resize'));
}

export const toggleTheme = () => setTheme(isDark() ? 'light' : 'dark');

/* the lightest pixel tone: white by day, the page colour by night */
export const paperTone = () => (isDark() ? '#0b0c0e' : '#ffffff');
