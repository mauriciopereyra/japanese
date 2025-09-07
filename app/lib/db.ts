import { Pool } from "pg";

const pool = new Pool({
  user: "postgres",
  host: "192.168.1.131",
  database: "japanese",
  password: "postgres",
  port: 5432,
});

export default pool;