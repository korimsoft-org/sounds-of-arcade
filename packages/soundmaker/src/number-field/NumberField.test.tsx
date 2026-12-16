import {describe, expect, it, jest} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import type {Interval} from 'korimsoft-korimath';
import NumberField from './NumberField.tsx';

const label: string = 'Frequency (Hz)';

const limits: Interval = {lower: 20, upper: 4000};

const step: number = 1;

type Commit = jest.Mock<(value: number) => void>;

function renderField(value: number, onCommit: Commit): HTMLInputElement {
  render(
    <NumberField
      label={label}
      value={value}
      limits={limits}
      step={step}
      onCommit={onCommit}
    />,
  );

  return screen.getByLabelText(label);
}

describe('NumberField', () => {
  it('gives the input its limits and step, so stepping stops at 20 Hz and 4000 Hz in steps of 1 Hz', () => {
    const input: HTMLInputElement = renderField(440, jest.fn());

    expect([input.min, input.max, input.step]).toStrictEqual([
      '20',
      '4000',
      '1',
    ]);
  });

  it('shows the value rounded to three decimals, so a duty of 0.125 stays 0.125', () => {
    const input: HTMLInputElement = renderField(0.1254, jest.fn());

    expect(input.value).toBe('0.125');
  });

  it('does not commit while typing', () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    fireEvent.change(input, {target: {value: '3'}});

    expect(onCommit).not.toHaveBeenCalled();
  });

  it('commits the typed value on Enter', () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    fireEvent.change(input, {target: {value: '300'}});
    fireEvent.keyDown(input, {key: 'Enter'});

    expect(onCommit).toHaveBeenCalledWith(300);
  });

  it('commits the typed value on leaving the field', () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    fireEvent.change(input, {target: {value: '300'}});
    fireEvent.blur(input);

    expect(onCommit).toHaveBeenCalledWith(300);
  });

  it('commits nothing and shows the value again when the field is left empty', () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    fireEvent.change(input, {target: {value: ''}});
    fireEvent.blur(input);

    expect([onCommit.mock.calls.length, input.value]).toStrictEqual([0, '440']);
  });

  it('shows a new value given from outside', () => {
    const rendered: RenderResult = render(
      <NumberField
        label={label}
        value={440}
        limits={limits}
        step={step}
        onCommit={jest.fn()}
      />,
    );

    rendered.rerender(
      <NumberField
        label={label}
        value={880}
        limits={limits}
        step={step}
        onCommit={jest.fn()}
      />,
    );
    const input: HTMLInputElement = screen.getByLabelText(label);

    expect(input.value).toBe('880');
  });
});
