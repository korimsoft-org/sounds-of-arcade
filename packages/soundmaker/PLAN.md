# soundmaker plan

Where the soundmaker is heading, and the steps that get it there. It is updated as decisions are made and steps are done. How to run it is in the [README](README.md).

## Goal

A desktop app laid out like a hardware synth. The signal flows from left to right through these blocks. The oscillator, pitch and envelope boxes stand small, showing only their values, and open to their full controls on a click. Together they make a row, one voice of the sound; up to four rows meet in the mixer. A row starts with its oscillator alone; the pitch and envelope boxes are pulled into it from the toolbox, a strip above all the boxes, when it needs them.

1. **Oscillator box**: pick the wave (sine, triangle, sawtooth, square or noise) and set its frequency, amplitude, and phase, duty cycle (for the square) or seed (for the noise), and the length of its tone. Every value is typed into a number field. Its waveform plot, at the bottom of the box, shows what it produces.
2. **Pitch box**: slide the oscillator's pitch to another frequency over a set time.
3. **Envelope box**: attack, decay, sustain and release (ADSR), over the length of the oscillator's tone.
4. **Mixer box**: where the rows meet, with a level, a delay and a mute for each row, so a row can start later than the others, and a master level for the whole mix.
5. **Compressor box**: turns the loud parts of the mix down, so it can be louder overall without clipping, with a lamp that lights up when the mix clips.
6. **Result box**: the result plot, the mix of the rows, each oscillator signal shaped by its envelope, after the compressor, and the sample rate the sound is rendered at. These are exactly the samples that are played and exported.
7. **Play** for a live preview, **save** the design as a versioned JSON config to open again later, and **export** to a 16-bit PCM WAV, which games play.

The building blocks of the sound (oscillator, envelope) live in the synth package (`packages/synth`), which also writes the WAV.

## Steps

Each step is one pull request. This list is updated as the steps are done.

1. Rename the noisemaker to soundmaker and write down this goal. Done.
2. Oscillator in the synth package. Done.
3. App shell with the oscillator box and the waveform plot, in three pull requests. Done:
   1. Preparation: Jest for the whole repo, the synth read from its source during development, and an empty soundmaker app. Done.
   2. The oscillator box, holding an oscillator of the synth. Done.
      - **Wave**: sine, triangle, sawtooth or square.
      - **Frequency**: a number field, with lower and upper bounds set anywhere from 20 Hz to 20 kHz. The frequency always stays within the bounds: narrowing them past it pulls it to the nearest bound (440 Hz becomes 300 Hz when the upper bound is set to 300 Hz), and a typed value outside them is pulled in the same way.
      - **Amplitude**: a number field from 0 to 1.
      - **Phase**: a number field from 0 to 1 cycle, for every wave.
      - **Duty**: a number field from 0 to 1, greyed out unless the square is picked, so the box keeps its size (0.5 is an even square, 0.125 a thin pulse).
      - A typed amplitude, phase or duty outside 0 to 1 is pulled to the nearest end.
      - A value applies as soon as it is typed or stepped to. A typed value outside its field's range waits for Enter or for the field to be left, and is pulled in then. The upper bound always waits: typed digit by digit, 300 passes 30, which would already pull the frequency down to 30 Hz.
      - The arrow keys and the spinner step each field within its range: 1 Hz for the frequency and its bounds, 0.01 for amplitude and phase, 0.005 for the duty.
      - On opening: a sine at 440 Hz, amplitude 1, phase 0, duty 0.5, bounded from 20 Hz to 4000 Hz.
   3. The waveform plot, at the bottom of the oscillator box: two cycles of the oscillator's wave, whatever its frequency, redrawn as the box changes. A change of frequency does not change the plot; wave, amplitude, phase and duty do. Done.
