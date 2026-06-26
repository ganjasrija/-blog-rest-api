# Blog REST API (Node.js, Express, PostgreSQL & Sequelize)

A robust, production-ready RESTful API for a blog platform managing Authors and Posts with structured relational database constraints. This system implements one-to-many database relationships, cascading deletes, global input validation, centralized error handling, and eager loading database optimization to prevent the N+1 query problem.

---

## Architecture & Database Design

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    authors {
        int id PK
        varchar name "not null"
        varchar email UK "not null, unique"
    }
    posts {
        int id PK
        varchar title "not null"
        text content "not null"
        int author_id FK "not null, references authors(id) ON DELETE CASCADE"
    }
    authors ||--o{ posts : "writes (1:N)"
```

### Relational Integrity Constraints
1. **Unique Email Constraint**: Enforced at the PostgreSQL database level (`UNIQUE`) on the `authors.email` column. Duplicate registrations are caught and rejected immediately with a `400 Bad Request` or `409 Conflict`.
2. **Referential Integrity**: Verified using foreign key constraints (`posts.author_id` referencing `authors.id`). Post creation checks that the author exists; non-existent author IDs are rejected with a `400 Bad Request`.
3. **Database-level Cascade Delete (`ON DELETE CASCADE`)**: Configured at the schema level. When an Author is deleted, the database automatically deletes all associated Posts without requiring manual application-level cleanups.

### N+1 Query Prevention (Eager Loading)
To optimize performance, queries for listing posts or retrieving single posts use SQL `JOIN`s to fetch the associated author details in a single query instead of doing individual query roundtrips.
- **Optimized SQL**: `SELECT posts.*, authors.* FROM posts LEFT OUTER JOIN authors ON posts.author_id = authors.id`
- **Result**: Running `GET /posts` for `N` posts executes exactly **1 database query** instead of `N+1` queries.

---

## Setup & Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **PostgreSQL** database service running locally or remotely

### 1. Installation
Clone the repository and install all dependencies:
```bash
git clone <repository-url>
cd Blogrestapi
npm install
```

### 2. Environment Configuration
Copy the `.env.example` file to `.env` and supply your database credentials:
```bash
cp .env.example .env
```
Open `.env` and set your credentials:
```env
PORT=3000
DATABASE_URL=postgres://username:password@localhost:5432/blogrestapi
NODE_ENV=development
```

### 3. Database Initialization & Schema Synchronization
The application uses Sequelize's database schema sync. Once you run the start script, it will automatically connect, verify the database connection pool, and create the tables with all necessary constraints (`UNIQUE` email index, `ON DELETE CASCADE` foreign key references).

### 4. Running the Application
To run the server in **development** mode (with auto-reload using nodemon):
```bash
npm run dev
```
To run the server in **production** mode:
```bash
npm start
```

### 5. Running the Test Suite
The project includes a comprehensive integration test suite using **Jest** and **Supertest**:
```bash
npm test
```

---

## API Endpoints Documentation

All requests and responses should contain the `Content-Type: application/json` header.

### Author Resources

#### 1. Create Author
- **Method & Route**: `POST /authors`
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane.doe@example.com"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane.doe@example.com"
  }
  ```
- **Error Responses**:
  - **400 Bad Request** (Malformed email, empty name, or duplicate email):
    ```json
    {
      "error": "Unique constraint violation",
      "message": "email must be unique"
    }
    ```

#### 2. List Authors
- **Method & Route**: `GET /authors`
- **Success Response (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane.doe@example.com"
    }
  ]
  ```

#### 3. Retrieve Author
- **Method & Route**: `GET /authors/{id}`
- **Success Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane.doe@example.com"
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Author with ID 99999 not found"
  }
  ```

#### 4. Update Author
- **Method & Route**: `PUT /authors/{id}`
- **Request Body (Partial or Full)**:
  ```json
  {
    "name": "Jane Smith",
    "email": "jane.smith@example.com"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "Jane Smith",
    "email": "jane.smith@example.com"
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Author with ID 99999 not found"
  }
  ```

#### 5. Delete Author
- **Method & Route**: `DELETE /authors/{id}`
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Author and associated posts deleted successfully"
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Author with ID 99999 not found"
  }
  ```
> [!NOTE]
> Deleting an author triggers an automatic **database-level cascade deletion** removing all posts where `author_id` equals the deleted author's ID.

#### 6. List Author's Posts
- **Method & Route**: `GET /authors/{id}/posts`
- **Success Response (200 OK)**:
  ```json
  [
    {
      "id": 101,
      "title": "Getting Started with Node.js",
      "content": "This is a great blog post about Node.js and PostgreSQL.",
      "author_id": 1
    }
  ]
  ```
  - **Edge Case**: If the author exists but has zero posts, returns `[]`.
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Author with ID 99999 not found"
  }
  ```

---

### Post Resources

#### 7. Create Post
- **Method & Route**: `POST /posts`
- **Request Body**:
  ```json
  {
    "title": "Getting Started with Node.js",
    "content": "This is a great blog post about Node.js and PostgreSQL.",
    "author_id": 1
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "id": 101,
    "title": "Getting Started with Node.js",
    "content": "This is a great blog post about Node.js and PostgreSQL.",
    "author_id": 1
  }
  ```
- **Error Response (400 Bad Request)** (Author does not exist or missing parameters):
  ```json
  {
    "error": "Bad Request",
    "message": "Author does not exist"
  }
  ```

#### 8. List Posts (Eager Loaded)
- **Method & Route**: `GET /posts`
- **Query Parameter (Optional)**: `?author_id={id}`
- **Success Response (200 OK)**:
  ```json
  [
    {
      "id": 101,
      "title": "Getting Started with Node.js",
      "content": "This is a great blog post about Node.js and PostgreSQL.",
      "author_id": 1,
      "author": {
        "name": "Jane Smith",
        "email": "jane.smith@example.com"
      }
    }
  ]
  ```

#### 9. Retrieve Post
- **Method & Route**: `GET /posts/{id}`
- **Success Response (200 OK)**:
  ```json
  {
    "id": 101,
    "title": "Getting Started with Node.js",
    "content": "This is a great blog post about Node.js and PostgreSQL.",
    "author_id": 1,
    "author": {
      "name": "Jane Smith",
      "email": "jane.smith@example.com"
    }
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Post with ID 99999 not found"
  }
  ```

#### 10. Update Post
- **Method & Route**: `PUT /posts/{id}`
- **Request Body (Partial or Full)**:
  ```json
  {
    "title": "My Updated Node.js Post"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "id": 101,
    "title": "My Updated Node.js Post",
    "content": "This is a great blog post about Node.js and PostgreSQL.",
    "author_id": 1
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Post with ID 99999 not found"
  }
  ```

#### 11. Delete Post
- **Method & Route**: `DELETE /posts/{id}`
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Post deleted successfully"
  }
  ```
- **Error Response (404 Not Found)**:
  ```json
  {
    "error": "Not Found",
    "message": "Post with ID 99999 not found"
  }
  ```
