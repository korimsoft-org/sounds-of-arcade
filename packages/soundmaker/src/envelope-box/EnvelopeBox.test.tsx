import {describe, expect, it} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {Provider} from 'react-redux';

import {type Row, openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import EnvelopeBox from './EnvelopeBox.tsx';
import {type EnvelopeSettings, initialSettings} from './settings.ts';

const rowWithEnvelope: Row = {
  ...openingRow('first'),
  envelope: initialSettings,
};

function renderBox(
  store: AppStore = createAppStore({rows: rowsOf([rowWithEnvelope])}),
  rowId: string = 'first',
): void {
  render(
    <Provider store={store}>
      <EnvelopeBox rowId={rowId} />
    </Provider>,
  );
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('EnvelopeBox', () => {
  it('opens as a plucked tone: attack 0.01 s with bend 0, decay 0.1 s with bend 1, sustain 0.6, release 0.3 s with bend 1', () => {
    renderBox();

    expect({
      attack: input('Attack (s)').value,
      attackBend: input('Attack bend').value,
      decay: input('Decay (s)').value,
      decayBend: input('Decay bend').value,
      sustain: input('Sustain level').value,
      release: input('Release (s)').value,
      releaseBend: input('Release bend').value,
    }).toStrictEqual({
      attack: '0.01',
      attackBend: '0',
      decay: '0.1',
      decayBend: '1',
      sustain: '0.6',
      release: '0.3',
      releaseBend: '1',
    });
  });

  it('has no sliders', () => {
    renderBox();

    expect(screen.queryAllByRole('slider')).toStrictEqual([]);
  });

  it.each([
    {field: 'Attack (s)', typed: '2', expected: '2'},
    {field: 'Attack (s)', typed: '12', expected: '5'},
    {field: 'Release (s)', typed: '-3', expected: '0'},
    {field: 'Sustain level', typed: '1.4', expected: '1'},
    {field: 'Sustain level', typed: '-0.2', expected: '0'},
    {field: 'Decay bend', typed: '3', expected: '1'},
    {field: 'Release bend', typed: '-1.5', expected: '-1'},
  ])(
    'shows $expected after $typed is typed into $field',
    ({
      field,
      typed,
      expected,
    }: {
      field: string;
      typed: string;
      expected: string;
    }) => {
      renderBox();

      typeInto(field, typed);

      expect(input(field).value).toBe(expected);
    },
  );

  it.each([
    {field: 'Attack (s)', max: '5'},
    {field: 'Decay (s)', max: '5'},
    {field: 'Sustain level', max: '1'},
    {field: 'Release (s)', max: '5'},
  ])(
    'lets $field step from 0 to $max by 0.01',
    ({field, max}: {field: string; max: string}) => {
      renderBox();

      expect([
        input(field).min,
        input(field).max,
        input(field).step,
      ]).toStrictEqual(['0', max, '0.01']);
    },
  );

  it.each([
    {field: 'Attack bend'},
    {field: 'Decay bend'},
    {field: 'Release bend'},
  ])('lets $field step from -1 to 1 by 0.1', ({field}: {field: string}) => {
    renderBox();

    expect([
      input(field).min,
      input(field).max,
      input(field).step,
    ]).toStrictEqual(['-1', '1', '0.1']);
  });

  it('applies a release of 1.2 s as soon as it is typed, before Enter', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([rowWithEnvelope]),
    });
    renderBox(store);

    fireEvent.change(input('Release (s)'), {target: {value: '1.2'}});

    expect(store.getState().rows.byId.first.envelope?.release.seconds).toBe(
      1.2,
    );
  });

  it('bends the attack to start slowly without changing the bends of the decay and release', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {
          ...openingRow('first'),
          envelope: {
            ...initialSettings,
            attack: {seconds: 0.01, bend: 0},
            decay: {seconds: 0.1, bend: 1},
            release: {seconds: 0.3, bend: 1},
          },
        },
      ]),
    });
    renderBox(store);

    typeInto('Attack bend', '-0.8');

    expect([
      store.getState().rows.byId.first.envelope?.attack.bend,
      store.getState().rows.byId.first.envelope?.decay.bend,
      store.getState().rows.byId.first.envelope?.release.bend,
    ]).toStrictEqual([-0.8, 1, 1]);
  });

  it('changes its own row only: a sustain set in the second row leaves the first at 0.6', () => {
    const envelope: EnvelopeSettings = {...initialSettings, sustain: 0.6};
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), envelope},
        {...openingRow('second'), envelope},
      ]),
    });
    renderBox(store, 'second');

    typeInto('Sustain level', '0.3');

    expect([
      store.getState().rows.byId.first.envelope?.sustain,
      store.getState().rows.byId.second.envelope?.sustain,
    ]).toStrictEqual([0.6, 0.3]);
  });

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = render(
      <Provider store={createAppStore({rows: rowsOf([rowWithEnvelope])})}>
        <EnvelopeBox rowId="removed" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });
});
