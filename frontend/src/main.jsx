import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const MIN_SPLASH_MS = 1800;
const root = createRoot(document.getElementById('root'));

window.setTimeout(() => {
	root.render(
		<StrictMode>
			<App />
		</StrictMode>
	);
}, MIN_SPLASH_MS);
