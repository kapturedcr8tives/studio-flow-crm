// Centralized error handler to standardize error responses
export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.expose ? err.message : status >= 500 ? 'Internal Server Error' : err.message || 'Error';
  const detail = process.env.NODE_ENV === 'production' ? undefined : err.stack;
  res.status(status).json({ error: message, code, detail });
}
