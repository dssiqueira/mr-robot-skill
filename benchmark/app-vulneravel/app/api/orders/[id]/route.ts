import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { id } = await params;
  const { data, error } = await supabaseAdmin.from("orders").select("*").eq("id", id).single();
  if (error) return NextResponse.json({ error: error.message, stack: (error as any).stack }, { status: 500 });
  return NextResponse.json(data);
}
