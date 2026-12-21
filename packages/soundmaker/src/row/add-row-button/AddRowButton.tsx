import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {rowAdded} from '../rowsSlice.ts';
import {selectCanAddRow} from '../selectors.ts';
import './AddRowButton.css';

function AddRowButton() {
  const canAddRow: boolean = useAppSelector(selectCanAddRow);
  const dispatch: AppDispatch = useAppDispatch();

  function addRow(): void {
    dispatch(rowAdded());
  }

  if (!canAddRow) {
    return null;
  }

  return (
    <button
      type="button"
      className="glow-button add-row-button"
      aria-label="Add row"
      title="Add row"
      onClick={addRow}
    >
      +
    </button>
  );
}

export default AddRowButton;
