// Simple logger
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });

  next();
};

// Detailed logs (only in dev)
export const detailedLogger = (req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('--- Request Details ---');
    console.log('Method:', req.method);
    console.log('URL:', req.originalUrl);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('Query:', req.query);
    console.log('Params:', req.params);
    console.log('User:', req.user?.username || 'Anonymous');
    console.log('--- End Request ---\n');
  }
  next();
};