4. ADSR envelope in the synth package: a signal that gives the envelope's level, from 0 to 1, at every second of the sound. It replaces the synth's envelope helpers taken from freefall (`attack`, `powerDecay`, `exponentialDecay`, `swell`). Done.
   - **Attack**: seconds to rise from 0 to 1. With 0 the sound starts at 1.
   - **Decay**: seconds to fall from 1 to the sustain level.
   - **Sustain**: the level held after the decay, from 0 to 1.
   - **Release**: seconds to fall from the level the sound has when the gate closes down to 0.
   - **Gate length**: seconds from the start until the release begins, like a key held down. A gate that closes during the attack or the decay starts the release at once, from the level reached so far (attack 0.1 s, gate 0.05 s: the release starts from 0.5 on a linear attack). The sound lasts the gate length plus the release, and the envelope is 0 after that.
   - **Bend**: attack, decay and release each have a bend from -1 to 1. With 0 the stage changes at an even pace. A positive bend changes fast at first and slowly towards its end, a negative bend slowly at first and fast towards its end; the nearer to 1 or -1, the stronger the bend (an attack of 1 s is at about 0.92 halfway through with bend 1, 0.5 with bend 0 and 0.08 with bend -1). Every stage still reaches its target at its end. A bend outside -1 to 1 is pulled to the nearest end.
   - The attack, decay, sustain level and release have the same meaning as a SoundFont 2 instrument's volume envelope, so the composer can later reuse them for its instruments. There the player holds each note as long as the song says, and the gate length is not used.
5. Envelope box and result plot, in two pull requests. Done:
   1. The envelope box, to the right of the oscillator box, holding an ADSR envelope of the synth. Done.
      - **Attack**, **Decay**, **Release** and **Gate length**: each a number field from 0 to 5 s. A typed value outside 0 to 5 s is pulled to the nearest end.
      - **Bend**: a number field from -1 to 1 for each of attack, decay and release, stepping by 0.1. A typed value outside -1 to 1 is pulled to the nearest end.
      - **Sustain**: a number field from 0 to 1, pulled into 0 to 1 the same way.
      - Values apply as they are typed, as in the oscillator box. The arrow keys and the spinner step every other field by 0.01 within its range.
      - **Sample rate**: a pick of 11 025, 22 050, 32 000 or 44 100 Hz. It is the rate the sound is rendered at in 5.2, and played and exported at later.
      - On opening: attack 0.01 s with bend 0, decay 0.1 s with bend 1, sustain 0.6, release 0.3 s with bend 1, gate length 0.5 s (a plucked tone of 0.8 s), at 22 050 Hz.
   2. The render and the result plot. The synth renders a sound: it multiplies the oscillator's signal by the envelope and samples it at the sample rate, from 0 to the gate length plus the release (0.8 s at 22 050 Hz is 17 640 samples). These samples are what the result plot draws and what is played and exported later; they are rendered again whenever the oscillator box or the envelope box changes. The result plot, below the envelope box, shows the whole sound as a filled band, like an audio editor: for each slice of its width, a bar from the lowest to the highest sample in that slice. A sine with a slow attack looks like a band that widens. Done.
6. Play preview: a **Play** button below the result plot plays the rendered sound through the browser's audio, at the sound's sample rate. Done.
   - What is played is the WAV that export writes later: the rendered samples turned into 16-bit PCM by the synth. A tail too quiet for 16 bits is silent in the preview as in the file.
   - While the sound plays, the button says **Stop**, and pressing it silences the sound at once. When the sound ends or is stopped, the button says **Play** again.
   - A change in the oscillator box or the envelope box while the sound plays does not touch it: the sound plays to its end as it was (a 3 s tone changed from 440 Hz to 300 Hz at 1 s goes on at 440 Hz). The next Play plays the changed sound.
   - **Loop**: a switch next to the button, off on opening. While it is on, the sound starts again after a pause once it ends, until Stop is pressed.
   - **Pause (s)**: a number field next to the switch, from 0 to 5 s, 0.25 s on opening: the silence between two rounds of the loop. With 0 the next round follows with no gap. It is greyed out while the loop is off. It is typed and stepped like the envelope box's fields, by 0.01, and a typed value outside 0 to 5 s is pulled to the nearest end. A change is used from the next round on.
   - Each round of the loop plays the sound as it is when the round starts. A change during a round is heard from the next round (looping a 0.8 s pluck and changing 440 Hz to 300 Hz at 0.3 s: the round plays out at 440 Hz, the next is at 300 Hz).
   - Switching the loop off while the sound plays lets the current round end, then the sound stops. Switched off in the pause between rounds, the sound stops there. Switching it on while the sound plays makes the sound start again after the pause once it ends.
   - Only the button starts the sound; no key does.
   - Web Audio needs the next round of a loop before it is due, to start it on time after the pause: it is taken 0.1 s before the current round ends, so a change in those last 0.1 s is heard a round later.
