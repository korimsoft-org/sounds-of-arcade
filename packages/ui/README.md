# ui

What the look of the apps shares: the theme (`theme.css`, the colours and sizes), the page itself (`root.css`), the glowing buttons and fields (`controls.css`) and React components. The soundmaker and the composer read its source directly, so it has no build of its own.

An app imports `sounds-of-arcade-ui/theme.css`, then `sounds-of-arcade-ui/root.css` and `sounds-of-arcade-ui/controls.css` in its `main.tsx`, and components from `sounds-of-arcade-ui`. `Page` is the app's whole page with its title, and `renderApp(<App />)` draws the app in the `#root` element of its `index.html`.

`haveSameValues(first, second)` tells whether two values, such as two states of an app, hold the same, in whichever order their keys stand.

`IconButton` is a button with an icon in place of its text: `<IconButton icon={IconName.Play} label="Play" onClick={play} />`. The label is its name for screen readers and its tooltip; `title` gives it a longer tooltip.

`RadioChoice` is a group of radio buttons of which one is picked: `<RadioChoice legend="Speed" name="speed" options={[1, 2]} optionNames={{1: 'Slow', 2: 'Fast'}} picked={speed} onPick={pickSpeed} />`. The options listed in `disabledOptions` are greyed out.

`Switch` is a labelled on/off switch: `<Switch label="Loop" isOn={isLooping} onSwitch={switchLoop} />`, where `switchLoop` gets the new state.

`useWindowKeyDown(onKeyDown)` calls the handler for every key pressed on the page, wherever the focus is, until the component is gone.

`VirtualRow` is a row that scrolls sideways and draws only the items in view, for rows too long to draw at once. All its items have the same width, given as a CSS length: `<VirtualRow itemCount={128} itemWidth="24px" renderItem={(index) => …} scroller={scroller} />`. `scroller` is a ref that gets the scrolling element, so the page can scroll it itself.
