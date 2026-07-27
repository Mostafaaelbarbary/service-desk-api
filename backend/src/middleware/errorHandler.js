  /**
   * Catches any error passed to next(err) and any thrown error from an
   * async route (see asyncHandler below), and returns a consistent
   * JSON error shape instead of leaking stack traces to the client.
   */
  function errorHandler(err, req, res, next) {
    console.error(err);

    const status = err.status || 500;
    const message = status === 500 ? 'Internal server error' : err.message;

    res.status(status).json({ error: message });
  }

  /**
   * Wraps an async route handler so any rejected promise is forwarded
   * to errorHandler instead of crashing the process or hanging the
   * request. Avoids repeating try/catch in every controller.
   */
  function asyncHandler(fn) {
    return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
  }

  module.exports = { errorHandler, asyncHandler };