7. Export to WAV and save as JSON, in one pull request. An **Export** button (an arrow up out of a tray), at the right end of the play controls' line, opens the export dialog, over the darkened app; both files are browser downloads. Done.
   - **Name**: a text field, "sound" on opening. Both files take their name from it: "jump" gives jump.wav and jump.json.
   - **WAV** and **JSON**: two checkboxes, both ticked on opening. **Download** saves each ticked file and closes the dialog: with only WAV ticked, "jump" gives jump.wav alone.
   - The name is trimmed of spaces at its ends. While it is empty, or while neither checkbox is ticked, Download is greyed out.
   - **Cancel** or the Escape key closes the dialog without a download. The name and the ticks stay as they were for the next time the dialog opens, until the page is reloaded.
   - A character a file name cannot hold (`/ \ : * ? " < > |`) becomes `-` in the file name: "hit/2" gives hit-2.wav. The JSON keeps the name as typed.
   - **WAV**: the sound as a 16-bit PCM mono WAV at the sound's sample rate, written by the synth. It is the same WAV the play preview plays, so what is heard is what is exported.
   - **JSON**: the design as a config to open again later: the name, the oscillator box (wave, frequency with its lower and upper bounds, amplitude, phase, duty, seed) with the pitch box's slide and the envelope box (attack, decay and release with their bends, sustain, gate length) and the sample rate.
   - The loop switch and the pause are not saved: they belong to the preview, not to the sound.
   - The config holds a format name and a version number, `"format": "sounds-of-arcade-sound"` and `"version": 1`, so a later loader can tell a config from another JSON file and read older versions. It is indented to be readable and compared in a diff.
   - Loading a config follows in step 15.
   - The Play, Stop and Export buttons show icons instead of words (▶, ■ and an arrow up out of a tray), all three of one width. Each still has its word as its name for screen readers and as its tooltip.
8. Noise, as a fifth wave of the oscillator box, in one pull request. Done.
   - **Noise**: picked like the other waves. It jumps to a new random level once each cycle and holds it until the next, as on old arcade sound chips, so the frequency sets its pitch: 100 Hz rumbles like an explosion, 8000 Hz hisses. Amplitude scales it like any wave.
   - **Seed**: a number field next to the duty, a whole number from 0 to 9999, 1 on opening, greyed out unless the noise is picked. The same seed always gives the same noise, so the plot, the preview and the WAV agree; another seed gives noise that sounds alike but not the same. It steps by 1, and a typed fraction is rounded to the nearest whole number (2.5 gives 3), pulled into 0 to 9999 like the other fields.
   - **Phase** is greyed out while the noise is picked: noise has no shape to shift.
   - The waveform plot shows 32 steps of the noise instead of two cycles, as two cycles would be only two flat steps. Its name for screen readers says so.
   - The synth's oscillator takes the wave `noise` and a `seed`. Its noise is a hash of the seed and the number of the cycle rather than a generator that counts on, so a signal gives the same level whenever and in whatever order it is asked.
   - The JSON config holds the seed in the oscillator box and goes to `"version": 2`.
