import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const APP_BASE = window.location.pathname.startsWith('/shop') ? '/shop' : '';

// Automatically attach active business header and subpath prefix to all API requests
const originalFetch = window.fetch;
window.fetch = function (url, options = {}) {
  if (typeof url === 'string' && url.startsWith('/api')) {
    const targetUrl = APP_BASE + url;
    const opts = options ? { cache: 'no-store', ...options } : { cache: 'no-store' };
    let activeCompanyId = null;
    try {
      activeCompanyId = localStorage.getItem('mybillbook_active_company_id');
    } catch (e) {}

    if (activeCompanyId) {
      if (opts.headers instanceof Headers) {
        if (!opts.headers.has('x-company-id')) {
          opts.headers.set('x-company-id', activeCompanyId);
        }
      } else {
        opts.headers = {
          ...(opts.headers || {}),
          'x-company-id': activeCompanyId
        };
      }
    }
    return originalFetch.call(this, targetUrl, opts);
  }
  return originalFetch.call(this, url, options);
};

// Register PWA Service Worker for Desktop & Mobile Installation
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${APP_BASE}/sw.js`).catch((err) => {
      console.log('SW registration error:', err);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
