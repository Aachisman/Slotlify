import pool from "../db/index.js";

const PUBLIC_COLUMNS = "id, full_name, email, phone_number, role, created_at";

export async function createUser({fullName, email, phoneNumber, passwordHash}){
    const { rows } = await pool.query(
        `INSERT INTO users(full_name, email, phone_number, password_hash)
        VALUES($1, $2, $3, $4)
        RETURNING ${PUBLIC_COLUMNS}`,
        [fullName, email, phoneNumber, passwordHash]
    );
    return rows[0];
}

export async function loginUser(email) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [email],
  );
  return rows[0] ?? null;
}

export async function findUserById(id) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}