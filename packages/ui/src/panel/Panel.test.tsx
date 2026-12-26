import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import Panel from './Panel.tsx';

describe('Panel', () => {
  it('is a region named by its title, with the title as its heading', () => {
    render(
      <Panel title="Scope">
        <p>content</p>
      </Panel>,
    );

    const region: HTMLElement = screen.getByRole('region', {name: 'Scope'});

    expect(region.querySelector('h2')?.textContent).toBe('Scope');
  });

  it('shows its content', () => {
    render(
      <Panel title="Scope">
        <p>content</p>
      </Panel>,
    );

    expect(screen.getByRole('region').textContent).toContain('content');
  });

  it('has only its own class, with no trailing space, when given none', () => {
    render(
      <Panel title="Scope">
        <p>content</p>
      </Panel>,
    );

    expect(screen.getByRole('region').className).toBe('panel');
  });

  it('adds the given class to its own', () => {
    render(
      <Panel title="Scope" className="scope">
        <p>content</p>
      </Panel>,
    );

    expect(screen.getByRole('region').className).toBe('panel scope');
  });
});
