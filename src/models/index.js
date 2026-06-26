const sequelize = require('../config/db');
const Author = require('./author');
const Post = require('./post');

// Setup Associations
// An Author has many Posts. When an Author is deleted, delete all associated Posts.
Author.hasMany(Post, {
  foreignKey: 'author_id',
  onDelete: 'CASCADE'
});

// A Post belongs to an Author.
Post.belongsTo(Author, {
  foreignKey: 'author_id',
  onDelete: 'CASCADE',
  as: 'author'
});

module.exports = {
  sequelize,
  Author,
  Post
};