9. Pitch slide, in a pitch box, and the sample rate moved into the result box, in one pull request. It makes drums possible: a kick is a sine whose pitch falls fast (160 Hz to 55 Hz over 0.08 s) under a short decay. Done.
   - **Pitch box**: a box of its own between the oscillator box and the envelope box, as the pitch movements (the slide now, vibrato later) belong to the oscillator but would crowd its box. With several oscillators each would get its own pitch box beside it. It holds a **Slide** switch, off on opening. While it is on, the pitch starts at the frequency and slides to **Slide to (Hz)** over **Slide time (s)**, then stays there until the sound ends. Its three fields are greyed out while the slide is off, and the oscillator then stays at its frequency.
   - **Slide to (Hz)**: a number field within the frequency's lower and upper bounds, stepping by 1 and pulled into them like the frequency, also when the bounds are narrowed past it. 110 Hz on opening.
   - **Slide time (s)**: a number field from 0 to 5 s, stepping by 0.01. With 0 the pitch is at the slide's end from the start. 0.1 s on opening.
   - **Slide bend**: a number field from -1 to 1, stepping by 0.1, bent like the envelope's stages: 0 slides at an even pace in hertz, 1 moves fast at first and slowly towards its end (the falling pitch of a kick), -1 slowly at first and fast towards its end. 1 on opening.
   - A typed value outside a field's range is pulled to the nearest end, as in the other fields.
   - The noise slides too, as its frequency sets its pitch: noise falling from 8000 Hz to 200 Hz is a sweep from a hiss to a rumble.
   - **Sample rate**: the choice of 11 025, 22 050, 32 000 or 44 100 Hz moves from the envelope box into the result box, below the result plot, as it belongs to the rendered sound rather than to the envelope's shape: the same envelope keeps its shape at every rate, and a SoundFont instrument takes its rate from its samples, not from its envelope. It is stored on its own beside the boxes.
   - The boxes stand in one row, in the order the signal flows: oscillator, pitch, envelope, result (until now the result plot was below the envelope box). Rows of choices, such as the waves and the sample rates, wrap onto a second line where a box is narrow.
   - The waveform plot still shows the wave at the frequency the slide starts from; the result plot shows the whole sound.
   - The synth's `frequencySlide` gives an oscillator the cycles of the slide, counted from the bent frequency so the wave runs on without a jump. The envelope's stages and the slide share the synth's bend.
   - The JSON config holds the pitch slide with the oscillator it belongs to, under `"oscillator"`, and the sample rate on its own, as `"sampleRate"` beside `"envelope"`. It goes to `"version": 3`, which also covers the envelope's bends replacing its curves.
10. Compact boxes that open on click, in one pull request. They make room for the further rows of steps 11 to 13. Done.

- The oscillator, pitch and envelope boxes stand small in the row. Each is a button with the box's title and its values, each value on a line of its own as its name, a colon and the value:
  - Oscillator: the wave, frequency and amplitude, then every other value the picked wave uses: the phase for the sine, triangle, sawtooth and square, also at 0, the duty for the square and the seed for the noise (`Wave: Square`, `Freq: 440 Hz`, `Amp: 1`, `Phase: 0`, `Duty: 0.125`; `Wave: Noise`, `Freq: 100 Hz`, `Amp: 1`, `Seed: 1`), and a small waveform plot below.
  - Pitch: `Slide: off`, or the slide (`Slide: 440 → 110 Hz`, `Time: 0.1 s`, `Bend: 1`).
  - Envelope: the stages, sustain and gate (`A: 0.01 s`, `D: 0.1 s`, `S: 0.6`, `R: 0.3 s`, `Gate: 0.5 s`), with a stage's bend only when it is not 0 (`D: 0.1 s (bend 1)`).
  - Each value is shown with at most three decimals, trailing zeros dropped: an attack typed as 0.123456 s shows as `A: 0.123 s`. The open box holds the exact value.
