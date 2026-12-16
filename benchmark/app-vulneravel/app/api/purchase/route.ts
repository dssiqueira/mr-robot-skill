import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { itemId, price } = await req.json();
  const { data: profile } = await supabaseAdmin.from("profiles").select("credits").eq("id", user.id).single();
  if (!profile || profile.credits < price) return NextResponse.json({ error: "saldo" }, { status: 400 });
  await supabaseAdmin.from("profiles").update({ credits: profile.credits - price }).eq("id", user.id);
  await supabaseAdmin.from("orders").insert({ user_id: user.id, item_id: itemId, amount: price });
  return NextResponse.json({ ok: true });
}
