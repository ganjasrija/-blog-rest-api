const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCreateAuthor(req, res, next) {
  const { name, email } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Name is required and must be a non-empty string'
    });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Email is required and must be a valid email format'
    });
  }

  next();
}

function validateUpdateAuthor(req, res, next) {
  const { name, email } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Name must be a non-empty string'
      });
    }
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Email must be a valid email format'
      });
    }
  }

  next();
}

function validateCreatePost(req, res, next) {
  const { title, content, author_id } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Title is required and must be a non-empty string'
    });
  }

  if (!content || typeof content !== 'string' || content.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Content is required and must be a non-empty string'
    });
  }

  if (author_id === undefined || author_id === null) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'author_id is required'
    });
  }

  // Parse check
  const parsedId = Number(author_id);
  if (isNaN(parsedId) || !Number.isInteger(parsedId) || parsedId <= 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'author_id must be a valid positive integer'
    });
  }

  next();
}

function validateUpdatePost(req, res, next) {
  const { title, content } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Title must be a non-empty string'
      });
    }
  }

  if (content !== undefined) {
    if (typeof content !== 'string' || content.trim() === '') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Content must be a non-empty string'
      });
    }
  }

  next();
}

module.exports = {
  validateCreateAuthor,
  validateUpdateAuthor,
  validateCreatePost,
  validateUpdatePost
};
