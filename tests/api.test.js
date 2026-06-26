const request = require('supertest');
const app = require('../src/app');
const { sequelize, Author, Post } = require('../src/models');

beforeAll(async () => {
  // Reset the database schema completely for tests
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  // Clean up database connection
  await sequelize.close();
});

describe('Blog REST API Integration Tests', () => {
  let createdAuthorId;
  let createdPostId;

  describe('Author Endpoints', () => {
    // 1. Create Author
    test('POST /authors - should create a new author successfully', async () => {
      const res = await request(app)
        .post('/authors')
        .send({
          name: 'Jane Doe',
          email: 'jane.doe@example.com'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe('Jane Doe');
      expect(res.body.email).toBe('jane.doe@example.com');
      createdAuthorId = res.body.id;
    });

    // 2. Prevent Duplicate Email Addresses
    test('POST /authors - should return 400 on duplicate email address registration', async () => {
      const res = await request(app)
        .post('/authors')
        .send({
          name: 'Duplicator',
          email: 'jane.doe@example.com'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    // 3. Check Validation Error Handler
    test('POST /authors - should return 400 when email is malformed', async () => {
      const res = await request(app)
        .post('/authors')
        .send({
          name: 'John Smith',
          email: 'john.smith_at_example.com'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    // 4. List Authors
    test('GET /authors - should return all registered authors', async () => {
      const res = await request(app).get('/authors');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    // 5. Retrieve Author
    test('GET /authors/:id - should return single author details', async () => {
      const res = await request(app).get(`/authors/${createdAuthorId}`);
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(createdAuthorId);
    });

    test('GET /authors/:id - should return 404 if author does not exist', async () => {
      const res = await request(app).get('/authors/99999');
      expect(res.status).toBe(404);
    });

    // 6. Update Author
    test('PUT /authors/:id - should update author name', async () => {
      const res = await request(app)
        .put(`/authors/${createdAuthorId}`)
        .send({
          name: 'Jane Smith'
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Jane Smith');
    });
  });

  describe('Post Endpoints & Relationships', () => {
    // 7. Create Post with Invalid Author
    test('POST /posts - should return 400 when author_id does not exist', async () => {
      const res = await request(app)
        .post('/posts')
        .send({
          title: 'Orphan Post',
          content: 'This post is missing a real author.',
          author_id: 99999
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    // 8. Create Post with Valid Author
    test('POST /posts - should create a new post successfully', async () => {
      const res = await request(app)
        .post('/posts')
        .send({
          title: 'My First Blog Post',
          content: 'This is some interesting blog post content.',
          author_id: createdAuthorId
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('My First Blog Post');
      expect(res.body.author_id).toBe(createdAuthorId);
      createdPostId = res.body.id;
    });

    // 9. List Posts (eager loaded author details check)
    test('GET /posts - should retrieve posts with eager-loaded author details', async () => {
      const res = await request(app).get('/posts');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);

      const targetPost = res.body.find(p => p.id === createdPostId);
      expect(targetPost).toBeDefined();
      expect(targetPost).toHaveProperty('author');
      expect(targetPost.author).toHaveProperty('name', 'Jane Smith');
      expect(targetPost.author).toHaveProperty('email', 'jane.doe@example.com');
    });

    // 10. Filter Posts
    test('GET /posts?author_id=X - should support filtering posts by author_id', async () => {
      const res = await request(app).get(`/posts?author_id=${createdAuthorId}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.every(p => p.author_id === createdAuthorId)).toBe(true);
    });

    // 11. Retrieve Post with Nested Author Details
    test('GET /posts/:id - should retrieve a specific post with eager loaded author details', async () => {
      const res = await request(app).get(`/posts/${createdPostId}`);
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(createdPostId);
      expect(res.body).toHaveProperty('author');
      expect(res.body.author).toHaveProperty('name', 'Jane Smith');
    });

    // 12. Update Post
    test('PUT /posts/:id - should modify post details successfully', async () => {
      const res = await request(app)
        .put(`/posts/${createdPostId}`)
        .send({
          title: 'My First Edited Blog Post'
        });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('My First Edited Blog Post');
    });

    // 13. Nested routes: GET /authors/:id/posts
    test('GET /authors/:id/posts - should fetch all posts for the author', async () => {
      const res = await request(app).get(`/authors/${createdAuthorId}/posts`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('My First Edited Blog Post');
    });

    test('GET /authors/:id/posts - should return 200 and empty list if author exists but has zero posts', async () => {
      // Create author with no posts
      const authorRes = await request(app)
        .post('/authors')
        .send({
          name: 'Silent Writer',
          email: 'silent@example.com'
        });
      const silentAuthorId = authorRes.body.id;

      const res = await request(app).get(`/authors/${silentAuthorId}/posts`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    test('GET /authors/:id/posts - should return 404 if author does not exist', async () => {
      const res = await request(app).get('/authors/88888/posts');
      expect(res.status).toBe(404);
    });
  });

  describe('Database Cascade Delete Constraint', () => {
    test('Deleting an Author must cascade-delete all their posts', async () => {
      // 1. Confirm post exists
      const getPostBefore = await request(app).get(`/posts/${createdPostId}`);
      expect(getPostBefore.status).toBe(200);

      // 2. Delete the author
      const deleteAuthorRes = await request(app).delete(`/authors/${createdAuthorId}`);
      expect(deleteAuthorRes.status).toBe(200);

      // 3. Attempt to retrieve the post. Must return 404.
      const getPostAfter = await request(app).get(`/posts/${createdPostId}`);
      expect(getPostAfter.status).toBe(404);
    });
  });
});
