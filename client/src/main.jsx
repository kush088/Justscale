import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './index.css';
import { trackClicks } from './utils/track.js';

trackClicks();
const root = document.getElementById('root');
const state = window.__STATE__;
const app = <React.StrictMode><BrowserRouter><App initial={state} /></BrowserRouter></React.StrictMode>;
if (state && root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
