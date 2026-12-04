import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "./index.js";

// Sample services for a doctor's clinic. Prices are in rupees.
const services = [
  {
    name: "General Consultation",
    description: "Check-up for fever, cold, cough, body pain and other common illnesses",
    duration: 15,
    price: 500,
  },
  {
    name: "Follow-up Visit",
    description: "Review after a previous consultation (within 15 days)",
    duration: 10,
    price: 300,
  },
  {
    name: "Full Body Health Checkup",
    description: "Detailed examination with a review of blood test reports",
    duration: 60,
    price: 2500,
  },
  {
    name: "Child Vaccination",
    description: "Scheduled vaccines for children as per the immunisation chart",
    duration: 15,
    price: 800,
  },
  {
    name: "Diabetes & BP Review",
    description: "Sugar and blood pressure check with medicine adjustment",
    duration: 20,
    price: 600,
  },
  {
    name: "Medical Certificate",
    description: "Fitness or sick-leave certificate after examination",
    duration: 10,
    price: 400,
  },
];

// Clinic hours. 1 = Monday ... 6 = Saturday. No row for 7 = closed on Sunday.
const workingHours = [
  { weekday: 1, start: "09:00", end: "18:00" },
  { weekday: 2, start: "09:00", end: "18:00" },
  { weekday: 3, start: "09:00", end: "18:00" },
  { weekday: 4, start: "09:00", end: "18:00" },
  { weekday: 5, start: "09:00", end: "18:00" },
  { weekday: 6, start: "09:00", end: "13:00" },
];

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminPhone = process.env.ADMIN_PHONE;

  if (!adminEmail || !adminPassword || !adminPhone) {
    throw new Error("Admin Not Found");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Admin user (skipped if the email already exists)
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const admin = await client.query(
      `INSERT INTO users (full_name, email, phone_number, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin')
       ON CONFLICT ((LOWER(email))) DO NOTHING
       RETURNING id`,
      ["Clinic Admin", adminEmail.toLowerCase(), adminPhone, passwordHash],
    );
    console.log(admin.rowCount ? "Admin created" : "Admin already exists, skipped");

    // 2. Services (only if the table is empty)
    const { rows } = await client.query("SELECT COUNT(*)::int AS count FROM services");
    if (rows[0].count === 0) {
      for (const s of services) {
        await client.query(
          `INSERT INTO services (name, description, duration_minutes, price)
           VALUES ($1, $2, $3, $4)`,
          [s.name, s.description, s.duration, s.price],
        );
      }
      console.log(`${services.length} services created`);
    } else {
      console.log("Services already exist, skipped");
    }

    // 3. Working hours (insert, or update if the day already exists)
    for (const h of workingHours) {
      await client.query(
        `INSERT INTO working_hours (weekday, start_time, end_time)
         VALUES ($1, $2, $3)
         ON CONFLICT (weekday)
         DO UPDATE SET start_time = EXCLUDED.start_time, end_time = EXCLUDED.end_time`,
        [h.weekday, h.start, h.end],
      );
    }
    console.log("Clinic hours set (Mon-Sat)");

    await client.query("COMMIT");
    console.log("Seeding complete");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});