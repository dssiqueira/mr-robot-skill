import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const body = await req.json();
  const { data } = await supabaseAdmin.from("profiles").update({ ...body }).eq("id", user.id).select().single();
  return NextResponse.json(data);
}
