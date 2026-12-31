import { jsx as _jsx } from "./vendor/react-jsx-runtime.js";
import { StrictMode } from './vendor/react-shim.js';
import { createRoot } from './vendor/react-dom-client.js';
import App from './App.js?v=velvet1';

createRoot(document.getElementById('root')).render(_jsx(StrictMode, { children: _jsx(App, {}) }));
