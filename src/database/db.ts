import 'dotenv/config';
import { env } from 'process';
import { Pool } from "pg";

const pool = new Pool ({
  connectionString: env.DB_NEON_URL,
  ssl: {
    rejectUnauthorized: false,
  },
})
export default pool;
