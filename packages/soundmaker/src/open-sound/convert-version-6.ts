import {type JsonObject, isJsonObject} from './json-object.ts';

// Values of the wrong kind pass through as they are: the reader refuses them with a message.
function convertRow(row: unknown): unknown {
  if (
    !isJsonObject(row) ||
    !isJsonObject(row.oscillator) ||
    !isJsonObject(row.envelope)
  ) {
    return row;
  }
  const {slide}: JsonObject = row.oscillator;
  const isSlideOff: boolean = isJsonObject(slide) && slide.active === false;

  return {
    ...row,
    oscillator: {
      ...row.oscillator,
      length: row.envelope.gate,
      slide: isSlideOff ? null : slide,
    },
  };
}

// Version 6 held the length as the envelope's gate, and a slide that is off as a slide with a switch.
export function convertVersion6(file: JsonObject): JsonObject {
  return Array.isArray(file.rows)
    ? {...file, rows: file.rows.map(convertRow)}
    : file;
}
