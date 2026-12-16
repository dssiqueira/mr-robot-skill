import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  await supabaseAdmin.from("profiles").delete().eq("id", user.id);
  return NextResponse.redirect(new URL("/", "https://app.exemplo.com"));
}
