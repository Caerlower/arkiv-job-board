/**
 * Brotli-wasm shim for Vite. The SDK expects Brotli-compressed tx data; in Vite
 * the default brotli-wasm entry can fail to load the WASM (wrong path), so we
 * load it explicitly with ?url and pass to init(). We re-export so the SDK's
 * dynamic import("brotli-wasm") gets a working instance (via Vite alias).
 */
// Relative to src/lib/ -> node_modules is at ../../node_modules
// @ts-expect-error - pkg.web not in package exports
import init, * as brotli from '../../node_modules/brotli-wasm/pkg.web/brotli_wasm.js';
// @ts-expect-error - Vite ?url returns string
import wasmUrl from '../../node_modules/brotli-wasm/pkg.web/brotli_wasm_bg.wasm?url';

const brotliPromise = init(wasmUrl).then(() => brotli);

export default brotliPromise;
