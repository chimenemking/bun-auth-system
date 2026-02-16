import { AuthController } from "./controllers/auth";
import { UserController } from "./controllers/user";
import { authMiddleware, isAdmin } from "./middleware/auth";

export const handleRoutes = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const path = url.pathname;

  // --- 1. PUBLIC ROUTES (Accessible by anyone) ---
  if (path === "/auth/register" && req.method === "POST") return AuthController.register(req);
  if (path === "/auth/login" && req.method === "POST") return AuthController.login(req);

  // --- 2. SECURITY GATE (Everything below this requires a valid Token) ---
  const user = await authMiddleware(req);
  
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // --- 3. PROTECTED USER ROUTES ---
  if (path === "/auth/logout" && req.method === "POST") return AuthController.logout(req);
  if (path === "/auth/users/me" && req.method === "GET") return Response.json(user);

  // --- 4. ADMIN ONLY ROUTES ---
  if (!isAdmin(user)) {
    return Response.json({ error: "Forbidden: Admins Only" }, { status: 403 });
  }

  // Get all users (Admin only)
  if (path === "/auth/users" && req.method === "GET") {
    return UserController.getAllUsers(user);
  }
  
  // Regex to match /auth/users/{id}
  const idMatch = path.match(/\/auth\/users\/(\d+)/);
  if (idMatch) {
    const userId = idMatch[1];
    if (req.method === "DELETE") return UserController.deleteUser(userId);
    if (req.method === "PUT") return UserController.updateRole(userId, req);
  }

  // --- 5. FALLBACK ---
  return Response.json({ error: "Not Found" }, { status: 404 });
};
