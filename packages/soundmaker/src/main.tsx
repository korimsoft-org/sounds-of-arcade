import {StrictMode} from 'react';
import {type Root, createRoot} from 'react-dom/client';
import App from './App.tsx';
import './styles.css';

const container: HTMLElement | null = document.getElementById('root');

if (container === null) {
  throw new Error('index.html has no #root element');
}

const root: Root = createRoot(container);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
