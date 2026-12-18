// redux-persist's own `redux-persist/lib/storage` is a transpiled CJS module
// (`exports.default = ...`) whose default export some bundler/esbuild
// version combinations double-wrap during dependency pre-bundling, yielding
// `{ default: <realStorage> }` instead of the storage object itself - this
// broke persistStore() at runtime inside the VS Code webview (Vite 8 bump).
// Reimplementing the same localStorage-backed engine directly avoids relying
// on that interop behavior entirely.
export const webviewLocalStorage = {
  getItem(key: string): Promise<string | null> {
    return Promise.resolve(window.localStorage.getItem(key));
  },
  setItem(key: string, value: string): Promise<void> {
    window.localStorage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem(key: string): Promise<void> {
    window.localStorage.removeItem(key);
    return Promise.resolve();
  },
};
