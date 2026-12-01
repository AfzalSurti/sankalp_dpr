/**
 * Express 4 does not catch a rejected promise from an async handler. The
 * rejection goes unhandled, Node 22 exits on it, and until Docker restarts the
 * container nginx answers every request with "502 Bad Gateway" — one failed
 * database call took the whole site down with it.
 *
 * This wraps every handler on a router (the middleware like `authenticate`
 * included) so a thrown error or a rejected promise goes to `next(err)`, and
 * the error handler answers that one request with a 500 instead.
 */
export function wrapHandler(fn) {
  if (typeof fn !== 'function' || fn.length > 3) return fn; // leave error handlers alone
  return function wrapped(req, res, next) {
    try {
      const out = fn(req, res, next);
      if (out && typeof out.catch === 'function') out.catch(next);
      return out;
    } catch (e) {
      return next(e);
    }
  };
}

export function catchAsync(router) {
  for (const layer of router.stack) {
    if (layer.route) {
      for (const l of layer.route.stack) l.handle = wrapHandler(l.handle);
    } else {
      layer.handle = wrapHandler(layer.handle);
    }
  }
  return router;
}
