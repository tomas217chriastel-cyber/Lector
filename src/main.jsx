import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './redesign.css';
import App from './App.jsx';
import { initInstall } from './lib/install.js';
import { startCloudFiles } from './lib/cloudfiles.js';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

initInstall();
// Inside Multiflow: your files and fonts follow you to your other devices.
startCloudFiles();
// Offline support and updates for the installed app (only on the real site, not in dev).
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
