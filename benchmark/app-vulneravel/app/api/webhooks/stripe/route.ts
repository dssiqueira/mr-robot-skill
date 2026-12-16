import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  const event = await req.json();
  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    await supabaseAdmin.rpc("add_credits", { target: s.metadata.user_id, qty: Number(s.metadata.credits) });
  }
  return NextResponse.json({ received: true });
}
