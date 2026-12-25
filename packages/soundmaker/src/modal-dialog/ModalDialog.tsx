import {type ReactNode, type RefObject, useEffect, useId, useRef} from 'react';
import './ModalDialog.css';

type ModalDialogProps = {
  title: string;
  isOpen: boolean;
  // Called on every close, also when the browser closes the dialog on Escape.
  onClose: () => void;
  children?: ReactNode;
};

function ModalDialog(props: ModalDialogProps) {
  const {isOpen}: ModalDialogProps = props;
  const titleId: string = useId();
  const dialogRef: RefObject<HTMLDialogElement | null> =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog: HTMLDialogElement | null = dialogRef.current;
    if (isOpen && dialog?.open === false) {
      dialog.showModal();
    } else if (!isOpen && dialog?.open === true) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      aria-labelledby={titleId}
      onClose={props.onClose}
    >
      <div className="dialog-rows">
        <h2 id={titleId} className="panel-title">
          {props.title}
        </h2>
        {props.children}
      </div>
    </dialog>
  );
}

export default ModalDialog;
