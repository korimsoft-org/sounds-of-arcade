import {describe, expect, it} from '@jest/globals';
import {render} from '@testing-library/react';
import Icon, {IconName} from './Icon.tsx';

describe('Icon', () => {
  it.each([IconName.Play, IconName.Stop, IconName.Export])(
    'draws the %s icon, hidden from screen readers so the button names it',
    (name: IconName) => {
      const {container} = render(<Icon name={name} />);
      const svg: SVGElement | null = container.querySelector('svg');

      expect([
        svg?.dataset.icon,
        svg?.getAttribute('aria-hidden'),
        svg?.querySelector('path')?.getAttribute('d')?.length !== 0,
      ]).toStrictEqual([name, 'true', true]);
    },
  );
});
