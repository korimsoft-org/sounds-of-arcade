import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {IconName} from '../icon/Icon.tsx';
import IconButton from './IconButton.tsx';

describe('IconButton', () => {
  it('shows its icon, named by its label for screen readers and in the tooltip', () => {
    render(
      <IconButton icon={IconName.Export} label="Export" onClick={() => {}} />,
    );
    const button: HTMLElement = screen.getByRole('button', {name: 'Export'});

    expect([
      button.querySelector('svg')?.dataset.icon,
      button.title,
    ]).toStrictEqual(['export', 'Export']);
  });

  it('reports a click', () => {
    const onClick = jest.fn();
    render(
      <IconButton icon={IconName.Export} label="Export" onClick={onClick} />,
    );

    fireEvent.click(screen.getByRole('button', {name: 'Export'}));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
