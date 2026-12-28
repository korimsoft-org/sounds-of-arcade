import {useId} from 'react';
import {RadioChoice} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {Dynamic, dynamicNames} from '../dynamic.ts';
import {dynamicPicked} from '../dynamicSlice.ts';
import {selectPickedDynamic} from '../selectors.ts';

const dynamics: Dynamic[] = Object.values(Dynamic);

function DynamicChoice() {
  // The toolbar and the pattern editor each show one, and radio buttons of the same name would uncheck each other.
  const groupName: string = useId();
  const pickedDynamic: Dynamic = useAppSelector(selectPickedDynamic);
  const dispatch: AppDispatch = useAppDispatch();

  function pick(dynamic: Dynamic): void {
    dispatch(dynamicPicked(dynamic));
  }

  return (
    <RadioChoice
      legend="New hits"
      name={groupName}
      options={dynamics}
      optionNames={dynamicNames}
      picked={pickedDynamic}
      onPick={pick}
    />
  );
}

export default DynamicChoice;
