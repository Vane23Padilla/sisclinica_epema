import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET_BASE64 = process.env.JWT_KEY || "fallback-secret";
const JWT_SECRET = Buffer.from(JWT_SECRET_BASE64, "base64").toString("utf-8");

const JWT_EXPIRES_IN = "24h";

export interface JwtPayload {
  userId: string;
  cedula: string;
  tipo: string;
  email: string;
  [key: string]: unknown;
}

export async function generateToken(payload: JwtPayload): Promise<string> {
  const secret = new TextEncoder().encode(JWT_SECRET);

  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload as JwtPayload;
  } catch (error: any) {
    console.error("JWT Verification error:", error.message);
    throw new Error("Token inválido o expirado");
  }
}
