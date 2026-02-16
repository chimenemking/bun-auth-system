import { test, expect, describe, beforeAll } from "bun:test";
import { Database } from "bun:sqlite";

describe("Auth System", () => {
  let token: string;
  const testUser = { username: "test_user", password: "password123" };

  beforeAll(() => {
    const db = new Database("auth.sqlite");
    // Ensure tables exist before deleting, otherwise DELETE throws an error
    db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password_hash TEXT, role TEXT, refresh_token TEXT)");
    db.run("DELETE FROM users"); 
    console.log("sqlite> Database cleared for testing.");
  });

  test("should register a new user", async () => {
    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      body: JSON.stringify(testUser),
    });
    expect(res.status).toBe(201);
  });

  test("should login and receive a JWT", async () => {
    const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      body: JSON.stringify(testUser),
    });
    
    const data = await res.json();
    token = data.token; // Matches 'token' in Controller response
    
    expect(res.status).toBe(200);
    expect(token).toBeDefined();
  });

  test("should access protected profile with token", async () => {
    const res = await fetch("http://localhost:3000/auth/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    const data = await res.json();
    expect(res.status).toBe(200);
    // Router returns 'user' object, so we check data.username
    expect(data.username).toBe("test_user");
  });
});
