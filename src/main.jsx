import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/sora';
import '@fontsource-variable/manrope';
import App from './App';
import { StoreProvider } from './hooks/useStore';
import { AuthProvider } from './hooks/useAuth';
import './styles/base.css';
import './styles/landing.css';
import './styles/app.css';
import './styles/auth.css';
import './styles/three.css';

// The single-file demo has no server to handle deep links, so it uses hash URLs.
const Router = import.meta.env.MODE === 'single' ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <MotionConfig reducedMotion="user">
        <AuthProvider><StoreProvider><App /></StoreProvider></AuthProvider>
      </MotionConfig>
    </Router>
  </React.StrictMode>,
);
