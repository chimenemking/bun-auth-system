import { Database } from "bun:sqlite";

async function seed() {
  const db = new Database("auth.sqlite", { create: true });

  console.log("🌱 Preparing Standalone Auth Service Database...");

  // 1. ENSURE TABLES EXIST (Prevents "no such table" errors)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      refresh_token TEXT
    )
  `);

  db.run(`CREATE TABLE IF NOT EXISTS denylist (token TEXT PRIMARY KEY)`);

  // 2. CLEAR OLD DATA (Start Fresh)
  db.run("DELETE FROM users");
  db.run("DELETE FROM denylist");
  console.log("sqlite> Tables cleared.");

  // 3. DEFINE INITIAL USERS
  const usersToCreate = [
    { name: "admin_user", pass: "admin123", role: "admin" },
    { name: "regular_user", pass: "user123", role: "user" }
  ];

  // 4. HASH PASSWORDS & INSERT
  for (const u of usersToCreate) {
    const hash = await Bun.password.hash(u.pass);
    
    try {
      db.prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)")
        .run(u.name, hash, u.role);
      console.log(`✅ Created ${u.role.toUpperCase()}: ${u.name}`);
    } catch (err) {
      console.error(`❌ Failed to create ${u.name}:`, err);
    }
  }

  console.log("\n✨ Seed complete! You now have an Admin and a Regular User.");
  console.log("🚀 Run 'bun run src/index.ts' to start the service.");
}

// Execute the seed function
seed().catch(console.error);
