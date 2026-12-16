import {describe, expect, it, jest} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import NumberField from './NumberField.tsx';

const label: string = 'Frequency (Hz)';

type Commit = jest.Mock<(value: number) => void>;

function renderField(value: number, onCommit: Commit): HTMLInputElement {
  render(<NumberField label={label} value={value} onCommit={onCommit} />);

  return screen.getByLabelText(label);
}

describe('NumberField', () => {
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
      <NumberField label={label} value={440} onCommit={jest.fn()} />,
    );

    rendered.rerender(
      <NumberField label={label} value={880} onCommit={jest.fn()} />,
    );
    const input: HTMLInputElement = screen.getByLabelText(label);

    expect(input.value).toBe('880');
  });
});
