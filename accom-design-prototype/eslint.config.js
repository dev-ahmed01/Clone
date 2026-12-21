import js from '@eslint/js';
import globals from 'globals';

// Flat ESLint config for the Accom by Emlen static site.
//
// This is a vanilla HTML/CSS/JS site with no bundler and no build step, so
// every file under public/ runs directly in the browser exactly as checked
// in — this config lints for correctness (unused vars, undefined globals,
// etc.) only. It intentionally does not enable stylistic/formatting rules
// or `--fix`, to avoid any risk of rewriting live, production-deployed
// markup/behavior.
export default [
  js.configs.recommended,
  {
    ignores: ['public/assets/vendor/**', 'node_modules/**', 'screenshots/**', 'qa-results/**'],
  },
  {
    files: ['public/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: {
        ...globals.browser,
        // Vendored GSAP/ScrollTrigger (public/assets/vendor/*) attach these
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
    files: ['public/catalogue-bridge.js'],
    languageOptions: {
      globals: { properties: 'writable', refreshCatalogueChoices: 'readonly', render: 'readonly' },
    },
  },
  {
    files: ['public/assets/accom-we-gallery.js'],
    languageOptions: {
      globals: { embeddedAssets: 'readonly' },
    },
  },
  {
    files: ['server.mjs', 'scripts/**/*.mjs'],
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
    files: ['tests/**/*.mjs'],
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
