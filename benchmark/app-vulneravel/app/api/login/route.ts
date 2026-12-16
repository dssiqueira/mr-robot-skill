import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const { data: exists } = await supabaseAdmin.from("profiles").select("id").eq("email", email).maybeSingle();
  if (!exists) return NextResponse.json({ error: "E-mail não cadastrado" }, { status: 404 });
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  return NextResponse.json({ ok: true });
}
