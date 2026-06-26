const { Author } = require('../models');

// POST /authors
async function createAuthor(req, res, next) {
  try {
    const { name, email } = req.body;

    const author = await Author.create({
      name: name.trim(),
      email: email.trim().toLowerCase()
    });

    return res.status(201).json(author);
  } catch (error) {
    next(error);
  }
}

// GET /authors
async function listAuthors(req, res, next) {
  try {
    const authors = await Author.findAll();
    return res.status(200).json(authors);
  } catch (error) {
    next(error);
  }
}

// GET /authors/:id
async function getAuthor(req, res, next) {
  try {
    const { id } = req.params;
    const author = await Author.findByPk(id);

    if (!author) {
      const error = new Error(`Author with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    return res.status(200).json(author);
  } catch (error) {
    next(error);
  }
}

// PUT /authors/:id
async function updateAuthor(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const author = await Author.findByPk(id);

    if (!author) {
      const error = new Error(`Author with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    if (name !== undefined) {
      author.name = name.trim();
    }
    if (email !== undefined) {
      author.email = email.trim().toLowerCase();
    }

    await author.save();

    return res.status(200).json(author);
  } catch (error) {
    next(error);
  }
}

// DELETE /authors/:id
async function deleteAuthor(req, res, next) {
  try {
    const { id } = req.params;
    const author = await Author.findByPk(id);

    if (!author) {
      const error = new Error(`Author with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    // Rely on cascading deletes configured in DB schema level (ON DELETE CASCADE)
    await author.destroy();

    return res.status(200).json({
      message: 'Author and associated posts deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createAuthor,
  listAuthors,
  getAuthor,
  updateAuthor,
  deleteAuthor
};
