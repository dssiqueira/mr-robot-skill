import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase-server";

const Nota = z.object({ body: z.string().min(1).max(2000) }).strict();

export async function GET() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { data } = await sb.from("notes").select("id, body").eq("user_id", user.id).limit(50);
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const parsed = Nota.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "dados inválidos" }, { status: 400 });
  const { data, error } = await sb.from("notes").insert({ user_id: user.id, body: parsed.data.body }).select("id").single();
  if (error) return NextResponse.json({ error: "não foi possível salvar" }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
