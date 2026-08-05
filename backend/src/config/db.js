import dotenv from 'dotenv';
dotenv.config();

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT || 5432,
  database: process.env.PGDATABASE || 'sentineltrace_db',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export async function queryDatabase(queryText, params) {
  try {
    return { success: true, rows: [] };
  } catch (err) {
    console.error('Database Query Failure:', err);
    throw err;
  }
}
