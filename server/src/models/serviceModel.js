import pool from "../db/index.js";

export async function createService({ name, description, durationMinutes, price }) {
  const { rows } = await pool.query(
    `INSERT INTO services (name, description, duration_minutes, price)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, description, durationMinutes, price],
  );
  return rows[0];
}

// search is optional. When given, matches any part of the name, ignoring case.
export async function findActiveServices(search) {
  if (!search) {
    const { rows } = await pool.query(
      "SELECT * FROM services WHERE is_active = TRUE ORDER BY name",
    );
    return rows;
  }

  // % and _ are wildcards in LIKE, so treat them as normal characters if the user types them.
  const escaped = search.replace(/[\\%_]/g, (char) => `\\${char}`);

  const { rows } = await pool.query(
    `SELECT * FROM services
     WHERE is_active = TRUE
       AND name ILIKE $1
     ORDER BY name`,
    [`%${escaped}%`],
  );
  return rows;
}

export async function findAllServices() {
  const { rows } = await pool.query(
    "SELECT * FROM services ORDER BY is_active DESC, name",
  );
  return rows;
}

export async function findServiceById(id) {
  const { rows } = await pool.query("SELECT * FROM services WHERE id = $1", [id]);
  return rows[0] ?? null;
}

export async function updateService(id, { name, description, durationMinutes, price, isActive }) {
  const { rows } = await pool.query(
    `UPDATE services
     SET name             = COALESCE($2, name),
         description      = COALESCE($3, description),
         duration_minutes = COALESCE($4, duration_minutes),
         price            = COALESCE($5, price),
         is_active        = COALESCE($6, is_active)
     WHERE id = $1
     RETURNING *`,
    [id, name ?? null, description ?? null, durationMinutes ?? null, price ?? null, isActive ?? null],
  );
  return rows[0] ?? null;
}