# Stageshow kit

`kit/` is the React kit from the [Stageshow skill](https://github.com/benjitaylor/skills/tree/main/stageshow)
(v1.1.1, MIT, see `LICENSE`), vendored so the site's product illustrations build with no extra runtime. It's
unchanged except that the third-party brand logos (`kit/brands/` and `BrandMark`) are left out, because the site
shows none.

The site's own scenes live in `src/components/stageshow/`. Each one is a decorative `aria-hidden` picture with a
text equivalent beside it, plays once when it scrolls into view and shows its still poster under reduced motion.
Don't edit `kit/` (each file starts with `@ts-nocheck`, and ESLint and Prettier skip it); restyle parts from the scene's own CSS (the kit's styles sit in `@layer stageshow`).
