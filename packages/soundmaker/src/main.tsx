import {StrictMode} from 'react';
import {type Root, createRoot} from 'react-dom/client';
import {Provider} from 'react-redux';
import './theme.css';
import './root.css';
import './controls.css';
import App from './app/App.tsx';
import {type AppStore, createAppStore} from './store/store.ts';

const container: HTMLElement | null = document.getElementById('root');

if (container === null) {
  throw new Error('index.html has no #root element');
}

const store: AppStore = createAppStore();
const root: Root = createRoot(container);

root.render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
