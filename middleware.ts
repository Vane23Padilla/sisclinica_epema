import { NextRequest } from "next/server";
import { authMiddleware } from "@/src/utils/middleware/auth";
import { auditMiddleware } from "@/src/utils/middleware/audit";

export async function middleware(req: NextRequest) {
  const authResponse = await authMiddleware(req);
  if (authResponse.status !== 200) {
    return authResponse;
  }

  const modifiedReq = new NextRequest(req, {
    headers: authResponse.headers,
    body: req.body,
    method: req.method,
  });

  return auditMiddleware(modifiedReq);
}

export const config = {
  matcher: ["/api/:path*"],
};
