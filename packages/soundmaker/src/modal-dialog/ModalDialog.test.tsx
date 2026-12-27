import {describe, expect, it, jest} from '@jest/globals';
import {type RenderResult, act, render, screen} from '@testing-library/react';
import ModalDialog from './ModalDialog.tsx';

function dialog(): HTMLDialogElement {
  return screen.getByRole('dialog', {hidden: true});
}

describe('ModalDialog', () => {
  it('opens and closes as isOpen says, named by its title', () => {
    const {rerender}: RenderResult = render(
      <ModalDialog title="Question" isOpen={false} onClose={() => {}} />,
    );
    const isOpenAtFirst: boolean = dialog().open;
    rerender(<ModalDialog title="Question" isOpen onClose={() => {}} />);
    const isOpenThen: boolean = screen.getByRole<HTMLDialogElement>('dialog', {
      name: 'Question',
    }).open;
    rerender(
      <ModalDialog title="Question" isOpen={false} onClose={() => {}} />,
    );

    expect([isOpenAtFirst, isOpenThen, dialog().open]).toStrictEqual([
      false,
      true,
      false,
    ]);
  });

  it('reports when the browser closes it, as on Escape', () => {
    const onClose: jest.Mock = jest.fn();
    render(<ModalDialog title="Question" isOpen onClose={onClose} />);

    act(() => dialog().close());

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
