import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  await supabaseAdmin.from("orders").delete().lt("created_at", new Date(Date.now() - 90 * 864e5).toISOString());
  return NextResponse.json({ ok: true });
}
