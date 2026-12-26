import {roundTo} from 'korimsoft-korimath';

export function displayedNumber(value: number): string {
  return String(roundTo(value, 3));
}
