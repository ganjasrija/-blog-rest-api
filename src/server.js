const app = require('./app');
const { sequelize } = require('./models');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Test the database connection pool
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Synchronize models with schema, adding tables and constraints (UNIQUE, ON DELETE CASCADE) if missing
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized with schema.');

    app.listen(PORT, () => {
      console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('CRITICAL ERROR: Unable to start the server. Database connection failed.');
    console.error(error);
    process.exit(1);
  }
}

startServer();
