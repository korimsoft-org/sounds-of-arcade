# ui

What the look of the apps shares: the theme (`theme.css`, the colours and sizes), the page itself (`root.css`), the glowing buttons and fields (`controls.css`) and React components. The soundmaker and the composer read its source directly, so it has no build of its own.

An app imports `sounds-of-arcade-ui/theme.css`, then `sounds-of-arcade-ui/root.css` and `sounds-of-arcade-ui/controls.css` in its `main.tsx`, and components from `sounds-of-arcade-ui`.
