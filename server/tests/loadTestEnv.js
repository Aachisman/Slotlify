import dotenv from "dotenv";

// Loads .env.test (if it exists). Values already set, for example by the
// CI/CD pipeline, are NOT overwritten.
dotenv.config({ path: ".env.test", quiet: true });

process.env.NODE_ENV = "test";

// Safety check: tests delete all data, so never run them against a real database.
if (!process.env.DATABASE_URL?.includes("test")) {
  throw new Error(
    `Refusing to run tests: DATABASE_URL must point to a test database (its name must contain "test"). Got: ${process.env.DATABASE_URL}`,
  );
}
