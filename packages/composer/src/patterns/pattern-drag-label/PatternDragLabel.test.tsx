import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {aPoint} from 'korimsoft-korimath';
import {aPattern} from '../../fixtures/a-pattern.ts';
import PatternDragLabel from './PatternDragLabel.tsx';

describe('PatternDragLabel', () => {
  it('shows the name of the pattern at the pointer', () => {
    render(
      <PatternDragLabel
        pattern={aPattern({name: 'Fill'})}
        pointer={aPoint(120, 45)}
      />,
    );

    const {left, top}: CSSStyleDeclaration = screen.getByText('Fill').style;
    expect([left, top]).toStrictEqual(['120px', '45px']);
  });
});
