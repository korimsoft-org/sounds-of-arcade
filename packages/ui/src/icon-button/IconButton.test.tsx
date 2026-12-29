import {describe, expect, it, jest} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {IconName} from '../icon/Icon.tsx';
import IconButton, {IconButtonColor} from './IconButton.tsx';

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

  it('shows its own tooltip when it has one, and keeps its label as its name', () => {
    render(
      <IconButton
        icon={IconName.Trashcan}
        label="Delete"
        title="Delete it for good"
        onClick={() => {}}
      />,
    );

    expect(screen.getByRole('button', {name: 'Delete'}).title).toBe(
      'Delete it for good',
    );
  });

  it('reports a click', async () => {
    const onClick: jest.Mock = jest.fn();
    render(
      <IconButton icon={IconName.Export} label="Export" onClick={onClick} />,
    );

    await userEvent.click(screen.getByRole('button', {name: 'Export'}));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('reports no click while it is disabled', async () => {
    const reportClick: jest.Mock = jest.fn();
    render(
      <IconButton
        icon={IconName.Play}
        label="Play"
        disabled
        onClick={reportClick}
      />,
    );

    await userEvent.click(screen.getByRole('button', {name: 'Play'}));

    expect(reportClick).not.toHaveBeenCalled();
  });

  it.each([
    {name: 'cyan when given no color', color: undefined, isMagenta: false},
    {name: 'cyan', color: IconButtonColor.Cyan, isMagenta: false},
    {name: 'magenta', color: IconButtonColor.Magenta, isMagenta: true},
  ])('glows $name', ({color, isMagenta}) => {
    render(
      <IconButton
        icon={IconName.Play}
        label="Play"
        color={color}
        onClick={() => {}}
      />,
    );

    expect(
      screen
        .getByRole('button', {name: 'Play'})
        .classList.contains('is-magenta'),
    ).toBe(isMagenta);
  });
});
