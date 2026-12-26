import {type ReactNode, StrictMode} from 'react';
import {createRoot} from 'react-dom/client';

export function renderApp(app: ReactNode): void {
  const container: HTMLElement | null = document.getElementById('root');

  if (container === null) {
    throw new Error('index.html has no #root element');
  }

  createRoot(container).render(<StrictMode>{app}</StrictMode>);
}
