import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { ErrorBoundary } from './shared/ui/ErrorBoundary';
import { initPermanentAssetCache } from './shared/lib/persistentAssetCache';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// Immediately warm in-RAM decoded image cache, route chunks & persistent CacheStorage on boot
if (typeof window !== 'undefined') {
  initPermanentAssetCache();
}



