const fs = require("fs/promises");
const path = require("path");
const { pool } = require("../config/db");

const migrationsDir = path.join(__dirname, "migrations");

const ensureMigrationsTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

const getAppliedMigrations = async () => {
  const { rows } = await pool.query("SELECT filename FROM schema_migrations");
  return new Set(rows.map((row) => row.filename));
};

const applyMigration = async (filename) => {
  const filePath = path.join(migrationsDir, filename);
  const sql = await fs.readFile(filePath, "utf8");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [filename]);
    await client.query("COMMIT");
    console.log(`Applied migration: ${filename}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const run = async () => {
  try {
    await ensureMigrationsTable();
    const applied = await getAppliedMigrations();

    const files = await fs.readdir(migrationsDir);
    const ordered = files.filter((f) => f.endsWith(".sql")).sort();

    for (const file of ordered) {
      if (!applied.has(file)) {
        await applyMigration(file);
      }
    }

    console.log("Migrations complete");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

run();
