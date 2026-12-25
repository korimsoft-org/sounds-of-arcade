# soundmaker

An app for designing sound effects for arcade games. So far it has the oscillator box with its waveform plot and noise, up to four rows of them, the toolbox from which a pitch box and an envelope box are pulled into a row, each box of a row standing small and opening on a click, the mixer box, the compressor box, and the result plot with the play preview, the export to WAV and JSON, and opening an exported JSON again, with the Open button or by dropping it on the page. Where it is heading, step by step: [PLAN.md](PLAN.md).

## Running it

- `pnpm --filter sounds-of-arcade-soundmaker dev`: the dev server at http://localhost:5173/. It reads the synth's source, so the synth needs no build first.
- `pnpm build` from the repo root: the synth, then the app into `packages/soundmaker/dist/`, which runs from any folder.
