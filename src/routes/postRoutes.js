const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { validateCreatePost, validateUpdatePost } = require('../middlewares/validator');

// Core Post CRUD Routes
router.post('/', validateCreatePost, postController.createPost);
router.get('/', postController.listPosts);
router.get('/:id', postController.getPost);
router.put('/:id', validateUpdatePost, postController.updatePost);
router.delete('/:id', postController.deletePost);

module.exports = router;
