const errorHandler = (err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  const payload = {
    message: err.message || 'Internal Server Error'
  };

  // include validation errors if present
  if (err.name === 'ValidationError') {
    payload.errors = Object.keys(err.errors).reduce((acc, key) => {
      acc[key] = err.errors[key].message;
      return acc;
    }, {});
  }

  res.status(statusCode).json(payload);
};

module.exports = { errorHandler };
