const { Sequelize } = require('sequelize');

function errorHandler(err, req, res, next) {
  // Log the error details for debugging
  console.error('[Error Handler]', err);

  // Sequelize Unique Constraint Error (e.g., email already registered)
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: 'Unique constraint violation',
      message: err.errors[0]?.message || 'Email already exists'
    });
  }

  // Sequelize Foreign Key Constraint Error (e.g., post has invalid author_id)
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      error: 'Foreign key constraint violation',
      message: 'Author does not exist'
    });
  }

  // Custom bad requests
  if (err.status === 400) {
    return res.status(400).json({
      error: 'Bad Request',
      message: err.message
    });
  }

  // Custom not found
  if (err.status === 404) {
    return res.status(404).json({
      error: 'Not Found',
      message: err.message
    });
  }

  // Internal Server Error fallback
  return res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
}

module.exports = errorHandler;
