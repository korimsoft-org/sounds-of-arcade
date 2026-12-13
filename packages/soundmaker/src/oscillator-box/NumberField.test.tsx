import {describe, expect, it, jest} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import NumberField from './NumberField.tsx';

describe('NumberField', () => {
  it('shows the value rounded to two decimals', () => {
    render(
      <NumberField
        label="Frequency (Hz)"
        value={440.1234}
        onCommit={() => {}}
      />,
    );

    const input: HTMLInputElement = screen.getByLabelText('Frequency (Hz)');

    expect(input.value).toBe('440.12');
  });

  it('does not commit while typing', () => {
    const onCommit: jest.Mock<(value: number) => void> = jest.fn();
    render(
      <NumberField label="Frequency (Hz)" value={440} onCommit={onCommit} />,
    );

    fireEvent.change(screen.getByLabelText('Frequency (Hz)'), {
      target: {value: '3'},
    });

    expect(onCommit).not.toHaveBeenCalled();
  });

  it('commits the typed value on Enter', () => {
    const onCommit: jest.Mock<(value: number) => void> = jest.fn();
    render(
      <NumberField label="Frequency (Hz)" value={440} onCommit={onCommit} />,
    );
    const input: HTMLInputElement = screen.getByLabelText('Frequency (Hz)');

    fireEvent.change(input, {target: {value: '300'}});
    fireEvent.keyDown(input, {key: 'Enter'});

    expect(onCommit).toHaveBeenCalledWith(300);
  });

  it('commits the typed value on leaving the field', () => {
    const onCommit: jest.Mock<(value: number) => void> = jest.fn();
    render(
      <NumberField label="Frequency (Hz)" value={440} onCommit={onCommit} />,
    );
    const input: HTMLInputElement = screen.getByLabelText('Frequency (Hz)');

    fireEvent.change(input, {target: {value: '300'}});
    fireEvent.blur(input);

    expect(onCommit).toHaveBeenCalledWith(300);
  });

  it('commits nothing and shows the value again when the field is left empty', () => {
    const onCommit: jest.Mock<(value: number) => void> = jest.fn();
    render(
      <NumberField label="Frequency (Hz)" value={440} onCommit={onCommit} />,
    );
    const input: HTMLInputElement = screen.getByLabelText('Frequency (Hz)');

    fireEvent.change(input, {target: {value: ''}});
    fireEvent.blur(input);

    expect([onCommit.mock.calls.length, input.value]).toStrictEqual([0, '440']);
  });

  it('shows a new value given from outside', () => {
    const rendered: RenderResult = render(
      <NumberField label="Frequency (Hz)" value={440} onCommit={() => {}} />,
    );

    rendered.rerender(
      <NumberField label="Frequency (Hz)" value={880} onCommit={() => {}} />,
    );
    const input: HTMLInputElement = screen.getByLabelText('Frequency (Hz)');

    expect(input.value).toBe('880');
  });
});
