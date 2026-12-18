// jsdom has no modal dialogs: these open and close a <dialog> as a browser does, without the backdrop or the focus trap.
HTMLDialogElement.prototype.showModal = function (
  this: HTMLDialogElement,
): void {
  this.open = true;
};

HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
  if (this.open) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  }
};
