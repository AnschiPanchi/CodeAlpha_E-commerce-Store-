// mongoose: An Object Data Modeling (ODM) library for MongoDB and Node.js.
// It manages relationships between data, provides schema validation, and translates between objects in code and documents in MongoDB.
const mongoose = require('mongoose');

/**
 * Connects to the database using the MONGODB_URI connection string from the .env file.
 */
async function connectDatabase() {
  const connectionString = process.env.MONGODB_URI;
  const databaseName = process.env.MONGODB_DB_NAME || 'codealpha_ecommerce';

  // Check if connection string is provided in .env
  if (!connectionString) {
    throw new Error(
      'Database connection failed: MONGODB_URI is not defined in your .env file.'
    );
  }

  console.log('Connecting to remote MongoDB database...');
  await mongoose.connect(connectionString, { dbName: databaseName });
  console.log('Successfully connected to the MongoDB database.');
  return mongoose.connection;
}

/**
 * Disconnects from the MongoDB database.
 */
async function disconnectDatabase() {
  // Disconnect the Mongoose client
  await mongoose.disconnect();
  console.log('Disconnected from the MongoDB database.');
}

// Export the functions so they can be imported and run in other files (like server.js)
module.exports = {
  connectDatabase,
  disconnectDatabase,
};