import js from '@eslint/js';
import globals from 'globals';

// Flat ESLint config for the Accom by Emlen static site.
//
// This is a vanilla HTML/CSS/JS site with no bundler/no build-time
// transform: master/ is the editable source, and public/ is a generated
// artifact assembled byte-for-byte from master/+pages/ by
// do-not-touch/scripts/build.mjs (see package.json's "build"/"verify-build").
// We lint master/ (the source of truth) only — linting the generated copy
// in public/ too would just duplicate the same findings. This config checks
// for correctness (unused vars, undefined globals, etc.) only; it
// intentionally does not enable stylistic/formatting rules or `--fix`, to
// avoid any risk of rewriting live, production-deployed markup/behavior.
export default [
  js.configs.recommended,
  {
    ignores: ['public/**', 'master/assets/vendor/**', 'node_modules/**', 'do-not-touch/screenshots/**', 'qa-results/**'],
  },
  {
    files: ['master/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: {
        ...globals.browser,
        // Vendored GSAP/ScrollTrigger (master/assets/vendor/*) attach these
        // as real globals; they are never imported as modules.
        gsap: 'readonly',
        ScrollTrigger: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'none' }],
      // Several live scripts intentionally swallow best-effort failures
      // (e.g. `try { await img.decode(); } catch (e) {}`) — not a bug.
      'no-empty': 'off',
    },
  },
  {
    // catalogue-bridge.js and accom-we-gallery.js are plain (non-module)
    // <script> tags that intentionally read globals set by another inline
    // or external <script> on the same page — not a reference error.
    files: ['master/catalogue-bridge.js'],
    languageOptions: {
      globals: { properties: 'writable', refreshCatalogueChoices: 'readonly', render: 'readonly' },
    },
  },
  {
    files: ['master/assets/accom-we-gallery.js'],
    languageOptions: {
      globals: { embeddedAssets: 'readonly' },
    },
  },
  {
    files: ['server.mjs', 'do-not-touch/scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      // capture-layout.mjs runs mostly under Node, but its
      // `page.evaluate(() => ...)` callbacks are serialized and executed
      // inside the browser, so both globals are legitimately in play.
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'none' }],
    },
  },
  {
    files: ['do-not-touch/tests/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'none' }],
    },
  },
];
