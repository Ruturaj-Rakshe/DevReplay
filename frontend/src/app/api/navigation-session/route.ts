import { hasActiveSession } from "@/libImade/api";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json({ authenticated: await hasActiveSession() }, { headers });
  } catch {
    return Response.json({ authenticated: null }, { status: 503, headers });
  }
}
