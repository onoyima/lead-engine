import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL not found in .env");
    process.exit(1);
  }

  console.log("Connecting to database...");
  const connection = await mysql.createConnection(url);

  console.log("Adding map_url column to leads table...");
  try {
    await connection.execute('ALTER TABLE leads ADD COLUMN map_url VARCHAR(512) NULL AFTER place_id');
    console.log("Successfully added map_url column.");
  } catch (err: any) {
    if (err.message.includes("Duplicate column name")) {
      console.log("Column map_url already exists.");
    } else {
      console.error("Failed to add column:", err);
    }
  }

  await connection.end();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
