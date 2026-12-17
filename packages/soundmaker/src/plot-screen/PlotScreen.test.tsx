import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import PlotScreen from './PlotScreen.tsx';

describe('PlotScreen', () => {
  it('shows the plot it holds', () => {
    render(
      <PlotScreen gridRows={8}>
        <svg role="img" aria-label="A plot" />
      </PlotScreen>,
    );

    expect(screen.getByRole('img', {name: 'A plot'})).not.toBeNull();
  });

  it('hands the grid row count to its style, which draws 6 rows from it', () => {
    render(
      <PlotScreen gridRows={6}>
        <svg role="img" aria-label="A plot" />
      </PlotScreen>,
    );

    const screenBox: HTMLElement | null = screen.getByRole('img', {
      name: 'A plot',
    }).parentElement;

    expect(screenBox?.style.getPropertyValue('--grid-rows')).toBe('6');
  });

  it('has only its own class, with no trailing space, when given none', () => {
    render(
      <PlotScreen gridRows={8}>
        <svg role="img" aria-label="A plot" />
      </PlotScreen>,
    );

    const screenBox: HTMLElement | null = screen.getByRole('img', {
      name: 'A plot',
    }).parentElement;

    expect(screenBox?.className).toBe('plot-screen');
  });

  it('adds the given class to its own', () => {
    render(
      <PlotScreen gridRows={8} className="scope">
        <svg role="img" aria-label="A plot" />
      </PlotScreen>,
    );

    const screenBox: HTMLElement | null = screen.getByRole('img', {
      name: 'A plot',
    }).parentElement;

    expect(screenBox?.className).toBe('plot-screen scope');
  });
});
