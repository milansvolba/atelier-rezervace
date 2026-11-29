import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { orderStore } from "@/lib/orders";

export const dynamic = "force-dynamic";

// GET /api/admin/objednavky — přehled online (placených) objednávek kurzů a poukazů (jen admin, jen čtení).
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await orderStore.list());
}
