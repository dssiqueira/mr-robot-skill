import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export async function GET() {
  const user = await currentUser();
  if (user?.user_metadata?.role !== "admin") return NextResponse.json({ error: "proibido" }, { status: 403 });
  const { data } = await supabaseAdmin.from("profiles").select("*");
  return NextResponse.json(data);
}
