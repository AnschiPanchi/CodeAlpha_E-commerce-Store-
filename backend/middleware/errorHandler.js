function errorHandler(error, _req, res, _next) {
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
}

module.exports = errorHandler;