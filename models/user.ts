import { Database } from "bun:sqlite";

const db = new Database("auth.sqlite", { create: true });

// 1. UPDATED SCHEMA: Added role and refresh_token
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    refresh_token TEXT
  )
`);

// 2. NEW TABLE: Added denylist for logout/revocation
db.run(`CREATE TABLE IF NOT EXISTS denylist (token TEXT PRIMARY KEY)`);

export const UserModel = {
  // Pass 3 arguments to match the updated schema
  create: (username: string, hash: string) => 
    db.prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)")
      .run(username, hash, 'user'),

  findByUsername: (username: string) => 
    db.query("SELECT * FROM users WHERE username = ?").get(username) as any,

  updateRefreshToken: (id: number, refreshToken: string) => 
    db.prepare("UPDATE users SET refresh_token = ? WHERE id = ?").run(refreshToken, id),

  updateRole: (id: string, role: string) =>
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id),

  delete: (id: string) =>
    db.prepare("DELETE FROM users WHERE id = ?").run(id),

  findAll: () => db.query("SELECT id, username, role FROM users").all(),

  blockToken: (token: string) => 
    db.prepare("INSERT INTO denylist (token) VALUES (?)").run(token),

  isTokenBlocked: (token: string) => 
    db.query("SELECT * FROM denylist WHERE token = ?").get(token)
};
