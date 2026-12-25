import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import PreviewPlayerProvider from '../../preview-player/PreviewPlayerProvider.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Tool} from '../../toolbox/tool.ts';
import {
  type Row,
  openingRow,
  rowsOf,
  withTool,
  withoutTool,
} from '../settings.ts';
import OptionalBox from './OptionalBox.tsx';

const full: Row = withTool(
  withTool(openingRow('first'), Tool.Pitch),
  Tool.Envelope,
);

function renderBox(row: Row, tool: Tool): AppStore {
  const store: AppStore = createAppStore({rows: rowsOf([row])});
  render(
    <Provider store={store}>
      <PreviewPlayerProvider>
        <OptionalBox rowId="first" tool={tool} />
      </PreviewPlayerProvider>
    </Provider>,
  );
  return store;
}

describe('OptionalBox', () => {
  it.each([
    {tool: Tool.Pitch, title: 'Pitch', field: 'Slide time (s)'},
    {tool: Tool.Envelope, title: 'Envelope', field: 'Sustain level'},
  ])(
    'opens the $title box on its own controls: $field',
    ({tool, title, field}: {tool: Tool; title: string; field: string}) => {
      renderBox(full, tool);

      fireEvent.click(
        screen.getByRole('button', {name: new RegExp(`^${title}`)}),
      );

      expect(screen.queryByLabelText(field)).not.toBeNull();
    },
  );

  it.each([{tool: Tool.Pitch}, {tool: Tool.Envelope}])(
    'shows nothing for a row without the tool: $tool',
    ({tool}: {tool: Tool}) => {
      renderBox(withoutTool(full, tool), tool);

      expect(screen.queryAllByRole('button')).toStrictEqual([]);
    },
  );

  it.each([
    {tool: Tool.Pitch, title: 'Pitch'},
    {tool: Tool.Envelope, title: 'Envelope'},
  ])(
    'takes only the $title off its row on its ×',
    ({tool, title}: {tool: Tool; title: string}) => {
      const store: AppStore = renderBox(full, tool);

      fireEvent.click(screen.getByRole('button', {name: `Remove ${title}`}));

      expect(store.getState().rows.byId.first).toStrictEqual(
        withoutTool(full, tool),
      );
    },
  );
});
