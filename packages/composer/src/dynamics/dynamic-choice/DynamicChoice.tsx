import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {Dynamic, dynamicNames} from '../dynamic.ts';
import {dynamicPicked} from '../dynamicSlice.ts';
import {selectPickedDynamic} from '../selectors.ts';

const dynamics: Dynamic[] = Object.values(Dynamic);

function DynamicChoice() {
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const dispatch: AppDispatch = useAppDispatch();

  function pick(dynamic: Dynamic): void {
    dispatch(dynamicPicked(dynamic));
  }

  return (
    <fieldset className="choices">
      <legend>New hits</legend>
      {dynamics.map((dynamic: Dynamic) => (
        <label key={dynamic}>
          <input
            type="radio"
            name="dynamic"
            value={dynamic}
            checked={pickedDynamic === dynamic}
            onChange={() => pick(dynamic)}
          />
          {dynamicNames[dynamic]}
        </label>
      ))}
    </fieldset>
  );
}

export default DynamicChoice;
