const { Post, Author } = require('../models');

// POST /posts
async function createPost(req, res, next) {
  try {
    const { title, content, author_id } = req.body;

    // Check referential integrity: verify that the author exists first
    const author = await Author.findByPk(author_id);
    if (!author) {
      const error = new Error('Author does not exist');
      error.status = 400; // Return 400 Bad Request
      throw error;
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      author_id
    });

    return res.status(201).json(post);
  } catch (error) {
    next(error);
  }
}

// GET /posts
async function listPosts(req, res, next) {
  try {
    const { author_id } = req.query;
    const where = {};

    if (author_id) {
      const parsedId = Number(author_id);
      if (!isNaN(parsedId)) {
        where.author_id = parsedId;
      }
    }

    // Eager Loading: Join with Author model to fetch nested structures in a single query
    const posts = await Post.findAll({
      where,
      include: [{
        model: Author,
        as: 'author',
        attributes: ['name', 'email']
      }]
    });

    return res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
}

// GET /posts/:id
async function getPost(req, res, next) {
  try {
    const { id } = req.params;

    // Eager Loading: Join with Author in single query
    const post = await Post.findByPk(id, {
      include: [{
        model: Author,
        as: 'author',
        attributes: ['name', 'email']
      }]
    });

    if (!post) {
      const error = new Error(`Post with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    return res.status(200).json(post);
  } catch (error) {
    next(error);
  }
}

// PUT /posts/:id
async function updatePost(req, res, next) {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const post = await Post.findByPk(id);

    if (!post) {
      const error = new Error(`Post with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    if (title !== undefined) {
      post.title = title.trim();
    }
    if (content !== undefined) {
      post.content = content.trim();
    }

    await post.save();

    return res.status(200).json(post);
  } catch (error) {
    next(error);
  }
}

// DELETE /posts/:id
async function deletePost(req, res, next) {
  try {
    const { id } = req.params;
    const post = await Post.findByPk(id);

    if (!post) {
      const error = new Error(`Post with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    await post.destroy();

    return res.status(200).json({
      message: 'Post deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

// GET /authors/:id/posts
async function listAuthorPosts(req, res, next) {
  try {
    const { id } = req.params;

    // Verify if author exists
    const author = await Author.findByPk(id);
    if (!author) {
      const error = new Error(`Author with ID ${id} not found`);
      error.status = 404;
      throw error;
    }

    // Retrieve all posts belonging to the specific author
    const posts = await Post.findAll({
      where: { author_id: id }
    });

    return res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createPost,
  listPosts,
  getPost,
  updatePost,
  deletePost,
  listAuthorPosts
};
