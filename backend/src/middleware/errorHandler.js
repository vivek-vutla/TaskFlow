export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} was not found.` });
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);

  if (error.code === 'ER_NO_SUCH_TABLE' || error.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({
      message: 'Database is not initialized. Run backend/database/schema.sql first.',
    });
  }

  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({ message: 'Unable to connect to MySQL. Check the backend .env file.' });
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'That value is already in use.' });
  }

  res.status(500).json({ message: 'Something went wrong on the server.' });
}

