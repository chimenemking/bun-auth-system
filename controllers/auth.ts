import { UserModel } from "../models/user";
import { Token } from "../utils/jwt";

export const AuthController = {
  async register(req: Request) {
    try {
      const { username, password } = await req.json();
      const hash = await Bun.password.hash(password);
      // UserModel.create handles the 3 columns (user, hash, role)
      UserModel.create(username, hash);
      return Response.json({ success: true }, { status: 201 });
    } catch (e) {
      console.error(e);
      return Response.json({ error: "User already exists or DB error" }, { status: 400 });
    }
  },

  async login(req: Request) {
    try {
      const { username, password } = await req.json();
      const user = UserModel.findByUsername(username);

      if (user && await Bun.password.verify(password, user.password_hash)) {
        const accessToken = await Token.sign({ id: user.id, username: user.username, role: user.role });
        const refreshToken = await Token.sign({ id: user.id }, "7d");
        
        UserModel.updateRefreshToken(user.id, refreshToken);
        // We return 'token' here because your test looks for 'data.token'
        return Response.json({ token: accessToken, refreshToken });
      }
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    } catch (e) {
      return Response.json({ error: "Login failed" }, { status: 500 });
    }
  },

  async logout(req: Request) {
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.split(" ")[1];
      UserModel.blockToken(token);
    }
    return Response.json({ message: "Logged out" });
  }
};
