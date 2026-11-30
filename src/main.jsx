import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/host-grotesk';
import '@fontsource-variable/geist-mono';
import './styles/tokens.css';
import './styles/ds.css';
import './styles/site.css';
import './styles/more.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
