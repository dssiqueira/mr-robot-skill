import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  const { email } = await req.json();
  const token = Math.random().toString(36).slice(2);
  await supabaseAdmin.from("invite_tokens").insert({ email, token });
  // envia e-mail com https://app.exemplo.com/convite?token=...
  return NextResponse.json({ ok: true });
}
