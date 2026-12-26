import {Provider} from 'react-redux';
import {renderApp} from 'sounds-of-arcade-ui';
import 'sounds-of-arcade-ui/theme.css';
import 'sounds-of-arcade-ui/root.css';
import 'sounds-of-arcade-ui/controls.css';
import App from './app/App.tsx';
import {createAppStore} from './store/store.ts';

renderApp(
  <Provider store={createAppStore()}>
    <App />
  </Provider>,
);
