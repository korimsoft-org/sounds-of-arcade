import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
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

const rowWithEveryTool: Row = withTool(
  withTool(openingRow('first'), Tool.Pitch),
  Tool.Envelope,
);

function renderBox(row: Row, tool: Tool): AppStore {
  const store: AppStore = createAppStore({rows: rowsOf([row])});
  renderWithStore(
    <PreviewPlayerProvider>
      <OptionalBox rowId="first" tool={tool} />
    </PreviewPlayerProvider>,
    store,
  );
  return store;
}

describe('OptionalBox', () => {
  it.each([
    {tool: Tool.Pitch, title: 'Pitch', field: 'Slide time (s)'},
    {tool: Tool.Envelope, title: 'Envelope', field: 'Sustain level'},
  ])(
    'opens the $title box on its own controls: $field',
    async ({
      tool,
      title,
      field,
    }: {
      tool: Tool;
      title: string;
      field: string;
    }) => {
      renderBox(rowWithEveryTool, tool);

      await userEvent.click(
        screen.getByRole('button', {name: new RegExp(`^${title}`)}),
      );

      expect(screen.queryByLabelText(field)).not.toBeNull();
    },
  );

  it.each([{tool: Tool.Pitch}, {tool: Tool.Envelope}])(
    'shows nothing for a row without the tool: $tool',
    ({tool}: {tool: Tool}) => {
      renderBox(withoutTool(rowWithEveryTool, tool), tool);

      expect(screen.queryAllByRole('button')).toStrictEqual([]);
    },
  );

  it.each([
    {tool: Tool.Pitch, title: 'Pitch'},
    {tool: Tool.Envelope, title: 'Envelope'},
  ])(
    'takes only the $title off its row on its ×',
    async ({tool, title}: {tool: Tool; title: string}) => {
      const store: AppStore = renderBox(rowWithEveryTool, tool);

      await userEvent.click(
        screen.getByRole('button', {name: `Remove ${title}`}),
      );

      expect(store.getState().rows.byId.first).toStrictEqual(
        withoutTool(rowWithEveryTool, tool),
      );
    },
  );
});