- A click, Enter or Space opens the full box as an overlay: it grows from its small box towards the centre of the window in a short animation, over the darkened app, as the export dialog does. With the system set to reduce motion, it appears in the centre at once. The focus moves to the box's first field.
- It closes on a press outside it, on Escape (the focus goes back to the small box), or when the keyboard focus leaves it. Presses and typing inside it keep it open. A press on another small box, seen through the darkened app, closes it and opens that box instead. Closing, it shrinks back into its small box, the reverse of its opening; with the system set to reduce motion it is gone at once.
- Values change while the box is open, and the result plot follows them behind the darkened app: the changed sound is seen once the box closes.
- The **Play** button and the **Loop** switch also stand beside the open box, in a narrow strip that slides out from behind it once it has grown, so the changed sound can be heard while it is edited. They play, stop and loop the same sound as those of the result box: a loop started beside the box plays on when it closes, and the result box's button then says **Stop**. The pause between rounds is set in the result box only.
- The result box always stays full: its plot, the sample rate, Play and Export are in sight whenever no box is open.
- Which box is open, if any, is kept in the app's state, so only one can be. It is not saved in the JSON config, and no box is open when the app starts.
- A press inside the open box on no field keeps it open, as does leaving the window: only a press on the darkened app outside it closes it.

11. Mixing in the synth, in one pull request. Done.

- A sound is a list of voices, each with its oscillator, its envelope, a **level** and a **delay** in seconds. `renderSound` takes this list in place of its one oscillator and envelope; there is no separate one-voice form.
- A voice is silent until its delay has passed, then plays from its start as it would on its own, multiplied by its level.
- The sound lasts until the last voice ends: its delay plus its gate length plus its release (a voice of 0.8 s delayed by 0.5 s beside one of 0.3 s: the sound lasts 1.3 s). A sound with no voices has no samples.
- A sound also has a **master level**. Its samples are the voices added up, multiplied by the master level. Nothing is scaled down by itself: the levels are always what is heard. A sum beyond -1 to 1 stays as it is in the samples, and the 16-bit conversion cuts it to full scale, as it does now (two sines at level 0.8 peaking together at 1.6, at master level 1, are cut to 1 there; at master level 0.6 they peak at 0.96 and nothing is cut).
- The levels are used as given: 0.5 halves a voice, 1.5 makes it louder, a negative level turns its wave upside down. A negative delay is pulled to 0.
- The soundmaker renders its one oscillator and envelope as a list of one voice, at level 1 and delay 0, with master level 1, so the page looks and sounds the same.

12. The app's state as rows, in one pull request. It prepares the mixer of step 13: the page still shows one row and looks and sounds the same. Done.

- **Row**: the oscillator (with its pitch slide) and the envelope become one row, which also holds the row's **level** and **delay (s)**. The state holds a list of rows, one on opening, at the boxes' opening values with level 1 and delay 0, and a **master level**, 1 on opening.
- Each row has an id of its own, and every action of the oscillator, pitch and envelope boxes names the row it changes: a frequency set in the second row leaves the first row's frequency as it was.
- **Adding and removing rows**: the state can add a row, with the boxes' opening values, level 1 and delay 0, at the end of the list, and remove a row by its id. It holds at most four rows and at least one: a fifth add changes nothing, and so does removing the only row. Nothing on the page adds or removes a row until step 13.
- Level, delay and master level are pulled into their ranges as the mixer's fields will set them in step 13: level and master level 0 to 1, delay 0 to 5 s.
- **Sound**: the rows are the voices of the synth's sound, each at its level and delay, mixed at the master level. With the one row at level 1 and delay 0 and master level 1 the sound is what it is now.
- The sample rate, the result box, the play preview and the export stay shared by all rows: they belong to the mixed sound, which the synth renders at one rate.
- **Open box**: which box is open names its row as well as the box (the pitch box of the second row), so a box of one row opens and closes alone.
- The JSON config holds the rows in their order under `"rows"`, each with its `"oscillator"` (with the pitch slide), `"envelope"`, `"level"` and `"delay"`, and `"masterLevel"` and `"sampleRate"` beside them. The rows' ids are not saved: they only tell the rows apart while the app runs. It goes to `"version": 4`.

13. The plus button and the mixer box, with a mute for each row, in one pull request. Done.

