import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Node 25 and newer have their own localStorage, which does not work unless Node gets a file for it,
// and it hides the test browser's one. Put the test browser's storage back.
const testBrowser = (globalThis as unknown as { jsdom?: { window: Window } }).jsdom;
for (const name of ["localStorage", "sessionStorage"] as const) {
  if (testBrowser && typeof globalThis[name]?.clear !== "function") {
    Object.defineProperty(globalThis, name, { configurable: true, value: testBrowser.window[name] });
  }
}
