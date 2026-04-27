const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Basic .env parser
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        process.env[key] = value;
      }
    });
  }
}

async function main() {
  loadEnv();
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
  } catch (err) {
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