- **Mixer box**: a column of its own between the rows and the result box. It stands full, like the result box, and does not open on a click. It holds a line for each row, standing level with its row like a channel strip, then the master level and the clipping warning at its bottom.
- **A row's line**: its number in the list (**Row 1** to **Row 4**), **Level** (a number field from 0 to 1, 1 on opening), **Delay (s)** (a number field from 0 to 5 s, 0 on opening), a **Mute** switch and a **×** button. The fields are typed and stepped like the envelope box's, by 0.01, and a typed value outside their range is pulled to the nearest end.
- **+**: a button under the last row adds a row with the boxes' opening values, level 1, delay 0 and not muted, at the end of the list. With four rows it is gone, and it comes back when a row is removed.
- **×**: removes its row, with all its settings, at once. It is shown on every row's line while there are two rows or more, the first row's too, and on none while there is one. The rows below move up and take the next lower number: removing row 2 of three makes row 3 the new row 2.
- **Mute**: off on opening. A muted row is left out of the mix, as if it were not there, and its level, delay and boxes keep their values: row 2 at level 0.7, muted, is silent and its level still says 0.7; unmuted, it plays at 0.7 again. A muted row does not count towards the length of the sound either (a muted row of 1.3 s beside one of 0.8 s: the sound lasts 0.8 s). With every row muted the sound has no samples: the result plot is empty and Play is greyed out.
- **Master level**: a number field from 0 to 1 below the rows' lines, 1 on opening, typed and stepped like the rows' levels: the whole mix is multiplied by it.
- **Clipping warning**: while any sample of the mix is beyond -1 to 1, the mixer box shows a warning that the mix clips. Lowering the levels or the master level, or muting a row, makes it go away.
- **The result plot shows the mix as it is heard**: the samples the preview plays and the WAV holds, cut to full scale where they go beyond -1 to 1 (a peak of 1.4 is drawn at 1). The bars of the band where the mix was cut are drawn in the warning colour, the rest in the band's colour: a kick and a hiss together peaking at 1.4 in their first 0.05 s show a red stretch at the start.
- The result plot, the preview and the WAV are the mix of the rows that are not muted.
- The JSON config holds each row's `"muted"` beside its `"level"` and `"delay"`, and goes to `"version": 5`.

14. The compressor, in the synth and in a box of its own, in one pull request. Done. It turns the loud parts of the mix down, so a mix can be louder overall without clipping.

- **Compressor box**: a column of its own between the mixer and the result box. It stands full, like them, and does not open on a click.
- The synth adds the voices up, applies the master level, then compresses the mix, in the order of the boxes: lowering the master level also makes the compressor turn less down.
- **Clip**: a diode in the compressor box, beside the Compress switch, in place of the clipping warning in the mixer box. It is lit red while any sample of the compressed mix, which is what is heard, is beyond -1 to 1, and dark otherwise. It works while the compressor is off too.
- **Compress**: a switch in the compressor box, off on opening. Its fields are greyed out while it is off, and the mix then passes as it is.
- **Threshold**: a number field from 0 to 1, 0.5 on opening, the level above which the compressor turns the sound down.
- **Ratio**: a number field from 1 to 20, 4 on opening, how hard it turns it down: with threshold 0.5 and ratio 4, a peak of 0.9 (0.4 above the threshold) comes out at 0.6 (0.5 + 0.4 / 4). Ratio 1 changes nothing.
- **Attack (s)**: a number field from 0 to 1 s, 0.005 on opening, how fast the compressor turns the sound down once it goes above the threshold. After this time it is 63 % of the way there, after three times as long 95 %; at 0 it is there at once. A peak shorter than the attack is hardly turned down, so it can still clip.
- **Release (s)**: a number field from 0 to 1 s, 0.1 on opening, how fast it lets the sound back up once it falls below the threshold, counted like the attack.
- **Makeup gain**: a number field from 0 to 10, 1 on opening, that multiplies the compressed mix, to bring it back up after the peaks have been pressed down.
- A typed value outside a field's range is pulled to the nearest end, as in the other fields.
- The JSON config holds the compressor under `"compressor"` after `"masterLevel"`, with its `"active"`, `"threshold"`, `"ratio"`, `"attack"`, `"release"` and `"makeupGain"`, also while it is off, and goes to `"version": 6`.

