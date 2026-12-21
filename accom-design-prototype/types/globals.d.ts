// Ambient declarations for the handful of `window.*` globals this static
// site uses to share state between otherwise-independent <script> tags.
// See ARCHITECTURE.md §5/§6 for where each one is set and read.
export {};

declare global {
  interface Window {
    ACCOM_HOME_CATALOGUE?: readonly Record<string, unknown>[];
    ACCOM_COUNTRY_CODES?: readonly { iso: string; name: string; code: string }[];
    AE_DASHBOARD_ORIGIN?: string;
    AE_ENQUIRY_ENDPOINT?: string;
    LISTING_DEMO?: readonly Record<string, unknown>[];
    LISTING_DEMO_MEDIA?: Record<string, string>;
  }

  // catalogue-bridge.js is a plain (non-module) <script> that intentionally
  // reads/mutates globals an inline <script> block in listing-archive.html
  // declares earlier on the same page (see ARCHITECTURE.md §5).
  // eslint-disable-next-line no-var
  var properties: Record<string, unknown>[];
  function refreshCatalogueChoices(): void;
  function render(): void;
}
