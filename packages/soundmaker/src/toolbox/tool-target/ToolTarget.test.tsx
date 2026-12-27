import {describe, expect, it} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {
  type Row,
  openingRow,
  rowsOf,
  withTool,
  withoutTool,
} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Tool} from '../tool.ts';
import ToolTarget from './ToolTarget.tsx';

const firstRow: Row = withoutTool(openingRow('first'), Tool.Envelope);
const secondRow: Row = withoutTool(openingRow('second'), Tool.Envelope);

function renderTarget(targetRow: Row, heldTool: Tool | null): AppStore {
  const store: AppStore = createAppStore({
    rows: rowsOf([firstRow, targetRow]),
    toolbox: {heldTool},
  });
  renderWithStore(<ToolTarget rowId="second" />, store);
  return store;
}

function target(): HTMLElement {
  return screen.getByRole('button', {name: 'Add Envelope to row 2'});
}

describe('ToolTarget', () => {
  it.each([
    {name: 'a click', place: () => fireEvent.click(target())},
    {name: 'a drop', place: () => fireEvent.drop(target())},
  ])('adds the held tool to its own row on $name', ({place}) => {
    const store: AppStore = renderTarget(secondRow, Tool.Envelope);

    place();

    expect([store.getState().rows, screen.queryByRole('button')]).toStrictEqual(
      [rowsOf([firstRow, withTool(secondRow, Tool.Envelope)]), null],
    );
  });

  it('accepts a drag over it and lights up until the drag leaves', () => {
    renderTarget(secondRow, Tool.Envelope);

    // fireEvent gives false for an event whose default was prevented, as a drop target must.
    const isDragRefused: boolean = fireEvent.dragOver(target());
    const classOver: string = target().className;
    fireEvent.dragLeave(target());

    expect([isDragRefused, classOver, target().className]).toStrictEqual([
      false,
      'tool-target is-dragged-over',
      'tool-target',
    ]);
  });

  it.each([
    {name: 'while no tool is held', row: secondRow, heldTool: null},
    {
      name: 'when its row has the held tool',
      row: withTool(secondRow, Tool.Envelope),
      heldTool: Tool.Envelope,
    },
  ])('is not there $name', ({row, heldTool}) => {
    renderTarget(row, heldTool);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