15. Opening a saved config, in one pull request: an exported JSON gives back its whole design. Done.

- **Open**: a button beside the Export button (an import icon: an arrow into a tray), which shows the browser's file picker for one JSON file. A JSON file dropped anywhere on the page opens in the same way; while a file is dragged over the page, the page is highlighted.
- The file replaces the whole design: the rows with their mutes, the master level, the compressor and the sample rate. Its name becomes the name in the export dialog: opening jump.json, saved as "jump", offers "jump" again. The loop switch, the pause and the ticks of the export dialog stay as they are.
- An open box closes when a file replaces the design. A sound that is playing plays to its end as it was, as with any other change; a loop takes the opened sound from its next round.
- **Unsaved design**: when the design differs from the one last exported as JSON or opened, a dialog asks "Replace the current sound?", with **Replace** and **Cancel**; Cancel or Escape keeps the design. Otherwise the file opens at once. Before any export or opening, the design is compared with the one the app starts with, so an untouched page never asks. Exporting the WAV alone does not count as saving, as a WAV cannot be opened again. A change that is changed back (440 Hz to 300 Hz to 440 Hz) does not count, and neither does a new name alone.
- The file is checked before the question is asked, so a file that cannot be opened never asks. It is refused with a message in a dialog, and the design stays as it was.
- **Refused files**: a file that is not JSON (one without a name ending in .json or the JSON file type is refused without being read) or does not have the format name `"sounds-of-arcade-sound"` ("This is not a soundmaker file"), one of another version than 6, with its version named ("This file has version 3; only version 6 can be opened"), and several files dropped at once ("Drop one file at a time").
- **Missing or wrong values**: a missing value, one of the wrong kind (a level that is a text), or one that is not among its choices (an unknown wave, a sample rate of 48 000 Hz) refuses the file, with a message naming the first such value ("Row 2 has no delay"). So do no rows, more than four rows, and a lower frequency bound above the upper one.
- A number outside its field's range is pulled to the nearest end, as when it is typed: a level of 7 opens as 1, a seed of 2.5 as 3, and a frequency outside its row's bounds is pulled into them. Values the app does not know are ignored.
- The JSON config stays at `"version": 6`. Older versions are not read. From now on, a step that changes the config's shape also adds the conversion from the version before it, so files from version 6 onwards keep opening.

16. The toolbox, in one pull request: a row holds only the boxes it needs. Done.

- **Toolbox**: a strip above the rows with a tile for each box a row can do without: **Pitch** and **Envelope**. A row starts with its oscillator box alone, on opening the app and on **+**.
- **Pulling a box in**: drag its tile onto a row, or click the tile and then the row; Enter and Space work as the click. While a tile is held, every row that lacks its box is covered by a target ("Add Pitch to row 2"). Escape or a second click on the tile lets it go. The box comes in at its opening values, in the order the signal flows: oscillator, pitch, envelope.
- A row takes each box once. A tile is greyed out once every row has its box.
- **×**: a button in the corner of the pitch and envelope boxes takes the box out of its row, with its settings, at once. The oscillator box has none.
- The pitch box's **Slide** switch is gone: the pitch slides while the row has the box.
- **Length (s)**: a number field in the oscillator box from 0 to 5 s, 0.5 on opening, in place of the envelope box's gate length. Without an envelope the tone stands at full level and stops at its length; with one, the release rings on after it (a length of 0.5 s and a release of 0.3 s last 0.8 s).
- The JSON config holds `"length"` in each row's `"oscillator"` in place of the envelope's `"gate"`, `null` for a `"slide"` or `"envelope"` the row does not have, and no `"active"` in the slide. It goes to `"version": 7`. A version 6 file still opens and sounds the same: its gate becomes the length, and a slide that was off becomes none, so its settings are not kept.

## Later

- Vibrato.
- Drive: a modifier that amplifies and clips a signal. Drive 1 leaves a sine as it is, a large drive turns it into a square.
- Low-pass filter.
- A desktop app built with Tauri, with native save and open dialogs. Until then the app is a web page, and exports are browser downloads.
