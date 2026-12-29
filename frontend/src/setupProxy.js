/**
 * Dev server only: CRA loads this file in `npm start`; it is not part of the production build
 * (nginx serves the pre-built files there).
 *
 * The CRA dev server gzips every response on the fly. The dev bundle is over 20 MB, and gzipping
 * it in the Docker container takes 30+ seconds, so a hard reload sits on a pending bundle.js.
 * Serving the JavaScript bundles and their source maps uncompressed over localhost is much
 * faster. Other responses are still compressed.
 */
const UNCOMPRESSED = /^\/static\/js\/.+\.js(\.map)?$/;

module.exports = function setupProxy(app) {
  app.use((req, _res, next) => {
    if (UNCOMPRESSED.test(req.path)) {
      // The compression middleware reads this header when the response starts.
      delete req.headers['accept-encoding'];
    }
    next();
  });
};
