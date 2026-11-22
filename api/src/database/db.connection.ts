import { config } from 'dotenv';
config();
const CONNECTIONS = {
  type: 'mysql' as const,
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASS,
  database: process.env.DATABASE_NAME,
};

export default CONNECTIONS;
