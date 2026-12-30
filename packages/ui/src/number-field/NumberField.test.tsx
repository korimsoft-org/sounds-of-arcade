import {describe, expect, it, jest} from '@jest/globals';
import {type RenderResult, render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import type {Interval} from 'korimsoft-korimath';
import NumberField from './NumberField.tsx';
import {CommitTiming} from './commit-timing.ts';

const label: string = 'Frequency (Hz)';

const limits: Interval = {lower: 20, upper: 4000};

const step: number = 1;

type Commit = jest.Mock<(value: number) => void>;

function renderField(
  value: number,
  onCommit: Commit,
  commitTiming?: CommitTiming,
): HTMLInputElement {
  render(
    <NumberField
      label={label}
      value={value}
      limits={limits}
      step={step}
      commitTiming={commitTiming}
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

  it('commits a value within its limits as soon as it is typed or stepped to, when left at its default timing', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    await userEvent.clear(input);
    await userEvent.type(input, '300');

    expect(onCommit).toHaveBeenCalledWith(300);
  });

  it('does not commit a value outside its limits while it is typed: 3 Hz below 20 Hz', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    await userEvent.clear(input);
    await userEvent.type(input, '3');

    expect(onCommit).not.toHaveBeenCalled();
  });

  it('commits nothing while typing when it commits after editing', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(
      440,
      onCommit,
      CommitTiming.AfterEditing,
    );

    await userEvent.clear(input);
    await userEvent.type(input, '300');

    expect(onCommit).not.toHaveBeenCalled();
  });

  it('commits a typed value outside its limits on Enter', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    await userEvent.clear(input);
    await userEvent.type(input, '9000');
    await userEvent.keyboard('{Enter}');

    expect(onCommit).toHaveBeenCalledWith(9000);
  });

  it('commits a typed value outside its limits on leaving the field', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    await userEvent.clear(input);
    await userEvent.type(input, '9000');
    await userEvent.tab();

    expect(onCommit).toHaveBeenCalledWith(9000);
  });

  it('commits nothing and shows the value again when the field is left empty', async () => {
    const onCommit: Commit = jest.fn();
    const input: HTMLInputElement = renderField(440, onCommit);

    await userEvent.clear(input);
    await userEvent.tab();

    expect([onCommit.mock.calls.length, input.value]).toStrictEqual([0, '440']);
  });

  it('greys out its input when it is disabled', () => {
    render(
      <NumberField
        label={label}
        value={440}
        limits={limits}
        step={step}
        disabled
        onCommit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText<HTMLInputElement>(label).disabled).toBe(true);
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
