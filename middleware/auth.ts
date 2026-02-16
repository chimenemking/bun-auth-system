import { UserModel } from "../models/user";
import { Token } from "../utils/jwt";

export const authMiddleware = async (req: Request) => {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1]; // Get the actual string after "Bearer"

  //check first
  if (UserModel.isTokenBlocked(token)) return null;
  return await Token.verify(token);
};

export const isAdmin = (user: any) => user && user.role === 'admin';
