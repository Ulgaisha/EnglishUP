
// EnglishUp PostgreSQL connection configuration

require('dotenv').config();

const { Pool, types } = require('pg');

// Preserve DATE values without timezone conversion
types.setTypeParser(1082, function (value) {
    return value;
});

// Validate PostgreSQL port
const dbPort = Number(process.env.DB_PORT || 5432);

if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error('Invalid PostgreSQL port in DB_PORT');
}

// Create database connection pool
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: dbPort,
    database: process.env.DB_NAME || 'englishup',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    application_name: 'EnglishUp'
});

// Handle unexpected errors from idle connections
pool.on('error', function (error) {
    console.error('PostgreSQL pool error:', error.message);
});

// Export pool for server.js
module.exports = pool;
