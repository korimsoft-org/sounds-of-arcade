# ui

What the look of the apps shares: the theme (`theme.css`, the colours and sizes), the page itself (`root.css`) and React components. The soundmaker and the composer read its source directly, so it has no build of its own.

An app imports `sounds-of-arcade-ui/theme.css` and then `sounds-of-arcade-ui/root.css` in its `main.tsx`, and components from `sounds-of-arcade-ui`.
