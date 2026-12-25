import {describe, expect, it} from '@jest/globals';
import {type RenderResult, render} from '@testing-library/react';
import Icon, {IconName} from './Icon.tsx';

describe('Icon', () => {
  it.each([IconName.Play, IconName.Stop, IconName.Export, IconName.Import])(
    'draws the %s icon, hidden from screen readers so the button names it',
    (name: IconName) => {
      const {container}: RenderResult = render(<Icon name={name} />);
      const svg: SVGElement | null = container.querySelector('svg');
      const outline: string =
        svg?.querySelector('path')?.getAttribute('d') ?? '';

      expect([
        svg?.dataset.icon,
        svg?.getAttribute('aria-hidden'),
        outline.length > 0,
      ]).toStrictEqual([name, 'true', true]);
    },
  );
});
