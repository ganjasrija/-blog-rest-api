const express = require('express');
const router = express.Router();
const authorController = require('../controllers/authorController');
const postController = require('../controllers/postController');
const { validateCreateAuthor, validateUpdateAuthor } = require('../middlewares/validator');

// Core Author CRUD Routes
router.post('/', validateCreateAuthor, authorController.createAuthor);
router.get('/', authorController.listAuthors);
router.get('/:id', authorController.getAuthor);
router.put('/:id', validateUpdateAuthor, authorController.updateAuthor);
router.delete('/:id', authorController.deleteAuthor);

// Nested resource routes
router.get('/:id/posts', postController.listAuthorPosts);

module.exports = router;
