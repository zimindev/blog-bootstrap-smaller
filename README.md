# Make Bootstrap Smaller: Only What You Use 🪶

![Make Bootstrap Smaller: Only What You Use](cover.png)

> How to reduce the size of Bootstrap 5: import only the needed parts of Sass and JavaScript, remove unused classes with PurgeCSS, and real numbers.

📖 Read on the blog: [blog.zimin.dev/reduce-bootstrap-css-js-size-purgecss](https://blog.zimin.dev/reduce-bootstrap-css-js-size-purgecss/)

▶️ Live demo: [zimindev.github.io/blog-bootstrap-smaller](https://zimindev.github.io/blog-bootstrap-smaller/)

Hi, friends! Bootstrap has more than a hundred kinds of blocks, and your page uses ten of them. All the rest is also downloaded. Is it a disaster? No: 30 KB of styles after compression. But on a phone every file counts, and it is easy to fix. In the demo delete lines, press Run and look at the size.

```scss
// always needed
@import "bootstrap/scss/functions";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/root";
@import "bootstrap/scss/reboot";

// what our page uses
@import "bootstrap/scss/type";
@import "bootstrap/scss/containers";
@import "bootstrap/scss/grid";
@import "bootstrap/scss/buttons";
@import "bootstrap/scss/card";

// we have no such blocks, so we do not connect them:
// @import "bootstrap/scss/carousel";
// @import "bootstrap/scss/accordion";
// @import "bootstrap/scss/modal";

// small classes like mt-3 and d-flex: the heaviest part
@import "bootstrap/scss/utilities";
@import "bootstrap/scss/utilities/api";
```

```html
<div class="container py-4">
  <h1 class="h3">Green Corner 🪴</h1>
  <div class="row g-3">
    <div class="col-6"><div class="card"><div class="card-body">🌵 Cactus
      <button type="button" class="btn btn-success btn-sm ms-2">Buy</button></div></div></div>
    <div class="col-6"><div class="card"><div class="card-body">🌿 Fern
      <button type="button" class="btn btn-success btn-sm ms-2">Buy</button></div></div></div>
  </div>
</div>
```

## Real numbers

I measured the files of version 5.3.9 with gzip, the way a visitor gets them:

- all styles: 30 KB
- the set from the demo: 15 KB
- the same set after PurgeCSS for this small page: 3 KB
- only the grid, the file `bootstrap-grid.min.css`: 6 KB
- all scripts with Popper: 23 KB

## Step 1. Only the needed styles

It is the list from the demo. The order is important, take it from the file `bootstrap.scss`. If a block looks broken after that, you forgot its file: close buttons are in `close`, windows are in `modal`, and dropdown menus are in `dropdown`.

## Step 2. Only the needed scripts

`main.js`:

```javascript
// instead of import 'bootstrap'
import 'bootstrap/js/dist/collapse';
import 'bootstrap/js/dist/modal';
```

If there are no dropdowns, tooltips and popovers, Popper will not be in the build at all.

## Step 3. PurgeCSS: delete unused classes

It reads your HTML and keeps only the classes it finds:

```bash
npm install --save-dev purgecss
npx purgecss --css dist/styles.css --content "dist/**/*.html" "dist/**/*.js" --output dist/styles.min.css
```

The danger: a class that is added by a script can be deleted too. Bootstrap adds `show`, `collapsing`, `modal-backdrop` and others by itself. Tell PurgeCSS about them:

`purgecss.config.js`:

```javascript
module.exports = {
  content: ['dist/**/*.html', 'src/**/*.js'],
  css: ['dist/styles.css'],
  output: 'dist/styles.min.css',
  variables: false,
  safelist: {
    standard: ['show', 'showing', 'hiding', 'fade', 'collapse', 'collapsing', 'collapsed', 'active'],
    greedy: [/^modal/, /^offcanvas/, /^tooltip/, /^popover/, /^bs-/, /^carousel/],
  },
};
```

```bash
npx purgecss --config purgecss.config.js
```

Classes that are glued from pieces, like `'text-bg-' + color`, will not be found either. Write the full names in the code, or add them to `safelist`.

## Step 4. Check

- Open every menu, window and message after the cleaning, on a phone too.
- In Chrome DevTools there is a tab Coverage: it shows how much of a file is not used on this page.
- Turn on compression on the server (gzip or Brotli). If it is off, start with it: it gives more than everything else.

## Is it worth it?

One photo of 400 KB weighs more than the whole Bootstrap. So first pictures, then fonts, then this. For an admin panel I do not do it at all.

## Code examples

The demo is in `index.html`, `style.css` and `script.js`. Sass builds Bootstrap right in the browser; `bootstrap-scss.json` holds the SCSS files of [Bootstrap](https://github.com/twbs/bootstrap) 5.3.9 (MIT licence), `theme.css` is the saved result. All snippets from the article as separate files:

- [01-intro.scss](examples/01-intro.scss)
- [02-intro.html](examples/02-intro.html)
- [03-step-2-only-the-needed-scripts.js](examples/03-step-2-only-the-needed-scripts.js)
- [04-step-3-purgecss-delete-unused-classes.sh](examples/04-step-3-purgecss-delete-unused-classes.sh)
- [05-step-3-purgecss-delete-unused-classes.js](examples/05-step-3-purgecss-delete-unused-classes.js)
- [06-step-3-purgecss-delete-unused-classes.sh](examples/06-step-3-purgecss-delete-unused-classes.sh)

---

Author: [Sasha Zimin](https://zimin.dev) · Blog: [blog.zimin.dev](https://blog.zimin.dev)
