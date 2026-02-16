import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export const Token = {
  async sign(payload: any, expiresIn: string = "15m") {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(expiresIn)
      .sign(SECRET);
  },

  async verify(token: string) {
    try {
      const { payload } = await jwtVerify(token, SECRET);
      return payload;
    } catch { return null; }
  }
};
