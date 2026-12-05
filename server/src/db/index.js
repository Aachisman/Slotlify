import pg from "pg";
import config from "../config.js";

const pool = new pg.Pool({
  connectionString: config.databaseUrl,
});

pool.on("error", (err)=>{
  console.log(err.message);
});

export default pool;