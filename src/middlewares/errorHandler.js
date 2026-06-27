const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.status && err.status !== 500) {
    return res.status(err.status).json({
      error: err.name || 'Error',
      message: err.message
    });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred.'
  });
};

module.exports = errorHandler;
