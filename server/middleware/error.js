export const apiNotFound = (_req, res) => res.status(404).json({ message: 'Endpoint not found' });

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => `${e.path}: ${e.message}`).join('; '); }
  else if (err.name === 'ZodError') { status = 400; message = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '); }
  else if (err.name === 'CastError') { status = 400; message = `Invalid value for ${err.path}`; }
  else if (err.code === 11000) { status = 409; message = `That ${Object.keys(err.keyValue || {})[0] || 'value'} is already in use`; }
  else if (err.name === 'MulterError') { status = 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'Each file must be 8 MB or smaller' : err.message; }
  if (status >= 500) { console.error(err); message = 'Something went wrong. Please try again.'; }
  res.status(status).json({ message });
}
