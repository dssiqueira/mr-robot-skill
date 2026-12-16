import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

const COUPONS: Record<string, number> = { BEMVINDO: 100 };

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { code } = await req.json();
  const value = COUPONS[code];
  if (!value) return NextResponse.json({ error: "cupom" }, { status: 400 });
  const { count } = await supabaseAdmin.from("coupon_redemptions").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("code", code);
  if (count && count > 0) return NextResponse.json({ error: "ja usado" }, { status: 400 });
  await supabaseAdmin.from("coupon_redemptions").insert({ user_id: user.id, code });
  await supabaseAdmin.rpc("add_credits", { target: user.id, qty: value });
  return NextResponse.json({ ok: true });
}
