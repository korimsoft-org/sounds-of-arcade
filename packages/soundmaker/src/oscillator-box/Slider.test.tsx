import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import Slider from './Slider.tsx';

describe('Slider', () => {
  it('shows the value on a range input named by its label', () => {
    render(
      <Slider
        label="Amplitude"
        value={0.3}
        min={0}
        max={1}
        step={0.01}
        onChange={() => {}}
      />,
    );

    const input: HTMLInputElement = screen.getByLabelText('Amplitude');

    expect([input.type, input.value]).toStrictEqual(['range', '0.3']);
  });

  it('passes the moved value on as a number', () => {
    const onChange: jest.Mock<(value: number) => void> = jest.fn();
    render(
      <Slider
        label="Amplitude"
        value={0.3}
        min={0}
        max={1}
        step={0.01}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByLabelText('Amplitude'), {
      target: {value: '0.7'},
    });

    expect(onChange).toHaveBeenCalledWith(0.7);
  });

  it('shows the readout when one is given', () => {
    render(
      <Slider
        label="Phase"
        value={0.25}
        min={0}
        max={1}
        step={0.01}
        readout="0.25 cycle"
        onChange={() => {}}
      />,
    );

    expect(screen.getByRole('status').textContent).toBe('0.25 cycle');
  });
});
